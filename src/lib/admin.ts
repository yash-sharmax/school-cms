// Admin allowlist — the ONLY emails allowed into the admin panel and
// admin API routes. Override with ADMIN_EMAILS (comma-separated) in the
// deployment environment. Database RLS enforces the same list
// (supabase/migration-003-admin-allowlist.sql), so even a stolen anon
// key + a self-created account cannot write anything.
const DEFAULT_ADMIN_EMAILS = ['themysterioususerx@gmail.com'];

export function adminEmails(): string[] {
  const fromEnv = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return fromEnv.length > 0 ? fromEnv : DEFAULT_ADMIN_EMAILS;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmails().includes(email.trim().toLowerCase());
}
