import {SUPABASE_ANON_KEY, SUPABASE_URL} from './config';

export interface Settings {
  school_name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  board_name: string;
  established_year: string;
  students_count: string;
  staff_count: string;
  logo_url: string;
}
export interface Notice {id: string; title: string; body: string; is_pinned?: boolean; created_at: string}
export interface NewsItem {id: string; title: string; excerpt: string; body: string; created_at: string}
export interface GalleryItem {id: string; image_url: string; caption: string; category: string; media_type: string}
export interface Teacher {id: string; name: string; role: string; subject: string; photo_url: string}
export interface SchoolEvent {id: string; title: string; description: string; event_date: string; location: string}
export interface Facility {id: string; title: string; description: string; icon: string; image_url: string}
export interface HeroSlide {id: string; title: string; subtitle: string; image_url: string}

async function get<T>(table: string, query: string): Promise<T[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
  });
  if (!res.ok) {
    throw new Error(`Data load failed (${res.status})`);
  }
  return res.json();
}

export interface SchoolData {
  settings: Settings | null;
  notices: Notice[];
  news: NewsItem[];
  gallery: GalleryItem[];
  teachers: Teacher[];
  events: SchoolEvent[];
  facilities: Facility[];
  hero: HeroSlide[];
}

export async function loadSchoolData(): Promise<SchoolData> {
  const [settings, notices, news, gallery, teachers, events, facilities, hero] =
    await Promise.all([
      get<Settings>('site_settings', 'select=*&limit=1').catch(() => []),
      get<Notice>('notices', 'select=*&is_active=eq.true&order=created_at.desc').catch(() => []),
      get<NewsItem>('news', 'select=*&is_active=eq.true&order=created_at.desc').catch(() => []),
      get<GalleryItem>('gallery_images', 'select=*&order=sort_order.asc').catch(() => []),
      get<Teacher>('teachers', 'select=*&is_active=eq.true&order=sort_order.asc').catch(() => []),
      get<SchoolEvent>('events', 'select=*&is_active=eq.true&order=event_date.asc').catch(() => []),
      get<Facility>('facilities', 'select=*&is_active=eq.true&order=sort_order.asc').catch(() => []),
      get<HeroSlide>('hero_slides', 'select=*&is_active=eq.true&order=sort_order.asc').catch(() => []),
    ]);
  return {
    settings: settings[0] || null,
    notices, news, gallery, teachers, events, facilities, hero,
  };
}

export async function sendEnquiry(form: {
  name: string; email: string; phone: string; message: string;
}): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/enquiries`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(form),
  });
  if (!res.ok) {
    throw new Error('Enquiry could not be sent. Please try again.');
  }
}
