import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DemoLink } from '../../../common/components/demo/DemoLink';
import { getRequestLocale } from '../../../lib/i18n/server-locale';
import { translate } from '../../../lib/i18n/messages';
import { findLearnArticle, LEARN_ARTICLES, type LearnSection } from '../../../lib/seo/learn-articles';
import { absoluteUrl, jsonLd, SITE_NAME } from '../../../lib/seo/site';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return LEARN_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const article = findLearnArticle(slug);
  if (!article) return {};
  const locale = await getRequestLocale();
  const content = article.content[locale];
  const path = `/learn/${article.slug}`;
  return {
    title: content.title,
    description: content.description,
    keywords: article.keywords,
    alternates: { canonical: path },
    openGraph: {
      title: `${content.title} – ${SITE_NAME}`,
      description: content.description,
      url: path,
      type: 'article',
      modifiedTime: article.updated,
    },
  };
}

function Section({ section }: { section: LearnSection }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl md:text-2xl font-medium text-[#2D2420]">{section.heading}</h2>
      {section.paragraphs?.map((paragraph) => (
        <p key={paragraph} className="mt-4 text-[15px] md:text-base leading-[1.9] text-[#4A403B]">{paragraph}</p>
      ))}
      {section.list && (
        <ul className="mt-4 space-y-2.5">
          {section.list.map((item) => (
            <li key={item} className="flex gap-2.5 text-[15px] md:text-base leading-[1.8] text-[#4A403B]">
              <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#E9B93A]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
      {section.table && (
        <>
          {/* 手機：每一列變成一張卡片，不用左右滑也看得到每一欄 */}
          <ul className="mt-5 space-y-3 sm:hidden">
            {section.table.rows.map((row) => (
              <li key={row.join('|')} className="rounded-2xl border border-[#EFE6D2] bg-white/80 px-4 py-3.5">
                <p className="text-[15px] font-medium text-[#2D2420]">{row[0]}</p>
                <dl className="mt-2 space-y-1.5 text-sm leading-relaxed">
                  {row.slice(1).map((cell, idx) => (
                    <div key={idx} className="flex gap-3">
                      <dt className="w-[5.5rem] shrink-0 text-[#8A7F76]">{section.table?.head[idx + 1]}</dt>
                      <dd className="text-[#4A403B]">{cell}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        <div className="mt-5 hidden sm:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-[#EAD9B0]">
                {section.table.head.map((cell) => (
                  <th key={cell} scope="col" className="whitespace-nowrap px-3 py-2.5 font-medium text-[#2D2420]">{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row) => (
                <tr key={row.join('|')} className="border-b border-[#EFE6D2] align-top">
                  {row.map((cell, idx) => (
                    <td
                      key={idx}
                      className={`px-3 py-2.5 leading-relaxed ${idx === 0 ? 'whitespace-nowrap font-medium text-[#2D2420]' : 'text-[#5A504A]'}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </section>
  );
}

export default async function LearnArticlePage({ params }: Params) {
  const { slug } = await params;
  const article = findLearnArticle(slug);
  if (!article) notFound();
  const locale = await getRequestLocale();
  const t = (key: Parameters<typeof translate>[1], vars?: Parameters<typeof translate>[2]) => translate(locale, key, vars);
  const content = article.content[locale];
  const url = absoluteUrl(`/learn/${article.slug}`);
  const related = LEARN_ARTICLES.filter((other) => other.slug !== article.slug);

  const structured = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: content.h1,
      description: content.description,
      inLanguage: locale === 'zh' ? 'zh-TW' : 'en',
      dateModified: article.updated,
      mainEntityOfPage: url,
      image: absoluteUrl('/og-image.png'),
      keywords: article.keywords.join(', '),
      author: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
      publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png') } },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t('learn.home'), item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: t('learn.label'), item: absoluteUrl('/learn') },
        { '@type': 'ListItem', position: 3, name: content.h1, item: url },
      ],
    },
  ];

  return (
    <div className="bg-gradient-to-b from-[#FFF8EC] to-white px-5 md:px-8 py-10 md:py-16">
      <article className="mx-auto max-w-3xl">
        <nav aria-label="breadcrumb" className="text-xs text-[#8A7F76]">
          <DemoLink href="/" className="hover:text-[#2D2420]">{t('learn.home')}</DemoLink>
          <span className="mx-1.5" aria-hidden>›</span>
          <DemoLink href="/learn" className="hover:text-[#2D2420]">{t('learn.label')}</DemoLink>
        </nav>

        <header className="mt-4">
          <span className="text-3xl" aria-hidden>{article.emoji}</span>
          <h1 className="mt-3 text-2xl md:text-[2rem] font-medium leading-snug text-[#2D2420]">{content.h1}</h1>
          <p className="mt-3 text-xs text-[#8A7F76]">
            <time dateTime={article.updated}>{t('learn.updated', { date: article.updated })}</time>
          </p>
        </header>

        {content.intro.map((paragraph) => (
          <p key={paragraph} className="mt-5 text-[15px] md:text-base leading-[1.9] text-[#4A403B]">{paragraph}</p>
        ))}

        {content.sections.map((section) => (
          <Section key={section.heading} section={section} />
        ))}

        <aside className="mt-14 rounded-3xl bg-[#2D2420] px-6 py-8 md:px-10 text-center text-[#FFFDF5]">
          <p className="text-lg md:text-xl font-medium">{t('learn.ctaTitle')}</p>
          <p className="mt-2 text-sm leading-relaxed text-[#E8DFD3]">{t('learn.ctaText')}</p>
          <DemoLink
            href="/"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#FCD060] px-7 text-sm font-bold tracking-widest text-[#2D2420] transition hover:bg-[#FDE49B]"
          >
            {t('learn.ctaButton')}
          </DemoLink>
        </aside>

        <section className="mt-14">
          <h2 className="text-base font-medium text-[#2D2420]">{t('learn.related')}</h2>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {related.map((other) => (
              <li key={other.slug}>
                <DemoLink
                  href={`/learn/${other.slug}`}
                  className="flex h-full items-start gap-3 rounded-2xl border border-black/5 bg-white/80 p-4 text-sm leading-snug text-[#2D2420] transition-colors hover:bg-white hover:border-[#E9B93A]/60"
                >
                  <span aria-hidden>{other.emoji}</span>
                  <span>{other.content[locale].h1}</span>
                </DemoLink>
              </li>
            ))}
          </ul>
        </section>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
    </div>
  );
}
