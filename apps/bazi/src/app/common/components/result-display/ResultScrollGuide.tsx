'use client';

import { useEffect, useState } from 'react';
import { useLocale } from '../../../lib/i18n/locale-context';
import type { MessageKey } from '../../../lib/i18n/messages';

/** 結果頁三個段落的錨點 id，ResultDisplay 會把它們掛在對應區塊上 */
export const RESULT_SECTION_IDS = {
  card: 'result-section-card',
  tabs: 'result-section-tabs',
  qa: 'result-section-qa',
} as const;

const SECTIONS: { id: string; label: MessageKey }[] = [
  { id: RESULT_SECTION_IDS.card, label: 'result.sectionCard' },
  { id: RESULT_SECTION_IDS.tabs, label: 'result.sectionTabs' },
  { id: RESULT_SECTION_IDS.qa, label: 'result.sectionQa' },
];

/**
 * 桌機結果頁的捲動提示：第一屏只看得到天生卡，使用者不知道下面還有分析。
 * - 左側章節點（xl 以上）：目前看到的段落會亮起來，點了平滑捲過去。
 *   1024–1279px（例如 iPad 橫向）左邊空間不夠，會壓到輪播的左箭頭，所以不顯示。
 * - 底部置中的「往下還有完整分析」（lg 以上）：一開始捲動就淡出。
 *   滑鼠裝置顯示滾輪圖示，觸控裝置（平板橫向）顯示往下箭頭。
 * 手機和平板直向（lg 以下）完全不顯示，那裡有底部導覽，版型不變。
 */
export function ResultScrollGuide() {
  const { t } = useLocale();
  const [active, setActive] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 60);
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
      if (atBottom) {
        setActive(SECTIONS.length - 1);
        return;
      }
      // 段落頂端超過視窗一半，就算進入那一段
      const line = window.innerHeight * 0.5;
      let current = 0;
      SECTIONS.forEach((section, idx) => {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top <= line) current = idx;
      });
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const goTo = (idx: number) => {
    const el = document.getElementById(SECTIONS[idx].id);
    if (!el) return;
    const top = idx === 0 ? 0 : el.getBoundingClientRect().top + window.scrollY - 16;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <>
      <nav
        aria-label={t('result.sectionsAria')}
        className="hidden xl:flex fixed left-6 top-1/2 -translate-y-1/2 z-40 flex-col gap-1.5"
      >
        {SECTIONS.map((section, idx) => {
          const on = idx === active;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-current={on ? 'true' : undefined}
              className="group flex min-h-11 items-center gap-2.5 text-left"
            >
              <span
                aria-hidden
                className={`shrink-0 rounded-full transition-all duration-200 ${
                  on ? 'h-3 w-3 bg-[#2D2420]' : 'ml-0.5 h-2 w-2 bg-[#C9C1B6] group-hover:bg-[#8A7F76]'
                }`}
              />
              <span
                className={`rounded-lg bg-white/90 px-2 py-0.5 text-xs shadow-[0_1px_3px_rgba(0,0,0,.06)] transition-colors ${
                  on ? 'font-bold text-[#2D2420]' : 'text-[#6B5D57] group-hover:text-[#2D2420]'
                }`}
              >
                {t(section.label)}
              </span>
            </button>
          );
        })}
      </nav>

      {/* 浮在畫面上的膠囊，跟底下的輪播、按鈕重疊時也看得出是提示，不會跟內容混在一起 */}
      <div
        aria-hidden
        className={`hidden lg:flex pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 z-40 items-center gap-2.5 rounded-full border border-[#EAE5DF] bg-white/95 py-2 pl-3.5 pr-4 shadow-[0_6px_20px_rgba(45,36,32,.14)] backdrop-blur-sm transition-opacity duration-300 ${
          scrolled ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* 滑鼠：滾輪圖示 */}
        <span className="bz-hint-mouse h-6 w-4 shrink-0 justify-center rounded-[9px] border-[1.5px] border-[#6E6A5E] pt-1">
          <span className="bz-wheel h-1.5 w-[3px] rounded-sm bg-[#6E6A5E]" />
        </span>
        {/* 觸控：往下箭頭 */}
        <svg
          className="bz-hint-touch h-5 w-5 shrink-0 animate-bounce text-[#6E6A5E]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
        <span className="whitespace-nowrap text-xs tracking-[0.2em] text-[#4A4A4A]">{t('result.scrollHint')}</span>
      </div>
    </>
  );
}
