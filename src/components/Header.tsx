'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { pick, t, type Lang, type UiKey } from '@/lib/i18n';
import { pageVisible } from '@/lib/visibility';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import type { SiteSettings } from '@/lib/types';

const NAV: { href: string; slug: string; key: UiKey }[] = [
  { href: '/', slug: 'home', key: 'navHome' },
  { href: '/about', slug: 'about', key: 'navAbout' },
  { href: '/academics', slug: 'academics', key: 'navAcademics' },
  { href: '/facilities', slug: 'facilities', key: 'navFacilities' },
  { href: '/faculty', slug: 'faculty', key: 'navFaculty' },
  { href: '/gallery', slug: 'gallery', key: 'navGallery' },
  { href: '/news', slug: 'news', key: 'navNews' },
  { href: '/events', slug: 'events', key: 'navEvents' },
  { href: '/admissions', slug: 'admissions', key: 'navAdmissions' },
  { href: '/contact', slug: 'contact', key: 'navContact' },
];


// Hand-drawn icons (no icon library): receiver, envelope, menu lines, cross.
const iconProps = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
function PhoneMark({ className }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" className={className} aria-hidden {...iconProps}><path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10 19.7 4.3 14 3.5 5.6A1.5 1.5 0 0 1 5 4Z" /></svg>);
}
function MailMark({ className }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" className={className} aria-hidden {...iconProps}><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></svg>);
}
function MenuMark({ className }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" className={className} aria-hidden {...iconProps}><path d="M4 7h16M4 12h10M4 17h16" /></svg>);
}
function CloseMark({ className }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" className={className} aria-hidden {...iconProps}><path d="m6 6 12 12M18 6 6 18" /></svg>);
}

function initials(name: string) {
  return name
    .replace(/^Govt\.?\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function Header({
  settings,
  lang,
}: {
  settings: SiteSettings;
  lang: Lang;
}) {
  const pathname = (usePathname() || '/').replace(/^\/(en|hi)(?=\/|$)/, '') || '/';
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const [open, setOpen] = useState(false);


  const nav = NAV.filter(
    (item) => item.slug === 'home' || pageVisible(settings, item.slug)
  );
  const schoolName = pick(lang, settings.school_name, settings.school_name_hi);

  function setLang(next: Lang) {
    if (next === lang) return;
    // One year, site-wide — then a FULL page reload, so every server
    // component (header, ticker, page, footer) re-renders in the new
    // language. A soft router.refresh() could leave stale pieces behind,
    // which made the first click look like it did nothing.
    document.cookie = `lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    window.location.reload();
  }

  const langToggle = (
    <div
      className="flex items-center rounded-full border border-slate-300 overflow-hidden text-[13px] font-bold shrink-0"
      role="group"
      aria-label="Language / भाषा"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-3 py-1.5 transition-colors ${
          lang === 'en'
            ? 'bg-navy-700 text-white'
            : 'bg-white text-slate-500 hover:text-navy-800'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('hi')}
        aria-pressed={lang === 'hi'}
        className={`px-3 py-1.5 transition-colors ${
          lang === 'hi'
            ? 'bg-navy-700 text-white'
            : 'bg-white text-slate-500 hover:text-navy-800'
        }`}
      >
        हिंदी
      </button>
    </div>
  );

  const logoMark = (sizeClass: string, textClass: string) =>
    settings.logo_url ? (
      <Image
        src={settings.logo_url}
        alt={schoolName}
        width={64}
        height={64}
        className={`${sizeClass} object-contain shrink-0`}
      />
    ) : (
      <div
        className={`${sizeClass} shrink-0 rounded-xl bg-navy-700 text-white font-display font-extrabold ${textClass} flex items-center justify-center`}
      >
        {initials(settings.school_name)}
      </div>
    );

  return (
    <>
      <header className="relative">
        {/* Utility strip */}
        <div className="bg-navy-950 text-white/85 text-xs sm:text-[13px]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap gap-x-5 gap-y-0.5 items-center justify-end">
            <div className="flex items-center gap-4">
              {settings.phone && (
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-saffron-light transition-colors">
                  <PhoneMark className="w-3.5 h-3.5" aria-hidden /> {settings.phone}
                </a>
              )}
              {settings.email && (
                <a href={`mailto:${settings.email}`} className="hidden sm:inline-flex items-center gap-1.5 hover:text-saffron-light transition-colors">
                  <MailMark className="w-3.5 h-3.5" aria-hidden /> {settings.email}
                </a>
              )}
              <span className="hidden md:inline text-white/80">{settings.board_name}</span>
            </div>
          </div>
        </div>

      </header>

      {/* Slim sticky bar — the site's single header bar (the big
          masthead was removed 2026-11-07 at the owner's request: the
          school name showed twice at the top). On mobile it carries
          the logo, the school name, the language toggle and the menu
          icon in one thin strip. On desktop it carries the main
          navigation plus the language toggle and admissions button. */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-soft border-t border-slate-100 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2">
          {/* Mobile brand */}
          <Link href="/" className="flex items-center gap-2 min-w-0 flex-1 py-2 lg:hidden">
            {logoMark('w-7 h-7 rounded-lg', 'text-[11px]')}
            <span className="font-display font-bold text-[13px] leading-tight text-navy-900 truncate">
              {schoolName}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex flex-nowrap items-center flex-1 min-w-0 overflow-x-auto no-scrollbar">
            {nav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-2.5 xl:px-3.5 py-3 text-[13px] xl:text-sm font-semibold whitespace-nowrap transition-colors ${
                    active ? 'text-navy-800' : 'text-slate-600 hover:text-navy-800'
                  }`}
                >
                  {t(lang, item.key)}
                  {active && (
                    <span className="absolute inset-x-2.5 xl:inset-x-3.5 bottom-0 h-[2.5px] rounded-full bg-saffron" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop controls — the language toggle and admissions
              button that used to sit in the removed masthead. */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0 py-1.5">
            {langToggle}
            {pageVisible(settings, 'admissions') && (
              <Button
                asChild
                variant={settings.admissions_open ? 'saffron' : 'outline'}
                size="sm"
                className="text-[13px] xl:text-sm"
              >
                <Link href="/admissions">
                  {t(lang, settings.admissions_open ? 'admissionsOpen' : 'admissionsClosed')}
                </Link>
              </Button>
            )}
          </div>

          {/* Mobile controls — separate from the name block */}
          <div className="ml-auto flex items-center gap-2 py-1.5 shrink-0 lg:hidden">
            {langToggle}
            <Button type="button" variant="outline" size="icon" onClick={() => setOpen(true)}
              aria-label="Open menu" aria-expanded={open} className="bg-white">
              <MenuMark className="w-5 h-5" />
            </Button>
          </div>
        </div>

      </div>

      {/* Mobile side panel — shadcn Sheet, slides in from the left */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent aria-describedby={undefined}>
          <SheetHeader>
            {logoMark('w-9 h-9 rounded-lg', 'text-xs')}
            <SheetTitle className="flex-1 min-w-0">{schoolName}</SheetTitle>
            <Button type="button" variant="outline" size="icon" onClick={() => setOpen(false)}
              aria-label="Close menu" className="h-9 w-9 shrink-0">
              <CloseMark className="w-[18px] h-[18px]" />
            </Button>
          </SheetHeader>
          <nav className="flex-1 overflow-y-auto px-3 py-3">
            {nav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 font-semibold transition-colors ${
                    active ? 'bg-navy-700 text-white shadow-soft' : 'text-slate-700 hover:bg-navy-50'
                  }`}
                >
                  {t(lang, item.key)}
                  {active && <span className="w-1.5 h-1.5 rounded-full bg-saffron" aria-hidden />}
                </Link>
              );
            })}
          </nav>
          <div className="px-5 py-4 border-t border-slate-100 space-y-1.5 text-sm text-slate-500">
            {settings.phone && (
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 font-semibold text-navy-800">
                <PhoneMark className="w-4 h-4" /> {settings.phone}
              </a>
            )}
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 break-all">
                <MailMark className="w-4 h-4 shrink-0" /> {settings.email}
              </a>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
