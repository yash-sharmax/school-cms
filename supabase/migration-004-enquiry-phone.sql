-- Migration 004: contact-form mobile number must be a valid Indian mobile
-- (exactly 10 digits, starting 6-9). Run once in the Supabase SQL editor.
-- NOT VALID: existing rows are not re-checked, but every new insert is.

alter table public.enquiries
  drop constraint if exists enquiries_phone_format;
alter table public.enquiries
  add constraint enquiries_phone_format
  check (phone ~ '^[6-9][0-9]{9}$') not valid;
