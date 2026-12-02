'use client';

import { useState } from 'react';
import { DemoLink } from '../demo/DemoLink';
import { useLocale } from '../../../lib/i18n/locale-context';
import type { Locale } from '../../../lib/i18n/locale';
import { MONTH_NAMES_EN } from '../../../lib/i18n/messages';
import { LEARN_ARTICLES, LEARN_CATEGORIES, readingMinutes, type LearnArticle, type LearnCategory } from '../../../lib/seo/learn-articles';

const WEEKDAYS: Record<Locale, string[]> = {
  zh: ['日', '一', '二', '三', '四', '五', '六'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

/** 日期列：2026.12.02（三） */
function dateLabel(date: string, locale: Locale): string {
  const [y, m, d] = date.split('-').map(Number);
  const weekday = WEEKDAYS[locale][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return locale === 'zh' ? `${date.replace(/-/g, '.')}（${weekday}）` : `${weekday}, ${date.replace(/-/g, '.')}`;
}

/**
 * 部落格列表（無名小站風格）：文章依時間由新到舊一篇一篇往下排，每篇有日期列、標題、前言和「繼續閱讀」；
 * 桌機右側是側欄（文章分類、最新文章、文章彙整），手機的側欄排在文章下面。
 * 分類篩選只在畫面上隱藏文章，所有文章連結都在 HTML 裡，搜尋引擎照樣找得到。
 */
export function LearnBlogList() {
  const { locale, t } = useLocale();
  const [category, setCategory] = useState<LearnCategory | null>(null);
  const posts = category ? LEARN_ARTICLES.filter((article) => article.category === category) : LEARN_ARTICLES;

  const pick = (next: LearnCategory | null) => {
    setCategory(next);
    document.getElementById('learn-posts')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12">
      <div id="learn-posts" className="scroll-mt-6">
        {category && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#EAD9B0] bg-[#FFF8E6] px-4 py-2.5 text-sm text-[#5A4E46]">
            <span>{t('learn.showing', { name: LEARN_CATEGORIES[category][locale] })}</span>
            <button type="button" onClick={() => pick(null)} className="min-h-9 shrink-0 text-[#8A6A1F] underline underline-offset-4">
              {t('learn.clearFilter')}
            </button>
          </div>
        )}
        <div className="space-y-10 md:space-y-12">
          {posts.map((article) => (
            <PostEntry key={article.slug} article={article} onCategory={pick} />
          ))}
        </div>
      </div>

      <Sidebar active={category} onCategory={pick} />
    </div>
  );
}

function PostEntry({ article, onCategory }: { article: LearnArticle; onCategory: (category: LearnCategory) => void }) {
  const { locale, t } = useLocale();
  const content = article.content[locale];
  const href = `/learn/${article.slug}`;
  return (
    <article className="rounded-2xl border border-[#EFE6D2] bg-white/90 shadow-[0_1px_0_rgba(45,36,32,.04)]">
      {/* 日期列 */}
      <p className="border-b border-dashed border-[#E5DCCB] px-5 py-2.5 text-xs tracking-wider text-[#8A7F76] md:px-7">
        <time dateTime={article.published}>{dateLabel(article.published, locale)}</time>
      </p>
      <div className="px-5 pb-5 pt-4 md:px-7 md:pb-6">
        <h2 className="flex items-start gap-2.5 text-lg md:text-xl font-medium leading-snug">
          <span aria-hidden className="shrink-0">{article.emoji}</span>
          <DemoLink href={href} className="text-[#2D2420] hover:text-[#8A6A1F] hover:underline decoration-[#E9B93A] underline-offset-4">
            {content.h1}
          </DemoLink>
        </h2>
        <p className="mt-3 text-[15px] leading-[1.9] text-[#4A403B]">{content.intro[0]}</p>
        <DemoLink href={href} className="mt-3 inline-flex min-h-9 items-center text-sm font-medium text-[#8A6A1F] hover:underline underline-offset-4">
          {t('learn.continue')}
        </DemoLink>
      </div>
      {/* 文章資訊列 */}
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-b-2xl border-t border-[#EFE6D2] bg-[#FBF6EC] px-5 py-2.5 text-xs text-[#8A7F76] md:px-7">
        <button
          type="button"
          onClick={() => onCategory(article.category)}
          className="min-h-7 text-[#6B5D57] underline-offset-4 hover:text-[#2D2420] hover:underline"
        >
          {t('learn.categoryIs', { name: LEARN_CATEGORIES[article.category][locale] })}
        </button>
        <span aria-hidden>｜</span>
        <span>{t('learn.minutes', { n: readingMinutes(content, locale) })}</span>
      </p>
    </article>
  );
}

function SidebarBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#EFE6D2] bg-white/90">
      <h2 className="bg-[#F5EBD6] px-4 py-2.5 text-sm font-medium tracking-wider text-[#5A4E46]">{title}</h2>
      <div className="px-4 py-3">{children}</div>
    </section>
  );
}

function Sidebar({ active, onCategory }: { active: LearnCategory | null; onCategory: (category: LearnCategory | null) => void }) {
  const { locale, t } = useLocale();
  const categories = (Object.keys(LEARN_CATEGORIES) as LearnCategory[])
    .map((key) => ({ key, count: LEARN_ARTICLES.filter((article) => article.category === key).length }))
    .filter((item) => item.count > 0);

  // 文章彙整：依發布年月分組
  const months = new Map<string, number>();
  for (const article of LEARN_ARTICLES) {
    const key = article.published.slice(0, 7);
    months.set(key, (months.get(key) ?? 0) + 1);
  }

  return (
    <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
      <SidebarBox title={t('learn.categories')}>
        <ul className="space-y-0.5 text-sm">
          <li>
            <button
              type="button"
              onClick={() => onCategory(null)}
              className={`flex min-h-9 w-full items-center justify-between ${active === null ? 'font-medium text-[#2D2420]' : 'text-[#6B5D57] hover:text-[#2D2420]'}`}
            >
              <span>{t('learn.all')}</span>
              <span className="text-xs text-[#A39889]">({LEARN_ARTICLES.length})</span>
            </button>
          </li>
          {categories.map(({ key, count }) => (
            <li key={key}>
              <button
                type="button"
                aria-pressed={active === key}
                onClick={() => onCategory(key)}
                className={`flex min-h-9 w-full items-center justify-between ${active === key ? 'font-medium text-[#2D2420]' : 'text-[#6B5D57] hover:text-[#2D2420]'}`}
              >
                <span>› {LEARN_CATEGORIES[key][locale]}</span>
                <span className="text-xs text-[#A39889]">({count})</span>
              </button>
            </li>
          ))}
        </ul>
      </SidebarBox>

      <SidebarBox title={t('learn.recent')}>
        <ul className="space-y-1 text-sm">
          {LEARN_ARTICLES.slice(0, 5).map((article) => (
            <li key={article.slug}>
              <DemoLink href={`/learn/${article.slug}`} className="block py-1.5 leading-snug text-[#6B5D57] hover:text-[#2D2420] hover:underline underline-offset-4">
                {article.content[locale].h1}
              </DemoLink>
            </li>
          ))}
        </ul>
      </SidebarBox>

      <SidebarBox title={t('learn.archive')}>
        <ul className="space-y-1 text-sm text-[#6B5D57]">
          {[...months.entries()].map(([key, count]) => {
            const [year, month] = key.split('-').map(Number);
            const label =
              locale === 'zh'
                ? t('learn.archiveMonth', { year, month })
                : t('learn.archiveMonth', { year, month: MONTH_NAMES_EN[month - 1] });
            return (
              <li key={key} className="flex min-h-8 items-center justify-between">
                <span>{label}</span>
                <span className="text-xs text-[#A39889]">({count})</span>
              </li>
            );
          })}
        </ul>
      </SidebarBox>
    </aside>
  );
}
