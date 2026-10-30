-- Single courses: a learner can buy one course (A1, A2, B1…) instead of Premium,
-- once, and keeps it for good. One row per purchase, from whichever store sold it:
-- Stripe on the web (written by /api/stripe/webhook), the App Store later (RevenueCat,
-- MOBILE.md), or given by hand. A course is open while one of its rows isn't revoked;
-- Premium (profiles.is_premium) opens every course without any row here.
-- Learners read their own rows; only the service role writes them.

create table public.course_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- The course's id in the app (lib/course/courses): a1, a2, b1, and later b2, c1…
  course text not null check (course ~ '^[abc][12]$'),
  -- Who sold it: 'stripe', 'apple' (through RevenueCat), or 'grant' (given by hand).
  source text not null check (source in ('stripe', 'apple', 'grant')),
  -- The purchase in its store, so a webhook delivered twice grants once and a refund
  -- finds its row: Stripe's PaymentIntent (the Checkout Session when nothing was
  -- charged), Apple's original transaction id, or a note for a grant.
  external_id text not null check (char_length(external_id) <= 200),
  -- False for a purchase made in a store's test mode (no money changed hands).
  livemode boolean not null,
  granted_at timestamptz not null default now(),
  -- Set by a full refund or a lost chargeback; the row stays, as a record.
  revoked_at timestamptz,
  revoke_reason text check (revoke_reason in ('refund', 'dispute', 'other')),
  unique (source, external_id)
);

create index course_entitlements_user_id on public.course_entitlements (user_id);

alter table public.course_entitlements enable row level security;

create policy "Users read own course entitlements" on public.course_entitlements
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.course_entitlements from anon, authenticated;
grant select on public.course_entitlements to authenticated;
