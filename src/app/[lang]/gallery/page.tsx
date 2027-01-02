import GalleryGrid from '@/components/GalleryGrid';
import PageShell from '@/components/PageShell';
import PageUnavailable from '@/components/PageUnavailable';
import { getGallery, getSettings, pageVisible } from '@/lib/data';
import { pick, t } from '@/lib/i18n';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Photo Gallery',
  description: 'Photo and video gallery of Govt School of Excellence Bal Vinay Mandir, Indore — campus, events and student activities.',
};


export const revalidate = 300;

export default async function GalleryPage({ params }: { params: { lang: string } }) {
  const lang = params.lang === 'hi' ? 'hi' : 'en';
  const [gallery, settings] = await Promise.all([getGallery(undefined, lang), getSettings(lang)]);
  if (!pageVisible(settings, 'gallery')) return <PageUnavailable lang={lang} />;

  const categories = Array.from(new Set(gallery.map((g) => g.category)));
  return (
    <PageShell kicker={t(lang, 'galleryKicker')} title={t(lang, 'photoGalleryTitle')} lang={lang}>
      {categories.map((cat) => (
        <div key={cat} className="mb-14">
          <h2 className="flex items-center gap-3 font-display font-bold text-2xl text-navy-900 mb-5">
            <span className="inline-block h-px w-8 bg-saffron" />
            {cat}
          </h2>
          <GalleryGrid
            items={gallery
              .filter((g) => g.category === cat)
              .map((g) => ({
                id: g.id,
                url: g.image_url,
                caption: pick(lang, g.caption, g.caption_hi),
                mediaType: g.media_type,
                category: cat,
              }))}
          />
        </div>
      ))}
      {gallery.length === 0 && (
        <p className="text-slate-500">{t(lang, 'photosSoon')}</p>
      )}
    </PageShell>
  );
}
