// Copies the course audio bucket (`tts`) from the old Supabase project to the new one
// (MIGRATION.md, step 1.6). It can be stopped and run again: a file already in the new
// bucket at the same size is skipped. Only the old project is read.
//
//   npx tsx scripts/migrate/copy-storage.ts --dry-run   # list both, say what would be copied
//   npx tsx scripts/migrate/copy-storage.ts             # copy
//
// Clips nothing plays aren't copied: tiles/, and every tile-styles/<style>/ but the one
// lessons play (LESSON_TILE_STYLE; DEBT.md, "Word clips"). --all copies them too.
// --from-bucket and --to-bucket (both `tts` by default) are for trying it out on test buckets.
//
// Reads .env.migration.local (or MIGRATION_ENV): OLD_/NEW_SUPABASE_URL and
// OLD_/NEW_SUPABASE_SECRET_KEY.
import { readFileSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { LESSON_TILE_STYLE, tileStyles } from "../../src/lib/course/helpers";

type Entry = { size: number; contentType: string };

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const option = (name: string, fallback: string) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const dryRun = flag("--dry-run");
const fromBucket = option("--from-bucket", "tts");
const toBucket = option("--to-bucket", "tts");
const notPlayed = flag("--all")
  ? []
  : ["tiles/", ...Object.keys(tileStyles).filter((s) => s !== LESSON_TILE_STYLE).map((s) => `tile-styles/${s}/`)];
const PARALLEL = 8;

function readEnv(path: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].trim();
  }
  return env;
}

function client(env: Record<string, string>, side: "OLD" | "NEW"): SupabaseClient {
  const url = env[`${side}_SUPABASE_URL`];
  const key = env[`${side}_SUPABASE_SECRET_KEY`];
  if (!url || !key) throw new Error(`${side}_SUPABASE_URL or ${side}_SUPABASE_SECRET_KEY is empty`);
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Every file under `prefix`, by path, skipping folders nothing plays. */
async function listAll(sb: SupabaseClient, bucket: string, prefix = "", into = new Map<string, Entry>()) {
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb.storage
      .from(bucket)
      .list(prefix, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(`listing ${bucket}/${prefix}: ${error.message}`);
    for (const item of data) {
      const path = prefix + item.name;
      if (item.id === null) {
        if (!notPlayed.includes(`${path}/`)) await listAll(sb, bucket, `${path}/`, into);
      } else {
        into.set(path, { size: Number(item.metadata?.size ?? -1), contentType: item.metadata?.mimetype ?? "audio/mpeg" });
      }
    }
    if (data.length < 1000) return into;
  }
}

/** The bucket on the new project, made like the old one's if it isn't there yet. */
async function ensureBucket(from: SupabaseClient, to: SupabaseClient) {
  if ((await to.storage.getBucket(toBucket)).data) return;
  const { data: old, error } = await from.storage.getBucket(fromBucket);
  if (error || !old) throw new Error(`reading bucket ${fromBucket}: ${error?.message}`);
  const made = await to.storage.createBucket(toBucket, {
    public: old.public,
    fileSizeLimit: old.file_size_limit ?? undefined,
    allowedMimeTypes: old.allowed_mime_types ?? undefined,
  });
  if (made.error) throw new Error(`creating bucket ${toBucket}: ${made.error.message}`);
  console.log(`made bucket ${toBucket} (${old.public ? "public" : "private"})`);
}

async function copyOne(from: SupabaseClient, to: SupabaseClient, path: string, entry: Entry) {
  for (let attempt = 1; ; attempt++) {
    try {
      const { data, error } = await from.storage.from(fromBucket).download(path);
      if (error || !data) throw new Error(`download: ${error?.message ?? "no data"}`);
      const up = await to.storage.from(toBucket).upload(path, data, { contentType: entry.contentType, upsert: true });
      if (up.error) throw new Error(`upload: ${up.error.message}`);
      return data.size;
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

const groupOf = (path: string) => (path.includes("/") ? path.split("/").slice(0, path.startsWith("tile-styles/") ? 2 : 1).join("/") + "/" : "(phrases)");
const mb = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;

async function main() {
  const env = readEnv(process.env.MIGRATION_ENV ?? ".env.migration.local");
  const from = client(env, "OLD");
  const to = client(env, "NEW");
  console.log(`not copied: ${notPlayed.join(", ") || "nothing (--all)"}`);

  const source = await listAll(from, fromBucket);
  const target = (await to.storage.getBucket(toBucket)).data ? await listAll(to, toBucket) : new Map<string, Entry>();
  const todo = [...source].filter(([path, entry]) => target.get(path)?.size !== entry.size);

  const groups = new Map<string, { files: number; bytes: number; todo: number }>();
  for (const [path, entry] of source) {
    const g = groups.get(groupOf(path)) ?? { files: 0, bytes: 0, todo: 0 };
    g.files++;
    g.bytes += entry.size;
    groups.set(groupOf(path), g);
  }
  for (const [path] of todo) groups.get(groupOf(path))!.todo++;
  for (const [name, g] of [...groups].sort()) {
    console.log(`${name.padEnd(22)} ${String(g.files).padStart(6)} files ${mb(g.bytes).padStart(10)}  to copy: ${g.todo}`);
  }
  const total = [...source.values()].reduce((sum, e) => sum + e.size, 0);
  const todoBytes = todo.reduce((sum, [, e]) => sum + e.size, 0);
  console.log(`old ${fromBucket}: ${source.size} files, ${mb(total)}; already in new: ${source.size - todo.length}; to copy: ${todo.length} (${mb(todoBytes)})`);
  if (dryRun || todo.length === 0) return;

  await ensureBucket(from, to);
  let done = 0;
  let bytes = 0;
  const failed: string[] = [];
  const started = Date.now();
  const queue = [...todo];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const [path, entry] = next;
        try {
          // Not `bytes += await …`: that reads `bytes` before the await, and the workers'
          // sums overwrite each other.
          const size = await copyOne(from, to, path, entry);
          bytes += size;
        } catch (err) {
          failed.push(`${path}: ${(err as Error).message}`);
        }
        if (++done % 250 === 0 || done === todo.length) {
          const s = (Date.now() - started) / 1000;
          console.log(`${done}/${todo.length} (${mb(bytes)}, ${s.toFixed(0)} s)`);
        }
      }
    }),
  );
  console.log(`copied ${done - failed.length}, failed ${failed.length}`);
  for (const f of failed.slice(0, 20)) console.log(`  ${f}`);
  if (failed.length) process.exit(1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
