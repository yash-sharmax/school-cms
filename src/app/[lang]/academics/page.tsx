import PageShell from '@/components/PageShell';
import { sanitizeCmsHtml } from '@/lib/sanitize';
import PageUnavailable from '@/components/PageUnavailable';
import { getPageContent, getSettings, pageVisible } from '@/lib/data';
import { pick, t } from '@/lib/i18n';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Academics',
  description: 'Academics at Govt School of Excellence Bal Vinay Mandir, Indore — MP Board (MPBSE) curriculum, English medium, Classes 1 to 12.',
};


export const revalidate = 300;

export default async function AcademicsPage({ params }: { params: { lang: string } }) {
  const lang = params.lang === 'hi' ? 'hi' : 'en';
  const [page, settings] = await Promise.all([
    getPageContent('academics', lang),
    getSettings(lang),
  ]);
  if (!pageVisible(settings, 'academics')) return <PageUnavailable lang={lang} />;

  return (
    <PageShell
      kicker={t(lang, 'navAcademics')}
      title={pick(lang, page.title, page.title_hi)}
      lang={lang}
    >
      <div
        className="cms-body text-[17px] text-slate-600 max-w-4xl"
        dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(pick(lang, page.body, page.body_hi)) }}
      />
    </PageShell>
  );
}
