'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { AdminMark, BurgerMark, CrossMark } from '@/components/admin/marks';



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

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  useEffect(() => {
    if (['/admin/login','/admin/forgot-password','/admin/reset-password'].includes(pathname)) {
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

  if (['/admin/login','/admin/forgot-password','/admin/reset-password'].includes(pathname)) {
    return <div className="min-h-screen bg-navy-950 font-body">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-100 font-body text-slate-800 flex flex-col lg:flex-row relative">
      {/* Mobile top bar */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <span className="font-display font-bold text-navy-900">School CMS</span>
        <button
          onClick={() => setMenuOpen(true)}
          className="rounded-full border border-slate-300 p-2.5 text-navy-900"
          aria-label="Open menu"
          aria-expanded={menuOpen}
        >
          <BurgerMark />
        </button>
      </div>

      {/* Dimmed backdrop behind the mobile side panel */}
      <button
        type="button"
        aria-label="Close menu"
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuOpen(false)}
        className={`lg:hidden fixed inset-0 z-40 bg-navy-950/55 backdrop-blur-[2px] transition-opacity duration-300 ${
          menuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sidebar — fixed left side panel on mobile, static column on desktop */}
      <aside
        className={`bg-white border-r border-slate-200 flex flex-col shrink-0
          max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:w-[84%] max-lg:max-w-[320px]
          max-lg:shadow-[24px_0_50px_-20px_rgba(6,25,52,0.45)] max-lg:transition-transform max-lg:duration-300 max-lg:ease-out
          ${menuOpen ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-full'}
          lg:w-64 lg:min-h-screen lg:sticky lg:top-0`}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3 lg:py-5">
          <div>
          <p className="font-display font-extrabold text-lg text-navy-900 leading-tight">
            School CMS
          </p>
            <p className="text-xs text-slate-400 mt-0.5">Admin Panel</p>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="lg:hidden rounded-full border border-slate-300 p-2 shrink-0"
          >
            <CrossMark />
          </button>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {MENU.map((m) => {
            const active =
              m.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(m.href);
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
        <div className="px-4 py-4 border-t border-slate-100">
          <p className="text-xs text-slate-400 truncate mb-2.5">
            Signed in as {email || '…'}
          </p>
          <div className="flex gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 text-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              View Website
            </Link>
            <button
              onClick={signOut}
              className="flex-1 rounded-lg bg-navy-950 px-3 py-2 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 max-w-6xl w-full mx-auto">
        {ready ? children : <p className="text-slate-400">Checking sign-in…</p>}
      </main>
    </div>
  );
}
