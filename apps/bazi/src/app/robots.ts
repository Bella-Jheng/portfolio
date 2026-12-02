import type { MetadataRoute } from 'next';
import { absoluteUrl } from './lib/seo/site';

// 個人資料（排盤結果、我的）、管理頁、表單和 API 不給搜尋引擎爬；這些頁面本身也有 noindex
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/result/', '/me', '/dashboard', '/knowledge', '/test', '/form', '/api/', '/zz-'],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
