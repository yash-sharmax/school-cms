'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminMark, BurgerMark, CrossMark } from '@/components/admin/marks';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { getBrowserClient } from '@/lib/supabase/browser';

const MENU: { href: string; label: string }[] = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/settings', label: 'Site Settings' },
  { href: '/admin/hero', label: 'Hero Slides' },
  { href: '/admin/notices', label: 'Notices' },
  { href: '/admin/news', label: 'News' },
  { href: '/admin/events', label: 'Events' },
  { href: '/admin/gallery', label: 'Gallery' },
  { href: '/admin/teachers', label: 'Faculty' },
  { href: '/admin/facilities', label: 'Facilities' },
  { href: '/admin/pages', label: 'Page Content' },
  { href: '/admin/enquiries', label: 'Enquiries' },
  { href: '/admin/manual', label: 'Manual' },
];

const PUBLIC_ADMIN = ['/admin/login', '/admin/forgot-password', '/admin/reset-password'];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (PUBLIC_ADMIN.includes(pathname)) {
      setReady(true);
      return;
    }
    getBrowserClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) router.replace('/admin/login');
        else {
          setEmail(data.user.email || '');
          setReady(true);
        }
      });
  }, [pathname, router]);

  async function signOut() {
    await getBrowserClient().auth.signOut();
    router.replace('/admin/login');
  }

  if (PUBLIC_ADMIN.includes(pathname)) {
    return <div className="min-h-screen bg-navy-950 font-body">{children}</div>;
  }

  const sidebar = (
    <>
      <div className="flex items-start justify-between gap-3 px-5 py-4 lg:py-5">
        <div>
          <p className="font-display text-lg font-extrabold leading-tight text-navy-900">
            School CMS
          </p>
          <p className="mt-0.5 text-xs text-slate-400">Admin Panel</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
          className="h-9 w-9 shrink-0 lg:hidden"
        >
          <CrossMark />
        </Button>
      </div>
      <Separator />
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {MENU.map((m) => {
          const active =
            m.href === '/admin' ? pathname === '/admin' : pathname.startsWith(m.href);
          return (
            <Link
              key={m.href}
              href={m.href}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors ${
                active
                  ? 'bg-navy-700 text-white shadow-soft'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
              }`}
            >
              <AdminMark label={m.label} />
              {m.label}
            </Link>
          );
        })}
      </nav>
      <Separator />
      <div className="px-4 py-4">
        <p className="mb-2.5 truncate text-xs text-slate-400">
          Signed in as {email || '…'}
        </p>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href="/" target="_blank">
              View Website
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={signOut}
            className="flex-1 bg-navy-950 hover:bg-navy-900"
          >
            Sign Out
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-slate-100 font-body text-slate-800 lg:flex-row">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <span className="font-display font-bold text-navy-900">School CMS</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
        >
          <BurgerMark />
        </Button>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:w-64">
        {sidebar}
      </aside>

      {/* Mobile side panel — shadcn Sheet, slides in from the left */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent aria-describedby={undefined}>
          <SheetTitle className="sr-only">Admin menu</SheetTitle>
          {sidebar}
        </SheetContent>
      </Sheet>

      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {ready ? children : <p className="text-slate-400">Checking sign-in…</p>}
      </main>
    </div>
  );
}
