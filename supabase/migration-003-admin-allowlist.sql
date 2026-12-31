-- ============================================================
-- Migration 003 — Admin allowlist (run in Supabase SQL Editor)
-- ------------------------------------------------------------
-- Before: ANY authenticated user could write (public sign-up
-- would have meant anyone could become admin).
-- After: only the allowlisted admin email(s) can write or read
-- enquiries. Public read / enquiry-insert stay as they were.
-- ALSO DO in Dashboard -> Authentication -> Providers -> Email:
-- turn OFF "Allow new users to sign up".
-- ============================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(
    lower(auth.jwt() ->> 'email') in ('themysterioususerx@gmail.com'),
    false
  );
$$;

-- Replace every *_admin_write / enquiries_admin_all policy.
do $$
declare
  t text;
  p text;
begin
  foreach t in array array[
    'site_settings','page_content','hero_slides','notices','news',
    'events','gallery_images','teachers','facilities'
  ] loop
    p := split_part(t, '_', 1) || '_admin_write';
    execute format('drop policy if exists %I on public.%I', p, t);
    -- settings/pages/hero use short prefixes; drop those names too
    execute format('drop policy if exists %I on public.%I',
      case t when 'site_settings' then 'settings_admin_write'
             when 'page_content' then 'pages_admin_write'
             when 'hero_slides' then 'hero_admin_write'
             when 'gallery_images' then 'gallery_admin_write'
             else p end, t);
    execute format(
      'create policy %I on public.%I for all using (public.is_admin()) with check (public.is_admin())',
      p, t);
  end loop;
end $$;

drop policy if exists "enquiries_admin_all" on public.enquiries;
create policy "enquiries_admin_all" on public.enquiries
  for all using (public.is_admin()) with check (public.is_admin());

-- Enquiry spam guard: sane lengths at the database level too.
alter table public.enquiries
  drop constraint if exists enquiries_lengths;
alter table public.enquiries
  add constraint enquiries_lengths check (
    char_length(name) between 1 and 100
    and char_length(email) between 3 and 150
    and char_length(coalesce(phone, '')) <= 20
    and char_length(message) between 1 and 2000
  );
