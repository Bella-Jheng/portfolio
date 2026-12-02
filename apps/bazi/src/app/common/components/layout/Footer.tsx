'use client';

import { useLocale } from '../../../lib/i18n/locale-context';
import { DemoLink } from '../demo/DemoLink';

export function Footer() {
  const { t } = useLocale();
  return (
    <footer className="bg-bz-paper border-t border-bz-border py-6">
      <div className="container mx-auto px-5 md:px-10 text-center">
        {/* 站內連結：讓搜尋引擎從每一頁都找得到八字知識頁 */}
        <nav aria-label={t('learn.label')} className="mb-3">
          <DemoLink href="/learn" className="text-xs tracking-widest text-bz-muted hover:text-bz-brown">
            {t('learn.label')}
          </DemoLink>
        </nav>
        <p className="text-bz-muted text-xs tracking-widest">
          {t('footer.text')}
        </p>
      </div>
    </footer>
  );
}
