import type { Metadata } from 'next';
import { DemoLink } from '../../common/components/demo/DemoLink';
import { LearnBlogList } from '../../common/components/learn/LearnBlogList';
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
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);

  const structured = [
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: `${t('learn.label')} – ${SITE_NAME}`,
      url: absoluteUrl('/learn'),
      inLanguage: locale === 'zh' ? 'zh-TW' : 'en',
      blogPost: LEARN_ARTICLES.map((article) => ({
        '@type': 'BlogPosting',
        headline: article.content[locale].h1,
        url: absoluteUrl(`/learn/${article.slug}`),
        datePublished: article.published,
        dateModified: article.updated,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t('learn.home'), item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: t('learn.label'), item: absoluteUrl('/learn') },
      ],
    },
  ];

  return (
    <div className="bg-gradient-to-b from-[#FFF8EC] to-white px-5 md:px-8 pb-16 pt-8 md:pb-24 md:pt-12">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="breadcrumb" className="text-xs text-[#8A7F76]">
          <DemoLink href="/" className="hover:text-[#2D2420]">{t('learn.home')}</DemoLink>
          <span className="mx-1.5" aria-hidden>›</span>
          <span>{t('learn.label')}</span>
        </nav>
        <header className="mt-6 md:mt-8 max-w-2xl">
          <p className="text-xs font-medium tracking-[0.3em] text-[#B9985A]">{t('learn.blogLabel')}</p>
          <h1 className="mt-2 text-3xl md:text-4xl font-medium leading-tight text-[#2D2420]">{t('learn.label')}</h1>
          <p className="mt-3 text-sm md:text-base leading-relaxed text-[#6B5D57]">{t('learn.indexIntro')}</p>
        </header>
        <div className="mt-8">
          <LearnBlogList />
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
    </div>
  );
}
