import './global.css';
import type { Metadata } from 'next';
import { NEW_ORIGIN } from './moved';

export const metadata: Metadata = {
  metadataBase: new URL('https://portfolio-bazi.vercel.app'),
  title: '命格貓搬新家了 – 命格貓 Bazi Cat',
  description: `命格貓已經搬到新網址 ${NEW_ORIGIN}，舊網站即將關閉。`,
  // 舊網址不再被收錄，搜尋引擎改收錄新網站
  robots: { index: false, follow: true },
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
  openGraph: {
    title: '命格貓搬新家了',
    description: `命格貓已經搬到新網址 ${NEW_ORIGIN}`,
    url: NEW_ORIGIN,
    siteName: '命格貓 Bazi Cat',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
