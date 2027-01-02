import GalleryGrid from '@/components/GalleryGrid';
import { Mark } from '@/components/marks';
import Image from 'next/image';
import Link from 'next/link';
import FacilityIcon from '@/components/FacilityIcon';
import Hero from '@/components/Hero';
import SectionHeading from '@/components/SectionHeading';
import {
  externalHref,
  formatDate,
  getEvents,
  getFacilities,
  getGallery,
  getHeroSlides,
  getNews,
  getNotices,
  getSettings,
  getTeachers,
  mapEmbedSrc,
  mapSearchUrl,
  pageVisible,
} from '@/lib/data';
import { pick, t } from '@/lib/i18n';

export const revalidate = 300;

const cardCls =
  'rounded-2xl bg-white shadow-card ring-1 ring-slate-900/5 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift';

export default async function HomePage({ params }: { params: { lang: string } }) {
  const lang = params.lang === 'hi' ? 'hi' : 'en';
  const [settings, slides, notices, news, events, gallery, teachers, facilities] =
    await Promise.all([
      getSettings(lang),
      getHeroSlides(lang),
      getNotices(5, lang),
      getNews(3, lang),
      getEvents(3, lang),
      getGallery(6, lang),
      getTeachers(4, lang),
      getFacilities(lang),
    ]);

  const s = settings; // visibility shortcuts

  return (
    <>
      <Hero slides={slides} settings={settings} lang={lang} />

      {/* About strip */}
      {s.show_section_about && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="flex items-center gap-3 text-saffron-dark font-bold tracking-[0.24em] text-[11px] sm:text-xs uppercase mb-3">
              <span className="inline-block h-px w-8 bg-saffron" />
              {t(lang, 'theSchool')}
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-[40px] text-navy-900 leading-[1.12]">
              {t(lang, 'publicSchoolStandard')}
            </h2>
          </div>
          <div className="lg:col-span-7 lg:pt-9">
            <p className="text-lg leading-[1.85] text-slate-600">
              {pick(lang, settings.about_short, settings.about_short_hi)}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {pageVisible(s, 'about') && (
                <Link
                  href="/about"
                  className="rounded-full bg-navy-700 text-white font-bold px-6 py-3 shadow-soft hover:bg-navy-800 transition-all hover:-translate-y-0.5"
                >
                  {t(lang, 'moreAboutUs')} →
                </Link>
              )}
              {pageVisible(s, 'faculty') && (
                <Link
                  href="/faculty"
                  className="rounded-full font-bold px-6 py-3 ring-1 ring-slate-300 hover:ring-navy-700 hover:text-navy-800 transition-colors"
                >
                  {t(lang, 'meetTheFaculty')}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Notices + News */}
      {(s.show_section_notices || s.show_section_news) && (
        <section className="bg-navy-50/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {s.show_section_notices && (
              <div className={s.show_section_news ? 'lg:col-span-5' : 'lg:col-span-7'}>
                <SectionHeading
                  kicker={t(lang, 'noticeBoard')}
                  title={t(lang, 'latestNoticesTitle')}
                  linkHref={pageVisible(s, 'news') ? '/news' : undefined}
                  linkLabel={t(lang, 'allNotices')}
                />
                <ul className="rounded-2xl bg-white shadow-card ring-1 ring-slate-900/5 overflow-hidden divide-y divide-slate-100">
                  {notices.map((n) => (
                    <li key={n.id} className="p-5 sm:p-6 transition-colors hover:bg-navy-50/60">
                      <div className="flex items-start gap-3">
                        <span className="leading-none mt-0.5 shrink-0">
                          {n.is_pinned ? (
                            <span className="text-saffron-dark"><Mark name="pin" className="w-5 h-5" /></span>
                          ) : (
                            <span className="text-navy-600"><Mark name="file" className="w-5 h-5" /></span>
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold leading-snug">
                            {pick(lang, n.title, n.title_hi)}
                          </p>
                          <p className="text-xs text-slate-400 mt-1.5">
                            {formatDate(n.created_at, lang)}
                            {n.link_url && (
                              <>
                                {' • '}
                                <a
                                  href={externalHref(n.link_url)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-navy-700 font-semibold underline underline-offset-2"
                                >
                                  {t(lang, 'viewDownload')}
                                </a>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                  {notices.length === 0 && (
                    <li className="p-6 text-slate-500">{t(lang, 'noNotices')}</li>
                  )}
                </ul>
                {notices.length <= 2 && pageVisible(s, 'contact') && (
                  <div className="mt-5 rounded-2xl bg-navy-800 text-white p-6 sm:p-7 shadow-card">
                    <div className="flex items-start gap-4">
                      <span className="text-saffron shrink-0 mt-0.5">
                        <Mark name="gradCap" className="w-8 h-8" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-xl leading-snug">
                          {t(lang, 'admissionsOpen')}
                        </p>
                        <p className="text-sm text-navy-100/90 mt-1.5 leading-relaxed">
                          {t(lang, 'haveAQuestion')}
                        </p>
                        <Link
                          href="/contact"
                          className="inline-block mt-4 rounded-full bg-saffron text-navy-900 font-bold px-5 py-2.5 text-sm hover:bg-saffron-dark hover:text-white transition-colors"
                        >
                          {t(lang, 'contactTheOffice')} →
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {s.show_section_news && (
              <div className={s.show_section_notices ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <SectionHeading
                  kicker={t(lang, 'campusNews')}
                  title={t(lang, 'newsAndStories')}
                  linkHref={pageVisible(s, 'news') ? '/news' : undefined}
                  linkLabel={t(lang, 'allNews')}
                />
                <div className="grid sm:grid-cols-2 gap-5 items-stretch">
                  {news.map((item, i) => {
                    const featured = news.length >= 3 && i === 0;
                    return (
                    <article key={item.id} className={`${cardCls} flex flex-col h-full ${featured || news.length === 1 ? 'sm:col-span-2' : ''}`}>
                      {item.image_url && (
                        <Image
                          src={item.image_url}
                          alt={pick(lang, item.title, item.title_hi)}
                          width={1200}
                          height={600}
                          sizes={featured || news.length === 1 ? '(max-width: 1024px) 100vw, 700px' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 340px'}
                          className={`w-full object-cover shrink-0 ${featured || news.length === 1 ? 'h-52 sm:h-56' : 'h-40'}`}
                        />
                      )}
                      <div className="p-6 flex flex-col flex-1">
                        <p className="text-[11px] font-bold text-saffron-dark tracking-[0.14em] uppercase">
                          {formatDate(item.publish_date, lang)}
                        </p>
                        <h3 className="font-display font-bold text-[22px] mt-2 leading-snug text-navy-900">
                          {pick(lang, item.title, item.title_hi)}
                        </h3>
                        <p className="text-sm text-slate-500 mt-2.5 leading-relaxed line-clamp-3">
                          {pick(lang, item.excerpt, item.excerpt_hi)}
                        </p>
                      </div>
                    </article>
                    );
                  })}
                  {news.length === 0 && (
                    <p className="text-slate-500">{t(lang, 'noNews')}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Events */}
      {s.show_section_events && events.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
          <SectionHeading
            kicker={t(lang, 'calendar')}
            title={t(lang, 'upcomingEvents')}
            linkHref={pageVisible(s, 'events') ? '/events' : undefined}
            linkLabel={t(lang, 'allEvents')}
          />
          <div className="grid md:grid-cols-3 gap-5">
            {events.map((ev) => (
              <article key={ev.id} className={`${cardCls} p-6 flex gap-5`}>
                <div className="shrink-0 w-[68px] h-[68px] rounded-2xl bg-navy-700 text-white flex flex-col items-center justify-center">
                  <span className="font-display font-extrabold text-[26px] leading-none">
                    {new Date(ev.event_date).getDate()}
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.18em] mt-1">
                    {new Date(ev.event_date)
                      .toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'short' })
                      .toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-lg leading-snug text-navy-900">
                    {pick(lang, ev.title, ev.title_hi)}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                    {pick(lang, ev.description, ev.description_hi)}
                  </p>
                  {ev.location && (
                    <p className="text-xs font-semibold text-navy-700 mt-2.5 flex items-center gap-1">
                      <Mark name="mapPin" className="w-3.5 h-3.5 shrink-0" /> {ev.location}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Facilities strip */}
      {s.show_section_facilities && facilities.length > 0 && (
        <section className="relative bg-navy-900 text-white overflow-hidden">
          <div className="absolute inset-0 texture-dots opacity-50 pointer-events-none" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <SectionHeading
              dark
              kicker={t(lang, 'onCampus')}
              title={t(lang, 'facilitiesTitle')}
              linkHref={pageVisible(s, 'facilities') ? '/facilities' : undefined}
              linkLabel={t(lang, 'exploreAll')}
            />
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {facilities.slice(0, 6).map((f) => (
                <div
                  key={f.id}
                  className="rounded-2xl bg-white/[0.06] ring-1 ring-white/15 p-6 transition-colors hover:bg-white/10"
                >
                  <FacilityIcon icon={f.icon} className="w-9 h-9 text-saffron-light" />
                  <h3 className="font-display font-bold text-lg mt-3.5">
                    {pick(lang, f.title, f.title_hi)}
                  </h3>
                  <p className="text-sm text-white/65 mt-1.5 leading-relaxed">
                    {pick(lang, f.description, f.description_hi)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery preview */}
      {s.show_section_gallery && gallery.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
          <SectionHeading
            kicker={t(lang, 'galleryKicker')}
            title={t(lang, 'momentsFromCampus')}
            linkHref={pageVisible(s, 'gallery') ? '/gallery' : undefined}
            linkLabel={t(lang, 'fullGallery')}
          />
          <GalleryGrid
            columnsClass="grid-cols-2 md:grid-cols-3"
            tileClass="h-52 sm:h-60"
            items={gallery.map((g) => ({
              id: g.id,
              url: g.image_url,
              caption: pick(lang, g.caption, g.caption_hi),
              mediaType: g.media_type,
              category: g.category,
            }))}
          />
        </section>
      )}

      {/* Teachers preview */}
      {s.show_section_faculty && teachers.length > 0 && (
        <section className="bg-navy-50/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <SectionHeading
              kicker={t(lang, 'people')}
              title={t(lang, 'ourFaculty')}
              linkHref={pageVisible(s, 'faculty') ? '/faculty' : undefined}
              linkLabel={t(lang, 'allFaculty')}
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {teachers.map((tc) => (
                <div key={tc.id} className={`${cardCls} p-6 text-center`}>
                  {tc.photo_url ? (
                    <Image
                      src={tc.photo_url}
                      alt={tc.name}
                      width={200}
                      height={200}
                      className="w-20 h-20 rounded-full object-cover mx-auto ring-2 ring-navy-600/25"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-navy-700 text-white font-display font-extrabold text-2xl flex items-center justify-center mx-auto">
                      {tc.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                    </div>
                  )}
                  <h3 className="font-display font-bold mt-4 leading-snug text-navy-900">{tc.name}</h3>
                  <p className="text-navy-700 font-semibold text-sm mt-0.5">
                    {pick(lang, tc.role, tc.role_hi)}
                  </p>
                  {tc.subject && (
                    <p className="text-slate-500 text-sm">
                      {pick(lang, tc.subject, tc.subject_hi)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Map + contact CTA */}
      {s.show_section_map && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="flex items-center gap-3 text-saffron-dark font-bold tracking-[0.24em] text-[11px] sm:text-xs uppercase mb-3">
              <span className="inline-block h-px w-8 bg-saffron" />
              {t(lang, 'visitUs')}
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-[40px] text-navy-900 leading-[1.12]">
              {t(lang, 'findTheSchool')}
            </h2>
            <p className="mt-5 text-slate-600 leading-relaxed text-[17px] flex items-start gap-2">
              <span className="text-navy-700 mt-1 shrink-0"><Mark name="mapPin" className="w-5 h-5" /></span>
              <span>
                {settings.address}, {settings.city}, {settings.state}
                {settings.pincode ? ` — ${settings.pincode}` : ''}
              </span>
            </p>
            {settings.phone && (
              <p className="mt-2.5 font-semibold">
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 hover:text-navy-800 transition-colors">
                  <span className="text-navy-700 shrink-0"><Mark name="phone" className="w-4 h-4" /></span> {settings.phone}
                </a>
              </p>
            )}
            {settings.email && (
              <p className="mt-1.5 font-semibold">
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 hover:text-navy-800 transition-colors">
                  <span className="text-navy-700 shrink-0"><Mark name="mail" className="w-4 h-4" /></span> {settings.email}
                </a>
              </p>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              {pageVisible(s, 'contact') && (
                <Link
                  href="/contact"
                  className="rounded-full bg-saffron text-navy-950 font-bold px-6 py-3 shadow-soft hover:bg-saffron-light transition-all hover:-translate-y-0.5"
                >
                  {t(lang, 'sendAnEnquiry')} →
                </Link>
              )}
              <a
                href={mapSearchUrl(settings)}
                target="_blank"
                rel="noreferrer"
                className="rounded-full font-bold px-6 py-3 ring-1 ring-slate-300 hover:ring-navy-700 hover:text-navy-800 transition-colors"
              >
                {t(lang, 'openInGoogleMaps')} ↗
              </a>
            </div>
          </div>
          <div className="lg:col-span-7 rounded-2xl overflow-hidden shadow-lift ring-1 ring-slate-900/10">
            <iframe
              title="School location map"
              src={mapEmbedSrc(settings)}
              className="w-full h-80 lg:h-full min-h-[340px] block"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>
      )}
    </>
  );
}
