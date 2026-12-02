import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DemoLink } from '../../../common/components/demo/DemoLink';
import { getRequestLocale } from '../../../lib/i18n/server-locale';
import { translate } from '../../../lib/i18n/messages';
import { findLearnArticle, LEARN_ARTICLES, type LearnSection } from '../../../lib/seo/learn-articles';
import { ArticleMeta } from '../../../common/components/learn/ArticleMeta';
import { PostCard } from '../../../common/components/learn/PostCard';
import { FiveElementsDiagram } from '../../../common/components/learn/FiveElementsDiagram';
import type { Locale } from '../../../lib/i18n/locale';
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
      publishedTime: article.published,
      modifiedTime: article.updated,
    },
  };
}

function Section({ section, id, locale }: { section: LearnSection; id: string; locale: Locale }) {
  // 手機卡片：每格內容都很短（例如五行對應表的「春」「東」）就兩欄並排，不然一張卡會拉得很長；
  // 內容長的（例如「2027 的重點」）維持一行一個，才不會擠
  const compactCards = !!section.table && section.table.rows.every((row) => row.slice(1).every((cell) => cell.length <= 12));
  return (
    <section id={id} className="mt-10 scroll-mt-6">
      <h2 className="text-xl md:text-2xl font-medium text-[#2D2420]">{section.heading}</h2>
      {section.figure === 'fiveElementsCycle' && <FiveElementsDiagram locale={locale} />}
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
                <dl className={`mt-2 text-sm leading-relaxed ${compactCards ? 'grid grid-cols-2 gap-x-4 gap-y-2.5 [&>div:last-child:nth-child(odd)]:col-span-2' : 'space-y-2.5'}`}>
                  {row.slice(1).map((cell, idx) => (
                    <div key={idx}>
                      <dt className="text-xs text-[#8A7F76]">{section.table?.head[idx + 1]}</dt>
                      <dd className="mt-0.5 text-[#4A403B]">{cell}</dd>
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
  const index = LEARN_ARTICLES.findIndex((other) => other.slug === article.slug);
  // 列表是新到舊排：上一篇 = 比較新的那篇，下一篇 = 比較舊的那篇
  const prev = LEARN_ARTICLES[index - 1];
  const next = LEARN_ARTICLES[index + 1];
  const related = LEARN_ARTICLES.filter((other) => other.slug !== article.slug)
    .sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category))
    .slice(0, 3);
  const sectionId = (idx: number) => `section-${idx + 1}`;

  const structured = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: content.h1,
      datePublished: article.published,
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

  const toc = (
    <ol className="space-y-1.5 text-sm">
      {content.sections.map((section, idx) => (
        <li key={section.heading}>
          <a href={`#${sectionId(idx)}`} className="flex gap-2 py-1 leading-snug text-[#5A4E46] hover:text-[#2D2420]">
            <span className="w-4 shrink-0 text-[#B9985A]">{idx + 1}</span>
            <span>{section.heading}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="bg-gradient-to-b from-[#FFF8EC] to-white px-5 md:px-8 pb-16 pt-8 md:pb-24 md:pt-12">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="breadcrumb" className="text-xs text-[#8A7F76]">
          <DemoLink href="/" className="hover:text-[#2D2420]">{t('learn.home')}</DemoLink>
          <span className="mx-1.5" aria-hidden>›</span>
          <DemoLink href="/learn" className="hover:text-[#2D2420]">{t('learn.label')}</DemoLink>
        </nav>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-14">
          <article className="max-w-[720px]">
            <header className="mt-5 md:mt-6">
              <span className="text-4xl" aria-hidden>{article.emoji}</span>
              <ArticleMeta className="mt-4" article={article} locale={locale} />
              <h1 className="mt-3 text-[1.625rem] md:text-[2.125rem] font-medium leading-snug text-[#2D2420]">{content.h1}</h1>
              {article.updated !== article.published && (
                <p className="mt-2 text-xs text-[#8A7F76]">{t('learn.updated', { date: article.updated })}</p>
              )}
            </header>

            {/* 手機、平板：目錄摺疊在標題下面 */}
            <details className="group mt-6 rounded-2xl border border-[#EFE6D2] bg-white/70 px-4 lg:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-medium text-[#2D2420] [&::-webkit-details-marker]:hidden">
                {t('learn.toc')}
                <svg aria-hidden className="h-5 w-5 text-[#B9985A] transition-transform duration-200 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <div className="pb-4">{toc}</div>
            </details>

            {content.intro.map((paragraph) => (
              <p key={paragraph} className="mt-5 text-[15px] md:text-base leading-[1.9] text-[#4A403B]">{paragraph}</p>
            ))}

            {content.sections.map((section, idx) => (
              <Section key={section.heading} section={section} id={sectionId(idx)} locale={locale} />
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

            {(prev || next) && (
              <nav aria-label={`${t('learn.prev')} / ${t('learn.next')}`} className="mt-10 grid grid-cols-2 gap-3">
                {prev ? (
                  <DemoLink href={`/learn/${prev.slug}`} className="rounded-2xl border border-black/5 bg-white/80 p-4 hover:bg-white">
                    <span className="text-xs text-[#8A7F76]">← {t('learn.prev')}</span>
                    <span className="mt-1.5 block text-sm leading-snug text-[#2D2420]">{prev.content[locale].h1}</span>
                  </DemoLink>
                ) : <span />}
                {next && (
                  <DemoLink href={`/learn/${next.slug}`} className="rounded-2xl border border-black/5 bg-white/80 p-4 text-right hover:bg-white">
                    <span className="text-xs text-[#8A7F76]">{t('learn.next')} →</span>
                    <span className="mt-1.5 block text-sm leading-snug text-[#2D2420]">{next.content[locale].h1}</span>
                  </DemoLink>
                )}
              </nav>
            )}
          </article>

          {/* 桌機：目錄固定在右側 */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 mt-8">
              <p className="text-xs font-medium tracking-[0.25em] text-[#B9985A]">{t('learn.toc')}</p>
              <div className="mt-3 border-l border-[#EAD9B0] pl-4">{toc}</div>
            </div>
          </aside>
        </div>

        <section className="mt-16">
          <h2 className="text-lg font-medium text-[#2D2420]">{t('learn.related')}</h2>
          <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {related.map((other) => (
              <li key={other.slug}>
                <PostCard article={other} compact />
              </li>
            ))}
          </ul>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
    </div>
  );
}
