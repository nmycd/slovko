#!/usr/bin/env bash
# MIGRATION.md, step 3.2: copies the rows the old Supabase project took after the switch
# (T0) into the new one. Tabs left open and apps left in the background keep the old
# page's code, and with it the old project, until they reload.
#
#   scripts/migrate/copy-late-rows.sh --dry-run   # count the late rows on each side
#   scripts/migrate/copy-late-rows.sh             # copy them
#   scripts/migrate/copy-late-rows.sh --since '2026-11-30 20:20:57+00'   # another T0
#
# Copies the append-only tables only. Progress and review cards merge from each device at
# its next sign-in; stt_usage is a daily count and isn't worth merging; sign-ups were off
# in the old project from T0, and Stripe's webhook only ever reaches slovko.eu.
# Running it twice adds nothing: rows with random ids are skipped when already there, and
# stt_attempts, whose numbered ids both projects continued from the same value, gets new
# ids and is matched on user, time and expected sentence instead.
#
# Only the old project is read. Reads .env.migration.local (or MIGRATION_ENV), like
# compare.sh: OLD_/NEW_DB_URL with their [YOUR-PASSWORD] placeholder, OLD_/NEW_DB_PASSWORD.
set -euo pipefail

SINCE="2026-11-30 20:20:57+00"
DRY=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) DRY=1 ;;
    --since) SINCE="$2"; shift ;;
    *) echo "usage: $0 [--dry-run] [--since '<timestamp with zone>']" >&2; exit 2 ;;
  esac
  shift
done

ENV_FILE="${MIGRATION_ENV:-.env.migration.local}"
PSQL="$(command -v psql || echo /opt/homebrew/opt/libpq/bin/psql)"
[[ -x "$PSQL" ]] || { echo "psql not found: brew install libpq" >&2; exit 2; }
[[ -f "$ENV_FILE" ]] || { echo "$ENV_FILE not found" >&2; exit 2; }
[[ "$SINCE" =~ ^[0-9:+\ -]+$ ]] || { echo "--since: a timestamp like '2026-11-30 20:20:57+00'" >&2; exit 2; }

get() { grep -E "^$1=" "$ENV_FILE" | head -1 | cut -d= -f2-; }
on() { # $1 = OLD or NEW, then psql arguments
  local side=$1 url password
  shift
  url="$(get "${side}_DB_URL")"
  password="$(get "${side}_DB_PASSWORD")"
  [[ -n "$url" && -n "$password" ]] || { echo "${side}_DB_URL or ${side}_DB_PASSWORD is empty in $ENV_FILE" >&2; exit 2; }
  url="${url/:\[YOUR-PASSWORD\]/}"
  [[ "$url" == *"?"* ]] || url="$url?sslmode=require"
  PGPASSWORD="$password" "$PSQL" "$url" -X -q -A -t -v ON_ERROR_STOP=1 "$@"
}

# table | its time column
TABLES="answer_events|received_at
lesson_events|received_at
problem_reports|created_at
contact_messages|created_at
stt_attempts|created_at"

STT_COLUMNS="user_id, created_at, expected, heard, correct, result, model, keyterms, audio_type, audio_bytes, peak, user_agent"

echo "late rows: written to the old project after $SINCE"
total=0
while IFS='|' read -r table ts; do
  late="$(on OLD -c "select count(*) from public.$table where $ts > '$SINCE'")"
  total=$((total + late))
  if [[ $DRY == 1 || $late == 0 ]]; then
    printf '%-18s %6s late\n' "$table" "$late"
    continue
  fi
  if [[ $table == stt_attempts ]]; then
    insert="insert into public.stt_attempts ($STT_COLUMNS)
      select $STT_COLUMNS from late l
      where not exists (select 1 from public.stt_attempts s
        where s.user_id is not distinct from l.user_id and s.created_at = l.created_at
          and s.expected is not distinct from l.expected)"
  else
    insert="insert into public.$table select * from late on conflict (id) do nothing"
  fi
  # One session on the new side: the rows arrive in a temporary table, then go in.
  added="$(on OLD -c "\\copy (select * from public.$table where $ts > '$SINCE') to stdout with (format csv)" |
    on NEW --single-transaction \
      -c "create temp table late (like public.$table) on commit drop" \
      -c "\\copy late from pstdin with (format csv)" \
      -c "with added as ($insert returning 1) select count(*) from added")"
  printf '%-18s %6s late, %6s added\n' "$table" "$late" "$added"
done <<<"$TABLES"
[[ $DRY == 1 ]] && echo "dry run: nothing copied ($total late rows)"
exit 0
