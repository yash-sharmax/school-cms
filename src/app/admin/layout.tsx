'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminMark, BurgerMark, CrossMark } from '@/components/admin/marks';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { getBrowserClient } from '@/lib/supabase/browser';

const MENU_GROUPS: {
  heading: string;
  items: { href: string; label: string; hint: string }[];
}[] = [
  {
    heading: 'Main',
    items: [
      { href: '/admin', label: 'Dashboard', hint: 'Overview and counts' },
      { href: '/admin/enquiries', label: 'Enquiries', hint: 'Messages from visitors' },
    ],
  },
  {
    heading: 'Website Content',
    items: [
      { href: '/admin/notices', label: 'Notices', hint: 'Notice board on homepage' },
      { href: '/admin/news', label: 'News', hint: 'News and achievements' },
      { href: '/admin/events', label: 'Events', hint: 'Upcoming programmes' },
      { href: '/admin/gallery', label: 'Gallery', hint: 'Photos on the website' },
      { href: '/admin/teachers', label: 'Faculty', hint: 'Principal and teachers' },
      { href: '/admin/facilities', label: 'Facilities', hint: 'School facilities list' },
      { href: '/admin/hero', label: 'Hero Slides', hint: 'Big banner photos on top' },
      { href: '/admin/pages', label: 'Page Content', hint: 'About, Academics text' },
    ],
  },
  {
    heading: 'Settings & Help',
    items: [
      { href: '/admin/settings', label: 'Site Settings', hint: 'Name, logo, phone, map' },
      { href: '/admin/manual', label: 'Manual', hint: 'How to use this panel' },
    ],
  },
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
          <p className="mt-0.5 text-xs text-slate-400">Admin Panel — website yahi se badalti hai</p>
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
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {MENU_GROUPS.map((group) => (
          <div key={group.heading} className="mb-5 last:mb-0">
            <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
              {group.heading}
            </p>
            <div className="space-y-0.5">
              {group.items.map((m) => {
                const active =
                  m.href === '/admin' ? pathname === '/admin' : pathname.startsWith(m.href);
                return (
                  <Link
                    key={m.href}
                    href={m.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-lg border-l-4 px-3 py-2 transition-colors ${
                      active
                        ? 'border-saffron bg-navy-700 text-white shadow-soft'
                        : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                    }`}
                  >
                    <AdminMark label={m.label} />
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold leading-tight">
                        {m.label}
                      </span>
                      <span
                        className={`block truncate text-xs leading-tight ${
                          active ? 'text-white/70' : 'text-slate-400'
                        }`}
                      >
                        {m.hint}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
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
