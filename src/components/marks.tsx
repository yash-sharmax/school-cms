// Hand-drawn public marks — no icon library, nothing generic.
import type { ReactNode } from 'react';

const PATHS: Record<string, ReactNode> = {
  pin: (<><path d="M9 4h6l-1 6 3.5 3H13v6.5a1 1 0 0 1-2 0V13H6.5L10 10Z" /></>),
  file: (<><path d="M7 3.5h7L19 8v12.5H7Z" /><path d="M14 3.5V8h5M10 12.5h6M10 16h6" /></>),
  mapPin: (<><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.6" /></>),
  phone: (<path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10 19.7 4.3 14 3.5 5.6A1.5 1.5 0 0 1 5 4Z" />),
  mail: (<><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></>),
  gradCap: (<><path d="m12 5 9.5 4L12 13 2.5 9Z" /><path d="M6.5 11v4.5c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3V11M21.5 9v5" /></>),
  newspaper: (<><rect x="4" y="5" width="14" height="15" rx="1.5" /><path d="M18 9h1.5A1.5 1.5 0 0 1 21 10.5V18a2 2 0 0 1-2 2H6" /><path d="M7.5 9.5h7M7.5 13h7M7.5 16.5h4.5" /></>),
  alert: (<><path d="M12 4 21 20H3Z" /><path d="M12 10v4.5" /><circle cx="12" cy="17.2" r="0.6" fill="currentColor" /></>),
  construction: (<><path d="M4 20h16M6 20v-6h4v6M14 20v-9h4v9" /><path d="m5 11 4-4 3 3 4-5" /></>),
  expand: (<><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" /></>),
  play: (<path d="M8 5.5v13l11-6.5Z" />),
  chevLeft: (<path d="m14.5 5.5-6 6.5 6 6.5" />),
  chevRight: (<path d="m9.5 5.5 6 6.5-6 6.5" />),
  // facilities
  school: (<><path d="M4 20V9.5L12 4l8 5.5V20" /><path d="M2.5 20h19M9.5 20v-5h5v5" /></>),
  sports: (<><path d="M7 4h10v5a5 5 0 0 1-10 0Z" /><path d="M7 5.5H4.5A2.5 2.5 0 0 0 7 10M17 5.5h2.5A2.5 2.5 0 0 1 17 10M12 14v3M8.5 20h7M10 17h4l.7 3H9.3Z" /></>),
  science: (<><path d="M10 3.5h4M11 3.5v5L5.8 18a2 2 0 0 0 1.8 3h8.8a2 2 0 0 0 1.8-3L13 8.5v-5" /><path d="M8 15h8" /></>),
  lab: (<><path d="M11 4.5 15 8l-3.5 3.5L7.5 8Z" /><path d="m10 10-4 6M4 20h13M8.5 16.5h6" /></>),
  innovation: (<><path d="M12 3c3 2 4.5 5.5 4.5 9L12 15l-4.5-3C7.5 8.5 9 5 12 3Z" /><circle cx="12" cy="9" r="1.8" /><path d="M7.5 13 5 17l3.5-.8M16.5 13 19 17l-3.5-.8M10.5 17.5c.3 1.5.8 2.6 1.5 3.5.7-.9 1.2-2 1.5-3.5" /></>),
  vocational: (<path d="M14.5 6.5a4 4 0 0 1 5.3-3.8l-3 3 1 2.5 2.5 1a4 4 0 0 1-5 3.3L7 21a2.1 2.1 0 0 1-3-3l8.3-8.3a4 4 0 0 1 2.2-3.2Z" />),
  computer: (<><rect x="3.5" y="5" width="17" height="11.5" rx="1.8" /><path d="M9 20.5h6M12 16.5v4" /></>),
  library: (<><path d="M12 6.5C10 4.8 7 4.3 4.5 4.8v13.4c2.5-.5 5.5 0 7.5 1.7 2-1.7 5-2.2 7.5-1.7V4.8C17 4.3 14 4.8 12 6.5Z" /><path d="M12 6.5v13.4" /></>),
  arts: (<><circle cx="9" cy="10" r="5.5" /><circle cx="7.2" cy="9" r="0.7" fill="currentColor" stroke="none" /><circle cx="10.8" cy="9" r="0.7" fill="currentColor" stroke="none" /><path d="M7 13c1.2 1 2.8 1 4 0M15.5 15.5c2.8.3 5-1.8 5-4.5" /></>),
  music: (<><path d="M9 18.5V6l10-2v11.5" /><circle cx="6.5" cy="18.5" r="2.5" /><circle cx="16.5" cy="15.5" r="2.5" /></>),
};

export function Mark({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor"
      strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name] || PATHS.school}
    </svg>
  );
}

export function SpinnerMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <span aria-hidden className={`${className} inline-block shrink-0 rounded-full border-2 border-current border-t-transparent animate-spin`} />
  );
}
