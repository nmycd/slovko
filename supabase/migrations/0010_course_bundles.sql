-- Bundles: one payment can buy several courses (A1 and A2 together, lib/plans), so a
-- purchase's id is unique per course rather than per row: one row per course per
-- purchase. A refund or lost dispute still revokes every course the payment bought.

alter table public.course_entitlements
  drop constraint course_entitlements_source_external_id_key,
  add constraint course_entitlements_source_external_id_course_key unique (source, external_id, course);
