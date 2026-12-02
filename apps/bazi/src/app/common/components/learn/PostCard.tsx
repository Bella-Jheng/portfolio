'use client';

import { DemoLink } from '../demo/DemoLink';
import { useLocale } from '../../../lib/i18n/locale-context';
import type { LearnArticle } from '../../../lib/seo/learn-articles';

/** 文章卡片：emoji、標題、摘要（首頁「八字小知識」和文章頁的延伸閱讀共用） */
export function PostCard({ article, compact = false }: { article: LearnArticle; compact?: boolean }) {
  const { locale } = useLocale();
  const content = article.content[locale];
  return (
    <DemoLink
      href={`/learn/${article.slug}`}
      className="flex h-full flex-col rounded-2xl border border-black/5 bg-[#FFFDF5] p-5 transition-colors hover:border-[#E9B93A]/60 hover:bg-white"
    >
      <span className="text-2xl" aria-hidden>{article.emoji}</span>
      <h3 className="mt-3 text-sm md:text-base font-medium leading-snug text-[#2D2420]">{content.h1}</h3>
      {!compact && <p className="mt-2 text-xs md:text-sm leading-relaxed text-[#6B5D57]">{content.summary}</p>}
    </DemoLink>
  );
}
