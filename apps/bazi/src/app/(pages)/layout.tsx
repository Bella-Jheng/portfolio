import './global.css';
import { Header } from '../common/components/layout/Header';
import { Footer } from '../common/components/layout/Footer';
import { Providers } from '../common/components/layout/Providers';
import { Modal } from '../common/components/modal/Modal';
import { DemoBadge } from '../common/components/demo/Demo';
import { DemoModeSync } from '../common/components/demo/DemoModeSync';
import type { Metadata } from 'next';
import { HTML_LANG } from '../lib/i18n/locale';
import { getRequestLocale } from '../lib/i18n/server-locale';
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from '../lib/seo/site';
import { SplashScreen } from '../common/components/splash/SplashScreen';
import { Onboarding } from '../common/components/onboarding/Onboarding';
import { BottomNav } from '../common/components/bottom-nav/BottomNav';
import { SPLASH_INLINE_SCRIPT } from '../lib/splash';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s – ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  // 首頁的標準網址；其他可收錄的頁面在各自的 layout / page 覆寫成自己的網址
  alternates: { canonical: '/' },
  icons: {
    icon: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
  // 加入主畫面後以 App 形式打開（iPhone 要這樣才能開推播通知）
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'default' },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: '/',
    siteName: SITE_NAME,
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    locale: 'zh_TW',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ['/og-image.png'],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // 語言：先看 cookie（使用者切換過），爬蟲固定中文，其他看瀏覽器語言；伺服器第一次渲染就用對的語言
  const locale = await getRequestLocale();

  return (
    // data-scroll-behavior：換頁時 Next 會暫時關掉 smooth 捲動，新頁面直接出現在最上面，不會看到往上捲的動畫
    <html lang={HTML_LANG[locale]} data-scroll-behavior="smooth">
      <head>
        {/* 看過開場動畫的分頁，在畫面出現前就藏起來，換頁不會再播 */}
        <script dangerouslySetInnerHTML={{ __html: SPLASH_INLINE_SCRIPT }} />
      </head>
      <body>
        <Providers initialLocale={locale}>
          <Header />
          <main>{children}</main>
          <Footer />
          {/* 底部懸浮導覽的高度，避免蓋住頁尾（桌機沒有底部導覽） */}
          <div aria-hidden className="h-24 lg:hidden" />
          <BottomNav />
          <Modal />
          <DemoBadge />
          <DemoModeSync />
          <Onboarding />
          <SplashScreen />
        </Providers>
      </body>
    </html>
  );
}
