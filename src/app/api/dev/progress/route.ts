import { NextResponse } from "next/server";
import { allLessons } from "@/lib/course";
import { everyoneTests } from "@/lib/env";
import { getCurrentUser, getSupabaseAdmin } from "@/lib/supabase/server";

/**
 * Dev accounts only (`app_metadata.dev`, which only the service role can set, or every
 * signed-in account during the tester phase, `everyoneTests`): wipe the
 * account's progress (lessons, review cards, XP and streak), or mark every lesson of
 * every course complete. No backups: these are test accounts. Learners can't delete
 * their own rows (no delete policies), hence the admin client here.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !(everyoneTests || user.app_metadata?.dev === true)) {
    return NextResponse.json({ error: "Dev accounts only" }, { status: 403 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Supabase isn't configured" }, { status: 500 });
  const { action } = (await request.json().catch(() => ({}))) as { action?: string };

  if (action === "wipe") {
    const results = await Promise.all([
      admin.from("lesson_progress").delete().eq("user_id", user.id),
      admin.from("review_cards").delete().eq("user_id", user.id),
      admin.from("profiles").update({ xp: 0, streak_count: 0, streak_last_day: null }).eq("id", user.id),
    ]);
    const failed = results.find((r) => r.error);
    if (failed) return NextResponse.json({ error: failed.error!.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === "complete") {
    const { data: done, error } = await admin
      .from("lesson_progress")
      .select("lesson_id, best_score, times_completed")
      .eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const had = new Map((done ?? []).map((r) => [r.lesson_id as string, r]));
    const now = new Date().toISOString();
    // Lessons already finished keep their scores; the rest count as finished once, at 100.
    const rows = allLessons.map((l) => ({
      user_id: user.id,
      lesson_id: l.id,
      best_score: had.get(l.id)?.best_score ?? 100,
      times_completed: Math.max(had.get(l.id)?.times_completed ?? 0, 1),
      last_completed_at: now,
    }));
    for (let i = 0; i < rows.length; i += 500) {
      const { error: upsertError } = await admin.from("lesson_progress").upsert(rows.slice(i, i + 500));
      if (upsertError) return NextResponse.json({ error: upsertError.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, lessons: rows.length });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
