'use client';

import Link from 'next/link';
import Image from 'next/image';
import { LanguageToggle } from '../language-toggle/LanguageToggle';
import { useLocale } from '../../../lib/i18n/locale-context';
import { usePathname } from 'next/navigation';
import { useDemoUrl, withDemo } from '../../../lib/demo/demo-url';
import { useChartNav } from '../bottom-nav/BottomNav';

/**
 * 頂部：Logo 和中英切換。手機和平板直向用底部懸浮導覽（BottomNav）；
 * 桌機（lg 以上）底部導覽會蓋住內容，改在這裡顯示文字導覽：排盤 / 許願池 / 知識 / 我的
 */
export function Header() {
  const { locale, t } = useLocale();
  // 訪客 Demo：站內連結都要帶著 ?demo=1，拿掉就會回到正式模式
  const demo = useDemoUrl();
  const pathname = usePathname();
  const href = (path: string) => withDemo(path, demo);
  const { chartHref, onChart } = useChartNav(href);
  const links = [
    { href: chartHref, label: t('nav.chart'), active: onChart },
    { href: href('/feedback'), label: t('nav.feedback'), active: pathname === '/feedback' },
    { href: href('/learn'), label: t('nav.learn'), active: pathname === '/learn' || pathname.startsWith('/learn/') },
    { href: href('/me'), label: t('nav.me'), active: pathname === '/me' },
  ];

  return (
    <header className="top-0 left-0 right-0 z-50">
      <div className="flex items-center justify-between h-16 pl-8 pr-4 md:px-8">
        {/* Logo — px-8 aligns with homepage top-left text */}
        <Link href={withDemo('/', demo)} className="flex items-center gap-3 group">
          <Image
            src="/cats/bazi-cat-default.webp"
            alt={t('header.logoAlt')}
            width={30}
            height={30}
            className="transition-transform group-hover:scale-105"
          />
          <span className={`text-bz-brown font-black text-xl whitespace-nowrap ${locale === 'zh' ? 'tracking-[0.15em]' : 'tracking-wide'}`}>
            {t('header.title')}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {/* 桌機導覽：手機、平板直向不顯示（用底部懸浮導覽） */}
          <nav aria-label={t('nav.aria')} className="hidden lg:flex">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                aria-current={link.active ? 'page' : undefined}
                className={`flex min-h-11 items-center px-3.5 text-[15px] transition-colors ${
                  link.active
                    ? 'font-bold text-[#2D2420] shadow-[inset_0_-2px_0_#E9B93A]'
                    : 'text-[#6B5D57] hover:text-[#2D2420]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {/* 中 / EN 切換 */}
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
