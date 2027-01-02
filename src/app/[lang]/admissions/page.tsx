import Link from 'next/link';
import { sanitizeCmsHtml } from '@/lib/sanitize';
import PageShell from '@/components/PageShell';
import PageUnavailable from '@/components/PageUnavailable';
import { getAdmissionsConfig, getPageContent, getSettings, pageVisible } from '@/lib/data';
import { linesOf } from '@/lib/admissions';
import { pick, t } from '@/lib/i18n';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admissions',
  description: 'Admissions at Govt School of Excellence Bal Vinay Mandir, Indore — how to apply for Classes 1 to 12, documents required and the admission process.',
};

export const revalidate = 300;

const TEXT = {
  open: { en: 'Admissions are open', hi: 'प्रवेश प्रारंभ है' },
  closed: { en: 'Admissions are currently closed', hi: 'प्रवेश अभी बंद है' },
  session: { en: 'Session', hi: 'सत्र' },
  howToApply: { en: 'How to Apply', hi: 'प्रवेश कैसे लें' },
  documents: { en: 'Documents Required', hi: 'आवश्यक दस्तावेज़' },
  dates: { en: 'Important Dates & Notes', hi: 'महत्वपूर्ण तिथियाँ व जानकारी' },
  moreInfo: { en: 'More Information', hi: 'अधिक जानकारी' },
};

export default async function AdmissionsPage({ params }: { params: { lang: string } }) {
  const lang = params.lang === 'hi' ? 'hi' : 'en';
  const [page, settings, config] = await Promise.all([
    getPageContent('admissions', lang),
    getSettings(lang),
    getAdmissionsConfig(),
  ]);
  if (!pageVisible(settings, 'admissions')) return <PageUnavailable lang={lang} />;

  const steps = linesOf(pick(lang, config.steps, config.steps_hi));
  const documents = linesOf(pick(lang, config.documents, config.documents_hi));

  return (
    <PageShell
      kicker={t(lang, 'navAdmissions')}
      title={pick(lang, page.title, page.title_hi)}
      lang={lang}
    >
      {/* Status banner — controlled by the admin Admissions toggle */}
      <div
        className={`rounded-2xl p-6 sm:p-7 shadow-card ${
          config.open ? 'bg-navy-900 text-white' : 'bg-slate-200 text-slate-700'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-bold ${
              config.open ? 'bg-saffron text-navy-950' : 'bg-slate-400 text-white'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${config.open ? 'bg-green-700' : 'bg-white'}`} aria-hidden />
            {config.open ? TEXT.open[lang] : TEXT.closed[lang]}
          </span>
          {config.session && (
            <span className={`text-sm font-semibold ${config.open ? 'text-white/75' : 'text-slate-500'}`}>
              {TEXT.session[lang]} {config.session}
            </span>
          )}
        </div>
        <h2 className="font-display font-extrabold text-[24px] sm:text-[28px] leading-tight mt-4">
          {pick(lang, config.heading, config.heading_hi)}
        </h2>
        {pick(lang, config.description, config.description_hi) && (
          <p className={`mt-2.5 leading-relaxed max-w-3xl ${config.open ? 'text-white/85' : 'text-slate-600'}`}>
            {pick(lang, config.description, config.description_hi)}
          </p>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-10 mt-10">
        <div className="lg:col-span-8 space-y-10">
          {steps.length > 0 && (
            <section>
              <h2 className="font-display font-extrabold text-[22px] text-navy-900">
                {TEXT.howToApply[lang]}
              </h2>
              <ol className="mt-4 space-y-3">
                {steps.map((step, i) => (
                  <li key={i} className="flex gap-3.5 bg-white rounded-xl border border-slate-200 shadow-soft px-5 py-4">
                    <span className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-navy-700 text-white font-display font-bold text-sm">
                      {i + 1}
                    </span>
                    <span className="text-slate-600 leading-relaxed pt-1">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {documents.length > 0 && (
            <section>
              <h2 className="font-display font-extrabold text-[22px] text-navy-900">
                {TEXT.documents[lang]}
              </h2>
              <ul className="mt-4 grid sm:grid-cols-2 gap-3">
                {documents.map((doc, i) => (
                  <li key={i} className="flex gap-2.5 bg-white rounded-xl border border-slate-200 shadow-soft px-4 py-3.5 text-slate-600">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 text-navy-700" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                    <span className="leading-relaxed">{doc}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {config.show_extra && pick(lang, page.body, page.body_hi) && (
            <section>
              <h2 className="font-display font-extrabold text-[22px] text-navy-900">
                {TEXT.moreInfo[lang]}
              </h2>
              <div
                className="cms-body text-[17px] text-slate-600 mt-3"
                dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(pick(lang, page.body, page.body_hi)) }}
              />
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-5">
          {pick(lang, config.dates_note, config.dates_note_hi) && (
            <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-6">
              <h2 className="font-display font-extrabold text-[19px] text-navy-900">
                {TEXT.dates[lang]}
              </h2>
              <p className="text-sm mt-2.5 leading-relaxed text-slate-600">
                {pick(lang, config.dates_note, config.dates_note_hi)}
              </p>
            </div>
          )}
          <div className="rounded-2xl bg-saffron p-7 shadow-card lg:sticky lg:top-40">
            <h2 className="font-display font-extrabold text-[22px] text-navy-950">
              {t(lang, 'haveAQuestion')}
            </h2>
            <p className="text-sm mt-2.5 leading-relaxed text-navy-950/80">
              {pick(lang, config.contact_note, config.contact_note_hi) || t(lang, 'admissionsAside')}
            </p>
            {pageVisible(settings, 'contact') && (
              <Link
                href="/contact"
                className="inline-block mt-5 rounded-full bg-navy-950 text-white font-bold px-6 py-3 hover:bg-navy-900 transition-all hover:-translate-y-0.5"
              >
                {t(lang, 'contactTheOffice')} →
              </Link>
            )}
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
