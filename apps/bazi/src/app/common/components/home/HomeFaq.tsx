'use client';

import { useLocale } from '../../../lib/i18n/locale-context';
import { HOME_FAQ } from '../../../lib/seo/faq';
import { absoluteUrl, HOME_DESCRIPTION, jsonLd, SITE_NAME } from '../../../lib/seo/site';

/**
 * 首頁常見問題：用 <details> 摺疊，點開就看得到答案（沒有 JS 也能用，爬蟲也讀得到全文）。
 * 同時輸出 FAQPage 和 WebApplication 兩份結構化資料，內容跟畫面上的文字一樣。
 */
export function HomeFaq() {
  const { locale } = useLocale();
  const faq = HOME_FAQ[locale];

  const structured = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: SITE_NAME,
      alternateName: 'Bazi Cat',
      url: absoluteUrl('/'),
      description: HOME_DESCRIPTION,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web, iOS, Android',
      inLanguage: ['zh-TW', 'en'],
      image: absoluteUrl('/og-image.png'),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' },
    },
  ];

  return (
    <section className="bg-[#FFF9EE] px-6 md:px-8 py-16 md:py-24" aria-labelledby="home-faq-title">
      <div className="max-w-3xl mx-auto">
        <p className="text-xs tracking-[0.3em] text-[#B9985A] font-medium">{faq.label}</p>
        <h2 id="home-faq-title" className="mt-3 text-2xl md:text-3xl font-medium text-[#2D2420]">
          {faq.title}
        </h2>
        <div className="mt-8 md:mt-10 divide-y divide-[#EAE0CC] border-y border-[#EAE0CC]">
          {faq.items.map((item) => (
            <details key={item.q} className="group py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-medium text-[#2D2420] [&::-webkit-details-marker]:hidden">
                {item.q}
                <svg
                  aria-hidden
                  className="h-5 w-5 shrink-0 text-[#B9985A] transition-transform duration-200 group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <p className="pb-5 pr-8 text-sm leading-relaxed text-[#6B5D57]">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
    </section>
  );
}
