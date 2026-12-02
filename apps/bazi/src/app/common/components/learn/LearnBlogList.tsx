'use client';

import { useState } from 'react';
import { DemoLink } from '../demo/DemoLink';
import { useLocale } from '../../../lib/i18n/locale-context';
import { LEARN_ARTICLES, LEARN_CATEGORIES, type LearnArticle, type LearnCategory } from '../../../lib/seo/learn-articles';
import { ArticleCover } from './ArticleCover';
import { ArticleMeta } from './ArticleMeta';

/**
 * 部落格列表：最上面一篇大的精選（最新文章），下面是文章卡片。
 * 分類篩選只在畫面上隱藏，所有文章的連結都在 HTML 裡，搜尋引擎照樣找得到。
 */
export function LearnBlogList() {
  const { locale, t } = useLocale();
  const [category, setCategory] = useState<LearnCategory | 'all'>('all');
  const used = Object.keys(LEARN_CATEGORIES).filter((key) =>
    LEARN_ARTICLES.some((article) => article.category === key),
  ) as LearnCategory[];
  const list = category === 'all' ? LEARN_ARTICLES : LEARN_ARTICLES.filter((article) => article.category === category);
  const [featured, ...rest] = category === 'all' ? list : [undefined, ...list];

  return (
    <div>
      <div role="group" aria-label={t('learn.label')} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {(['all', ...used] as const).map((key) => {
          const on = key === category;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => setCategory(key)}
              className={`min-h-10 shrink-0 rounded-full border px-4 text-sm transition-colors ${
                on
                  ? 'border-[#2D2420] bg-[#2D2420] text-[#FFFDF5]'
                  : 'border-[#E5DCCB] bg-white/70 text-[#5A4E46] hover:border-[#2D2420]'
              }`}
            >
              {key === 'all' ? t('learn.all') : LEARN_CATEGORIES[key][locale]}
            </button>
          );
        })}
      </div>

      {featured && <FeaturedCard article={featured} />}

      <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {rest.filter((article): article is LearnArticle => !!article).map((article) => (
          <li key={article.slug}>
            <PostCard article={article} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeaturedCard({ article }: { article: LearnArticle }) {
  const { locale, t } = useLocale();
  const content = article.content[locale];
  return (
    <DemoLink
      href={`/learn/${article.slug}`}
      className="group mt-6 grid overflow-hidden rounded-3xl border border-black/5 bg-white shadow-[0_2px_12px_rgba(45,36,32,.05)] transition-shadow hover:shadow-[0_8px_28px_rgba(45,36,32,.10)] md:grid-cols-[1.15fr_1fr]"
    >
      <ArticleCover char={article.cover.char} tone={article.cover.tone} emoji={article.emoji} size="md" className="md:aspect-auto md:h-full" />
      <div className="flex flex-col p-5 md:p-8">
        <p className="text-[11px] font-medium tracking-[0.25em] text-[#B9985A]">{t('learn.latest')}</p>
        <ArticleMeta article={article} locale={locale} className="mt-2" />
        <h2 className="mt-3 text-xl md:text-2xl font-medium leading-snug text-[#2D2420] group-hover:underline decoration-[#E9B93A] decoration-2 underline-offset-4">
          {content.h1}
        </h2>
        <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-[#6B5D57]">{content.summary}</p>
        <span className="mt-auto pt-5 text-xs tracking-widest text-[#B9985A]">{t('learn.readMore')} →</span>
      </div>
    </DemoLink>
  );
}

export function PostCard({ article, compact = false }: { article: LearnArticle; compact?: boolean }) {
  const { locale } = useLocale();
  const content = article.content[locale];
  return (
    <DemoLink
      href={`/learn/${article.slug}`}
      className={`group flex h-full overflow-hidden rounded-2xl border border-black/5 bg-white transition-shadow hover:shadow-[0_8px_24px_rgba(45,36,32,.08)] ${
        compact ? 'flex-row items-center sm:flex-col sm:items-stretch' : 'flex-col'
      }`}
    >
      {/* 精簡版在手機上是「左邊小方圖＋右邊標題」的清單，不會一張大封面接一張 */}
      {compact && (
        <ArticleCover char={article.cover.char} tone={article.cover.tone} emoji={article.emoji} size="thumb" className="w-24 shrink-0 self-stretch sm:hidden" />
      )}
      <ArticleCover
        char={article.cover.char}
        tone={article.cover.tone}
        emoji={article.emoji}
        size="sm"
        className={compact ? 'hidden sm:block' : ''}
      />
      <div className="flex flex-1 flex-col p-4 md:p-5">
        <ArticleMeta article={article} locale={locale} />
        <h3 className="mt-2.5 text-[15px] md:text-base font-medium leading-snug text-[#2D2420] group-hover:underline decoration-[#E9B93A] decoration-2 underline-offset-4">
          {content.h1}
        </h3>
        {!compact && <p className="mt-2 text-sm leading-relaxed text-[#6B5D57]">{content.summary}</p>}
      </div>
    </DemoLink>
  );
}
