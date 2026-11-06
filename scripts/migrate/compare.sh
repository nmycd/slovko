#!/usr/bin/env bash
# Row counts of everything that moves to the new Supabase project (MIGRATION.md): every
# table in public, auth.users and auth.identities, the audio bucket's objects and bytes,
# and the pg_cron jobs, on the old project and the new one side by side. Read-only.
#
#   scripts/migrate/compare.sh            # both projects; exits 1 if any count differs
#   scripts/migrate/compare.sh new        # only one side: old or new
#
# Reads .env.migration.local (or MIGRATION_ENV): OLD_/NEW_DB_URL as Supabase's
# "Session pooler" string with its [YOUR-PASSWORD] placeholder, and OLD_/NEW_DB_PASSWORD.
# Needs psql: brew install libpq. The password goes to psql through PGPASSWORD, never
# on the command line.
set -euo pipefail

ENV_FILE="${MIGRATION_ENV:-.env.migration.local}"
PSQL="$(command -v psql || echo /opt/homebrew/opt/libpq/bin/psql)"
[[ -x "$PSQL" ]] || { echo "psql not found: brew install libpq" >&2; exit 2; }
[[ -f "$ENV_FILE" ]] || { echo "$ENV_FILE not found" >&2; exit 2; }

get() { grep -E "^$1=" "$ENV_FILE" | head -1 | cut -d= -f2-; }

read -r -d '' COUNTS <<'SQL' || true
select table_schema || '.' || table_name,
       (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from %I.%I', table_schema, table_name), false, true, '')))[1]::text
from information_schema.tables
where table_type = 'BASE TABLE'
  and (table_schema = 'public' or (table_schema = 'auth' and table_name in ('users', 'identities')))
union all
select 'storage: tts objects', count(*)::text from storage.objects where bucket_id = 'tts'
union all
select 'storage: tts bytes', coalesce(sum((metadata ->> 'size')::bigint), 0)::text from storage.objects where bucket_id = 'tts'
union all
select 'cron jobs', case when to_regclass('cron.job') is null then 'none'
  else coalesce((xpath('/row/n/text()', query_to_xml('select string_agg(jobname || '' '' || schedule, '', '' order by jobname) as n from cron.job', false, true, '')))[1]::text, 'none') end
order by 1;
SQL

count() { # $1 = OLD or NEW: "name|count" lines
  local url password
  url="$(get "$1_DB_URL")"
  password="$(get "$1_DB_PASSWORD")"
  [[ -n "$url" && -n "$password" ]] || { echo "$1_DB_URL or $1_DB_PASSWORD is empty in $ENV_FILE" >&2; exit 2; }
  url="${url/:\[YOUR-PASSWORD\]/}"
  [[ "$url" == *"?"* ]] || url="$url?sslmode=require"
  PGPASSWORD="$password" "$PSQL" "$url" -X -A -t -F '|' -v ON_ERROR_STOP=1 -c "$COUNTS"
}

case "${1:-both}" in
  both) ;;
  old | new)
    count "$(tr '[:lower:]' '[:upper:]' <<<"$1")" | awk -F'|' '{ printf "%-32s %s\n", $1, $2 }'
    exit 0
    ;;
  *) echo "usage: $0 [old|new]" >&2; exit 2 ;;
esac

old="$(count OLD)"
new="$(count NEW)"
awk -F'|' '
  function add(t) { if (!(t in seen)) { seen[t] = 1; order[++n] = t } }
  NR == FNR { old[$1] = $2; add($1); next }
  { new[$1] = $2; add($1) }
  END {
    printf "%-32s %14s %14s\n", "", "old", "new"
    for (i = 1; i <= n; i++) {
      t = order[i]
      o = (t in old) ? old[t] : "missing"; w = (t in new) ? new[t] : "missing"
      if (o != w) differs++
      printf "%-32s %14s %14s%s\n", t, o, w, (o == w ? "" : "  <- differs")
    }
    if (differs) { printf "\n%d differ\n", differs; exit 1 }
    print "\nall match"
  }' <(printf '%s\n' "$old") <(printf '%s\n' "$new")
