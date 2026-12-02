import type { Locale } from '../../../lib/i18n/locale';
import { translate } from '../../../lib/i18n/messages';
import { LEARN_CATEGORIES, readingMinutes, type LearnArticle } from '../../../lib/seo/learn-articles';

export function formatLearnDate(date: string): string {
  return date.replace(/-/g, '.');
}

/** 文章資訊：分類・日期・閱讀時間 */
export function ArticleMeta({ article, locale, className = '' }: { article: LearnArticle; locale: Locale; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8A7F76] ${className}`}>
      <span className="rounded-full bg-[#2D2420]/[0.06] px-2.5 py-0.5 font-medium text-[#5A4E46]">
        {LEARN_CATEGORIES[article.category][locale]}
      </span>
      <time dateTime={article.published}>{formatLearnDate(article.published)}</time>
      <span aria-hidden>·</span>
      <span>{translate(locale, 'learn.minutes', { n: readingMinutes(article.content[locale], locale) })}</span>
    </p>
  );
}
