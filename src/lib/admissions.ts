// Admissions configuration — stored as JSON in the existing page_content
// table under slug 'admissions-config' (public read, admin write), so no
// database migration is needed. Shared by server (public page, header
// badge) and client (admin form); keep this file import-free.

export interface AdmissionsConfig {
  open: boolean;
  session: string;
  heading: string;
  heading_hi: string;
  description: string;
  description_hi: string;
  steps: string; // one step per line
  steps_hi: string;
  documents: string; // one document per line
  documents_hi: string;
  dates_note: string;
  dates_note_hi: string;
  contact_note: string;
  contact_note_hi: string;
  show_extra: boolean; // show the free-form page body below the sections
}

export const ADMISSIONS_CONFIG_SLUG = 'admissions-config';

export const DEFAULT_ADMISSIONS: AdmissionsConfig = {
  open: true,
  session: '2026–27',
  heading: 'Admissions Open for Classes 1 to 12',
  heading_hi: '',
  description:
    'Admissions follow the rules of the Department of Education, Government of Madhya Pradesh. Parents can visit the school office with the documents listed below to complete the admission.',
  description_hi: '',
  steps: [
    'Visit the school office and collect the admission form.',
    'Fill the form and attach copies of the required documents.',
    'Submit the form at the office and keep the receipt safe.',
    'The school will confirm the class and section after verification.',
  ].join('\n'),
  steps_hi: '',
  documents: [
    'Previous class marksheet',
    'Transfer Certificate (TC)',
    'Samagra ID',
    'Aadhaar card copy',
    'Caste / income certificate (where applicable)',
    'Passport-size photographs',
  ].join('\n'),
  documents_hi: '',
  dates_note:
    'The MP academic session generally begins in April. For the latest admission dates, please check the notice board on this website or contact the school office.',
  dates_note_hi: '',
  contact_note:
    'For admission enquiries, contact the school office or email excellencebalvinaymandir@gmail.com.',
  contact_note_hi: '',
  show_extra: false,
};

export function parseAdmissionsConfig(raw: string | null | undefined): AdmissionsConfig {
  if (!raw) return DEFAULT_ADMISSIONS;
  try {
    const parsed = JSON.parse(raw) as Partial<AdmissionsConfig>;
    return { ...DEFAULT_ADMISSIONS, ...parsed };
  } catch {
    return DEFAULT_ADMISSIONS;
  }
}

export function linesOf(text: string): string[] {
  return (text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}
