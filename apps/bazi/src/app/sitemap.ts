import type { MetadataRoute } from 'next';
import { absoluteUrl } from './lib/seo/site';
import { LEARN_ARTICLES } from './lib/seo/learn-articles';

// 只列可以被收錄的公開頁面：首頁、八字知識、許願池
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/learn'), changeFrequency: 'monthly', priority: 0.8 },
    ...LEARN_ARTICLES.map((article) => ({
      url: absoluteUrl(`/learn/${article.slug}`),
      lastModified: article.updated,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    { url: absoluteUrl('/feedback'), changeFrequency: 'weekly', priority: 0.3 },
  ];
}
