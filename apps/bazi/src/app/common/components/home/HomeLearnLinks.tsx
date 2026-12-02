'use client';

import { DemoLink } from '../demo/DemoLink';
import { useLocale } from '../../../lib/i18n/locale-context';
import { LEARN_ARTICLES } from '../../../lib/seo/learn-articles';

/** 首頁的「八字小知識」：連到各篇知識頁（站內連結也讓搜尋引擎找得到這些頁面） */
export function HomeLearnLinks() {
  const { locale, t } = useLocale();
  return (
    <section className="bg-white px-6 md:px-8 py-16 md:py-24">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.3em] text-[#B9985A] font-medium">LEARN</p>
            <h2 className="mt-3 text-2xl md:text-3xl font-medium text-[#2D2420]">{t('learn.label')}</h2>
          </div>
          <DemoLink href="/learn" className="shrink-0 text-sm text-[#6B5D57] hover:text-[#2D2420]">
            {t('learn.viewAll')} →
          </DemoLink>
        </div>
        <ul className="mt-8 md:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LEARN_ARTICLES.map((article) => (
            <li key={article.slug}>
              <DemoLink
                href={`/learn/${article.slug}`}
                className="flex h-full flex-col rounded-2xl border border-black/5 bg-[#FFFDF5] p-5 transition-colors hover:bg-white hover:border-[#E9B93A]/60"
              >
                <span className="text-2xl" aria-hidden>{article.emoji}</span>
                <h3 className="mt-3 text-sm md:text-base font-medium leading-snug text-[#2D2420]">{article.content[locale].h1}</h3>
                <p className="mt-2 text-xs md:text-sm leading-relaxed text-[#6B5D57]">{article.content[locale].summary}</p>
              </DemoLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
