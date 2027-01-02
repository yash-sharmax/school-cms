// Hand-drawn admin marks — no icon library, no generic stock icons.
import type { ReactNode } from 'react';

// Hand-drawn menu marks (no icon library) — one small sketch per section.
const MARKS: Record<string, ReactNode> = {
  Dashboard: (<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="4.5" rx="1.5" /><rect x="13" y="11" width="7" height="9" rx="1.5" /><rect x="4" y="14" width="7" height="6" rx="1.5" /></>),
  'Site Settings': (<><circle cx="12" cy="12" r="3.2" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>),
  'Hero Slides': (<><rect x="3.5" y="6" width="17" height="12" rx="2" /><path d="m10.5 9.5 4.5 2.5-4.5 2.5Z" /></>),
  Notices: (<><path d="M4 10v4l11 5V5L4 10Z" /><path d="M7 14.5V18a1.8 1.8 0 0 0 3.6 0v-2.2" /></>),
  News: (<><rect x="4" y="5" width="14" height="15" rx="1.5" /><path d="M18 9h1.5A1.5 1.5 0 0 1 21 10.5V18a2 2 0 0 1-2 2H6" /><path d="M7.5 9.5h7M7.5 13h7M7.5 16.5h4.5" /></>),
  Events: (<><rect x="4" y="5.5" width="16" height="15" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" /></>),
  Gallery: (<><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m5 17.5 4.5-4 3 2.6 3-3.1 3.5 4.5" /></>),
  Faculty: (<><path d="m12 5 9.5 4L12 13 2.5 9Z" /><path d="M6.5 11v4.5c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3V11M21.5 9v5" /></>),
  Facilities: (<><path d="M4 20V9.5L12 4l8 5.5V20" /><path d="M2.5 20h19M9.5 20v-5h5v5" /></>),
  'Page Content': (<><path d="M7 3.5h7L19 8v12.5H7Z" /><path d="M14 3.5V8h5M10 12.5h6M10 16h6" /></>),
  Enquiries: (<><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></>),
  Admissions: (<><path d="M12 4 4 7v6c0 4.5 3.4 7 8 8 4.6-1 8-3.5 8-8V7Z" /><path d="m9 12 2.2 2.2L15.5 10" /></>),
  Manual: (<><path d="M12 6.5C10 4.8 7 4.3 4.5 4.8v13.4c2.5-.5 5.5 0 7.5 1.7 2-1.7 5-2.2 7.5-1.7V4.8C17 4.3 14 4.8 12 6.5Z" /><path d="M12 6.5v13.4" /></>),
};

export function AdminMark({ label, className = 'w-5 h-5 shrink-0' }: { label: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {MARKS[label]}
    </svg>
  );
}

export function BurgerMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round">
      <path d="M4 7h16M4 12h10M4 17h16" />
    </svg>
  );
}
export function CrossMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function SpinnerMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span aria-hidden className={`${className} inline-block shrink-0 rounded-full border-2 border-current border-t-transparent animate-spin`} />
  );
}

export function TickMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="m4.5 12.5 5 5L19.5 6.5" />
    </svg>
  );
}

export function FilmMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4" />
    </svg>
  );
}
