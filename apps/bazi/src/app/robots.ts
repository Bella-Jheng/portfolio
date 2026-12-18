import type { MetadataRoute } from 'next';

// 允許爬蟲進來看到 noindex 與 canonical，排名才會轉到新網站
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' } };
}
