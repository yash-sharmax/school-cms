'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminMark, BurgerMark, CrossMark } from '@/components/admin/marks';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { getBrowserClient } from '@/lib/supabase/browser';

const MENU_GROUPS: {
  heading: string;
  items: { href: string; label: string }[];
}[] = [
  {
    heading: 'Main',
    items: [
      { href: '/admin', label: 'Dashboard' },
      { href: '/admin/enquiries', label: 'Enquiries' },
      { href: '/admin/admissions', label: 'Admissions' },
    ],
  },
  {
    heading: 'Website Content',
    items: [
      { href: '/admin/notices', label: 'Notices' },
      { href: '/admin/news', label: 'News' },
      { href: '/admin/events', label: 'Events' },
      { href: '/admin/gallery', label: 'Gallery' },
      { href: '/admin/teachers', label: 'Faculty' },
      { href: '/admin/facilities', label: 'Facilities' },
      { href: '/admin/hero', label: 'Hero Slides' },
      { href: '/admin/pages', label: 'Page Content' },
    ],
  },
  {
    heading: 'Settings & Help',
    items: [
      { href: '/admin/settings', label: 'Site Settings' },
      { href: '/admin/manual', label: 'Manual' },
    ],
  },
];

const PUBLIC_ADMIN = ['/admin/login', '/admin/forgot-password', '/admin/reset-password'];

function currentLabel(pathname: string): string {
  for (const group of MENU_GROUPS) {
    for (const item of group.items) {
      if (item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)) {
        return item.label;
      }
    }
  }
  return 'Admin';
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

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

  const label = currentLabel(pathname);
  const initials = (email || 'A').trim().charAt(0).toUpperCase();

  const sidebarContent = (iconOnly: boolean) => (
    <div className="flex h-full flex-col bg-navy-950 text-white shadow-[inset_0_4px_0_0_#f59e0b]">
      {/* Brand */}
      <div className={`flex items-center gap-3 px-4 py-4 ${iconOnly ? 'justify-center px-2' : ''}`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-saffron font-display text-sm font-extrabold text-navy-950">
          EB
        </span>
        {!iconOnly && (
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-[15px] font-extrabold leading-tight">
              Bal Vinay Mandir
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
              School Admin Panel
            </span>
          </span>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
          className="h-9 w-9 shrink-0 text-white hover:bg-white/10 lg:hidden"
        >
          <CrossMark />
        </Button>
      </div>
      <div className="mx-4 border-t border-white/10" />

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin">
        {MENU_GROUPS.map((group) => (
          <div key={group.heading} className="mb-5 last:mb-0">
            {!iconOnly && (
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">
                {group.heading}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((m) => {
                const active =
                  m.href === '/admin' ? pathname === '/admin' : pathname.startsWith(m.href);
                return (
                  <Link
                    key={m.href}
                    href={m.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    title={iconOnly ? m.label : undefined}
                    className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold transition-colors ${
                      iconOnly ? 'justify-center px-2' : ''
                    } ${
                      active
                        ? 'bg-white/10 text-white'
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r bg-saffron" aria-hidden />
                    )}
                    <span className={active ? 'text-saffron' : 'text-white/70'}>
                      <AdminMark label={m.label} />
                    </span>
                    {!iconOnly && <span className="truncate">{m.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar footer */}
      <div className="border-t border-white/10 px-4 py-4">
        {!iconOnly && (
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-700 text-sm font-bold">
              {initials}
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-tight">Administrator</span>
              <span className="block truncate text-xs text-white/70">{email || '…'}</span>
            </span>
          </div>
        )}
        <div className={`flex gap-2 ${iconOnly ? 'flex-col' : ''}`}>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="flex-1 border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/" target="_blank" title="View Website">
              {iconOnly ? '↗' : 'View Website'}
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={signOut}
            title="Sign Out"
            className="flex-1 bg-saffron font-bold text-navy-950 hover:bg-saffron-light"
          >
            {iconOnly ? '⏻' : 'Sign Out'}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-100 font-body text-slate-800">
      {/* Desktop sidebar — collapsible to icon rail */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {sidebarContent(collapsed)}
      </aside>

      {/* Mobile side panel */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent aria-describedby={undefined} className="bg-navy-950 p-0">
          <SheetTitle className="sr-only">Admin menu</SheetTitle>
          {sidebarContent(false)}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="lg:hidden"
          >
            <BurgerMark />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex"
          >
            <BurgerMark />
          </Button>
          <nav aria-label="Breadcrumb" className="min-w-0 text-sm">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/admin" className="font-semibold text-slate-500 hover:text-navy-800">
                  Admin
                </Link>
              </li>
              <li aria-hidden className="text-slate-300">/</li>
              <li aria-current="page" className="truncate font-bold text-navy-900">
                {label}
              </li>
            </ol>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 md:block">
              Govt School of Excellence Bal Vinay Mandir, Indore
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-700 text-sm font-bold text-white" title={email}>
              {initials}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {ready ? children : <p className="text-slate-500">Checking sign-in…</p>}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500 sm:px-6">
          School CMS Admin — changes publish on the live website immediately.
        </footer>
      </div>
    </div>
  );
}
