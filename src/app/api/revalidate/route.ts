import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { isAdminEmail } from '@/lib/admin';
import { getServerClient } from '@/lib/supabase/server';

// Called by the admin panel right after any save/delete/reorder so the
// cached public data (src/lib/data.ts, tag "ebvm-data") is cleared and
// the edit shows on the website immediately. Admin-only.
export async function POST() {
  try {
    const supabase = getServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !isAdminEmail(user.email)) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  revalidateTag('ebvm-data');
  revalidatePath('/en', 'layout');
  revalidatePath('/hi', 'layout');
  return NextResponse.json({ ok: true });
}
