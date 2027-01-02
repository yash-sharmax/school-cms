'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { AdminMark } from '@/components/admin/marks';
import {
  ADMISSIONS_CONFIG_SLUG,
  parseAdmissionsConfig,
} from '@/lib/admissions';
import type { Enquiry } from '@/lib/types';

const CARDS: { table: string; label: string; href: string; mark: string }[] = [
  { table: 'notices', label: 'Notices', href: '/admin/notices', mark: 'Notices' },
  { table: 'news', label: 'News Stories', href: '/admin/news', mark: 'News' },
  { table: 'events', label: 'Events', href: '/admin/events', mark: 'Events' },
  { table: 'gallery_images', label: 'Gallery Photos', href: '/admin/gallery', mark: 'Gallery' },
  { table: 'teachers', label: 'Faculty', href: '/admin/teachers', mark: 'Faculty' },
  { table: 'facilities', label: 'Facilities', href: '/admin/facilities', mark: 'Facilities' },
  { table: 'enquiries', label: 'Enquiries', href: '/admin/enquiries', mark: 'Enquiries' },
  { table: 'hero_slides', label: 'Hero Slides', href: '/admin/hero', mark: 'Hero Slides' },
];

const QUICK_ACTIONS: { label: string; href: string; mark: string }[] = [
  { label: 'Add Notice', href: '/admin/notices', mark: 'Notices' },
  { label: 'Add News', href: '/admin/news', mark: 'News' },
  { label: 'Upload Photos', href: '/admin/gallery', mark: 'Gallery' },
  { label: 'Admissions On/Off', href: '/admin/admissions', mark: 'Admissions' },
  { label: 'Read Enquiries', href: '/admin/enquiries', mark: 'Enquiries' },
  { label: 'Site Settings', href: '/admin/settings', mark: 'Site Settings' },
];

export default function AdminDashboard() {
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  const [unread, setUnread] = useState<number | null>(null);
  const [recent, setRecent] = useState<Enquiry[]>([]);
  const [admissionsOpen, setAdmissionsOpen] = useState<boolean | null>(null);
  const [session, setSession] = useState('');

  useEffect(() => {
    const supabase = getBrowserClient();
    CARDS.forEach(async (c) => {
      const { count } = await supabase
        .from(c.table)
        .select('*', { count: 'exact', head: true });
      setCounts((prev) => ({ ...prev, [c.table]: count ?? 0 }));
    });
    supabase
      .from('enquiries')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false)
      .then(({ count }) => setUnread(count ?? 0));
    supabase
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)
      .then(({ data }) => setRecent((data as Enquiry[]) || []));
    supabase
      .from('page_content')
      .select('body')
      .eq('slug', ADMISSIONS_CONFIG_SLUG)
      .maybeSingle()
      .then(({ data }) => {
        const config = parseAdmissionsConfig(data?.body);
        setAdmissionsOpen(config.open);
        setSession(config.session);
      });
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-navy-900 px-5 py-5 sm:px-6 texture-dots">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-saffron">
            School Office Dashboard
          </p>
          <h1 className="font-display font-extrabold text-[28px] text-white mt-1">Dashboard</h1>
          <p className="text-white/80 mt-1 max-w-2xl leading-relaxed">
            The whole website is managed from here. Anything you add or change
            is published on the live site immediately.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="rounded-lg bg-saffron px-4 py-2.5 font-bold text-navy-950 transition-colors hover:bg-saffron-light"
        >
          View Website ↗
        </Link>
      </div>

      {/* Admissions status + unread enquiries */}
      <div className="grid gap-4 mt-6 md:grid-cols-2">
        <Link
          href="/admin/admissions"
          className={`flex items-center gap-4 rounded-xl border p-5 shadow-card transition hover:-translate-y-0.5 ${
            admissionsOpen
              ? 'border-green-200 bg-green-50'
              : 'border-slate-200 bg-white'
          }`}
        >
          <span
            className={`flex w-11 h-11 shrink-0 items-center justify-center rounded-xl ${
              admissionsOpen ? 'bg-green-600 text-white' : 'bg-slate-200 text-slate-500'
            }`}
          >
            <AdminMark label="Admissions" className="w-6 h-6" />
          </span>
          <span>
            <span className="block font-display font-bold text-lg text-navy-900">
              {admissionsOpen === null
                ? 'Admissions…'
                : admissionsOpen
                  ? `Admissions OPEN${session ? ` — Session ${session}` : ''}`
                  : 'Admissions CLOSED'}
            </span>
            <span className="block text-sm text-slate-500">
              Open/closed aur Admissions page yahi se manage karein →
            </span>
          </span>
        </Link>

        <Link
          href="/admin/enquiries"
          className={`flex items-center gap-4 rounded-xl border p-5 shadow-card transition hover:-translate-y-0.5 ${
            unread !== null && unread > 0
              ? 'border-saffron bg-saffron/20'
              : 'border-slate-200 bg-white'
          }`}
        >
          <span className="flex w-11 h-11 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
            <AdminMark label="Enquiries" className="w-6 h-6" />
          </span>
          <span>
            <span className="block font-display font-bold text-lg text-navy-900">
              {unread === null
                ? 'Enquiries…'
                : unread > 0
                  ? `${unread} unread ${unread === 1 ? 'enquiry' : 'enquiries'}`
                  : 'No unread enquiries'}
            </span>
            <span className="block text-sm text-slate-500">
              Visitors ke messages padhein →
            </span>
          </span>
        </Link>
      </div>

      {/* Quick actions */}
      <h2 className="font-display font-bold text-lg text-navy-900 mt-8">Quick Actions</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-3">
        {QUICK_ACTIONS.map((a) => (
          <Link
            key={a.href + a.label}
            href={a.href}
            className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-4 text-center shadow-soft transition hover:-translate-y-0.5 hover:border-navy-200"
          >
            <span className="flex w-10 h-10 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
              <AdminMark label={a.mark} />
            </span>
            <span className="text-sm font-semibold leading-tight text-navy-900">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <h2 className="font-display font-bold text-lg text-navy-900 mt-8">Website Content</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-3">
        {CARDS.map((c) => (
          <Card key={c.table} className="transition hover:-translate-y-0.5 hover:shadow-lift">
            <Link href={c.href} className="block p-5">
              <span className="flex w-11 h-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                <AdminMark label={c.mark} className="w-6 h-6" />
              </span>
              <p className="font-semibold text-navy-900 mt-3">{c.label}</p>
              <p className="font-display font-black text-3xl mt-0.5">
                {counts[c.table] === undefined || counts[c.table] === null
                  ? '…'
                  : counts[c.table]}
              </p>
              <p className="font-semibold text-navy-700 text-sm mt-1.5">Open →</p>
            </Link>
          </Card>
        ))}
      </div>

      {/* Recent enquiries */}
      <Card className="mt-8 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display font-bold text-lg text-navy-900">Recent Enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm font-semibold text-navy-700 hover:underline">
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-slate-500 mt-3">Abhi koi enquiry nahi aayi hai.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {recent.map((e) => (
              <li key={e.id} className="flex items-start gap-3 py-3">
                <span
                  className={`mt-1.5 w-2.5 h-2.5 shrink-0 rounded-full ${
                    e.is_read ? 'bg-slate-300' : 'bg-saffron'
                  }`}
                  aria-label={e.is_read ? 'Read' : 'Unread'}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-navy-900 truncate">
                    {e.name}
                    {e.phone ? <span className="font-normal text-slate-500"> · {e.phone}</span> : null}
                  </span>
                  <span className="block text-sm text-slate-500 truncate">{e.message}</span>
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {new Date(e.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-8 bg-navy-900 text-white p-6 ring-navy-800">
        <h2 className="font-display font-bold text-xl text-saffron-light">Getting started</h2>
        <ol className="list-decimal pl-5 mt-3 space-y-1.5 text-white/85 text-[15px]">
          <li>
            In <strong>Admissions</strong>, admission open/closed karein aur
            steps, documents, dates update karein.
          </li>
          <li>
            In <strong>Site Settings</strong>, check the school name, logo,
            phone, email and map.
          </li>
          <li>
            Day to day: add <strong>Notices</strong>, upload{' '}
            <strong>Gallery</strong> photos and read <strong>Enquiries</strong>.
          </li>
          <li>
            New here? Read the <strong>Manual</strong> — every section is
            explained in simple language.
          </li>
        </ol>
      </Card>
    </div>
  );
}
