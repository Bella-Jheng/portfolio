import type { Metadata } from 'next';
import { DemoLink } from '../../common/components/demo/DemoLink';
import { getRequestLocale } from '../../lib/i18n/server-locale';
import { translate } from '../../lib/i18n/messages';
import { LEARN_ARTICLES } from '../../lib/seo/learn-articles';
import { absoluteUrl, jsonLd, SITE_NAME } from '../../lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const title = translate(locale, 'learn.indexTitle');
  const description = translate(locale, 'learn.indexDescription');
  return {
    title,
    description,
    alternates: { canonical: '/learn' },
    openGraph: { title: `${title} – ${SITE_NAME}`, description, url: '/learn', type: 'website' },
  };
}

export default async function LearnIndexPage() {
  const locale = await getRequestLocale();
  const t = (key: Parameters<typeof translate>[1], vars?: Parameters<typeof translate>[2]) => translate(locale, key, vars);

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('learn.home'), item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: t('learn.label'), item: absoluteUrl('/learn') },
    ],
  };

  return (
    <div className="bg-gradient-to-b from-[#FFF8EC] to-white px-5 md:px-8 py-10 md:py-16">
      <div className="mx-auto max-w-3xl">
        <nav aria-label="breadcrumb" className="text-xs text-[#8A7F76]">
          <DemoLink href="/" className="hover:text-[#2D2420]">{t('learn.home')}</DemoLink>
          <span className="mx-1.5" aria-hidden>›</span>
          <span>{t('learn.label')}</span>
        </nav>
        <h1 className="mt-4 text-2xl md:text-3xl font-medium leading-snug text-[#2D2420]">{t('learn.indexTitle')}</h1>
        <p className="mt-3 text-sm md:text-base leading-relaxed text-[#6B5D57]">{t('learn.indexIntro')}</p>

        <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {LEARN_ARTICLES.map((article) => {
            const content = article.content[locale];
            return (
              <li key={article.slug}>
                <DemoLink
                  href={`/learn/${article.slug}`}
                  className="flex h-full flex-col rounded-2xl border border-black/5 bg-white/80 p-5 transition-colors hover:bg-white hover:border-[#E9B93A]/60"
                >
                  <span className="text-2xl" aria-hidden>{article.emoji}</span>
                  <h2 className="mt-3 text-base font-medium text-[#2D2420]">{content.h1}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#6B5D57]">{content.summary}</p>
                  <span className="mt-4 text-xs tracking-widest text-[#B9985A]">{t('learn.readMore')} →</span>
                </DemoLink>
              </li>
            );
          })}
        </ul>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} />
    </div>
  );
}
