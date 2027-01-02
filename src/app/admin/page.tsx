'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/browser';
import { AdminMark } from '@/components/admin/marks';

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

export default function AdminDashboard() {
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  const [unread, setUnread] = useState<number | null>(null);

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
  }, []);

  return (
    <div>
      <h1 className="font-display font-bold text-[28px] text-navy-900">
        Dashboard
      </h1>
      <p className="text-slate-500 mt-2 max-w-2xl leading-relaxed">
        The whole website is managed from here. Anything you add or change is
        published on the live site immediately — no code changes needed.
      </p>

      {unread !== null && unread > 0 && (
        <Link
          href="/admin/enquiries"
          className="flex items-center gap-2 mt-5 bg-saffron rounded-xl shadow-card px-5 py-3.5 font-semibold text-navy-950"
        >
          <AdminMark label="Enquiries" />
          You have {unread} unread {unread === 1 ? 'enquiry' : 'enquiries'} — click to view →
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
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

      <Card className="mt-8 bg-navy-900 text-white p-6 ring-navy-800">
        <h2 className="font-display font-bold text-xl text-saffron-light">
          Getting started
        </h2>
        <ol className="list-decimal pl-5 mt-3 space-y-1.5 text-white/85 text-[15px]">
          <li>
            In <strong>Site Settings</strong>, check the school name, logo,
            phone, email and map.
          </li>
          <li>
            In <strong>Page Content</strong>, adjust the About, Academics and
            Admissions text.
          </li>
          <li>
            Day to day: add <strong>Notices</strong>, upload{' '}
            <strong>Gallery</strong> photos and read <strong>Enquiries</strong>.
          </li>
          <li>
            New here? Read the <strong>Manual</strong> (in the menu) — every
            section is explained in simple language, including the Hindi
            translation tools.
          </li>
        </ol>
      </Card>
    </div>
  );
}
