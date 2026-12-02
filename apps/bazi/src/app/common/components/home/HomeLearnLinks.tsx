'use client';

import { DemoLink } from '../demo/DemoLink';
import { PostCard } from '../learn/LearnBlogList';
import { useLocale } from '../../../lib/i18n/locale-context';
import { LEARN_ARTICLES } from '../../../lib/seo/learn-articles';

/** 首頁的「八字小知識」：最新的 4 篇部落格文章（站內連結也讓搜尋引擎找得到這些頁面） */
export function HomeLearnLinks() {
  const { t } = useLocale();
  return (
    <section className="bg-white px-6 md:px-8 py-16 md:py-24">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.3em] text-[#B9985A] font-medium">{t('learn.blogLabel')}</p>
            <h2 className="mt-3 text-2xl md:text-3xl font-medium text-[#2D2420]">{t('learn.label')}</h2>
          </div>
          <DemoLink href="/learn" className="shrink-0 text-sm text-[#6B5D57] hover:text-[#2D2420]">
            {t('learn.viewAll')} →
          </DemoLink>
        </div>
        <ul className="mt-8 md:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {LEARN_ARTICLES.slice(0, 4).map((article) => (
            <li key={article.slug}>
              <PostCard article={article} compact />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
