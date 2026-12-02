'use client';

import { useState, useRef, useEffect, useLayoutEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Reading } from '../../../types/bazi';
import { useAuth } from '../../../lib/auth-context';
import { STEM_ELEMENT, ELEMENT_THEME, DEFAULT_THEME } from './theme';
import { CardSlide } from './CardSlide';
import { BaziTableSlide } from './BaziTableSlide';
import { MajorFortuneSlide } from './MajorFortuneSlide';
import { MobileCardCarousel } from './MobileCardCarousel';
import { ResultScrollGuide, RESULT_SECTION_IDS } from './ResultScrollGuide';
import { TabSection } from './TabSection';
import { QASection } from './QASection';
import { AdminQASection } from './AdminQASection';
import { FeedbackWidget } from '../feedback/FeedbackWidget';
import { useLocale } from '../../../lib/i18n/locale-context';
import type { MessageKey } from '../../../lib/i18n/messages';
import type { TranslatableFortuneKey } from '../../../types/bazi';
import { useLocalizedReading } from './use-localized-reading';
import { TranslationNotice } from './TranslationNotice';

interface ResultDisplayProps {
  reading: Reading;
  onUpdate: (updated: Reading) => void;
}

// Carousel: 3 slides — 天生卡 (0), 基本排盤 (1), 大運流年 (2)
const SLIDE_TITLES: MessageKey[] = ['result.slideCard', 'result.slideTable', 'result.slideFortune'];

// 結果頁一打開就看得到的欄位，加上目前頁籤用到的欄位；英文介面只翻這些，其他頁籤點開才翻
const ALWAYS_VISIBLE_KEYS: TranslatableFortuneKey[] = ['traits', 'personality', 'tenGodAnalysis'];
const TAB_KEYS: TranslatableFortuneKey[][] = [
  ['cycleAnalysis', 'cycleAnalysisDetail'],
  ['monthlyFortune', 'monthlyFortuneDetail'],
  ['tenGodAnalysis', 'tenGodAnalysisDetail'],
  ['wealth', 'wealthDetail'],
  ['career', 'careerDetail'],
  ['romance', 'romanceDetail'],
  ['health', 'healthDetail'],
  ['remedy', 'remedyDetail'],
  ['actions'],
];

// Infinite carousel for 3 slides: prepend last (2), real slides (0,1,2), append first (0)
const TRACK_ITEMS = [2, 0, 1, 2, 0];

function deriveTheme(reading: Reading) {
  const dayElement = STEM_ELEMENT[reading.pillars?.day?.stem ?? ''] ?? '';
  return ELEMENT_THEME[dayElement] ?? DEFAULT_THEME;
}

function renderSlide(
  contentIdx: number,
  reading: Reading,
  theme: ReturnType<typeof deriveTheme>,
) {
  switch (contentIdx) {
    case 0: return <CardSlide reading={reading} theme={theme} />;
    case 1: return <BaziTableSlide reading={reading} theme={theme} />;
    case 2: return <MajorFortuneSlide reading={reading} theme={theme} />;
    default: return null;
  }
}

export function ResultDisplay({ reading: sourceReading, onUpdate: onSourceUpdate }: ResultDisplayProps) {
  const { isAdmin, getToken } = useAuth();
  const [recalculating, setRecalculating] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [trackIndex, setTrackIndex] = useState(1);
  const [transitionConfig, setTransitionConfig] = useState<React.ComponentProps<typeof motion.div>['transition']>({
    type: 'spring', stiffness: 260, damping: 26,
  });
  const [containerWidth, setContainerWidth] = useState(0);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  // 從推播點進來（?tab=monthly）直接打開本月運勢
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'monthly') setActiveTabIdx(1);
  }, []);
  const [feedbackNudgeSignal, setFeedbackNudgeSignal] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // 進結果頁時固定停在最上面（天生卡），用 instant 蓋過全站的 smooth 捲動，不會看到往上捲的動畫
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [sourceReading.id]);
  const { t } = useLocale();
  const neededKeys = useMemo(
    () => [...ALWAYS_VISIBLE_KEYS, ...(TAB_KEYS[activeTabIdx] ?? [])],
    [activeTabIdx],
  );
  const localized = useLocalizedReading(sourceReading, neededKeys, onSourceUpdate);
  const reading = localized.reading;
  // 子元件拿到的是「顯示用」的命盤（英文時 fortune 已換成英文），回存時要換回中文主版本，
  // 只有子元件真的改了 fortune（例如產生完整分析）才用新的
  const onUpdate = (updated: Reading) => {
    const fortune = updated.fortune === reading.fortune ? sourceReading.fortune : updated.fortune;
    onSourceUpdate({ ...updated, fortune, fortuneZh: undefined });
  };
  const theme = deriveTheme(reading);
  const topPending = localized.missing.some((key) => ALWAYS_VISIBLE_KEYS.includes(key));
  const tabPending = localized.missing.some((key) => (TAB_KEYS[activeTabIdx] ?? []).includes(key));
  const notice = (
    <TranslationNotice failed={localized.failed} translating={localized.translating} onRetry={localized.retry} />
  );

  // 用 sessionStorage 記錄本次瀏覽切換過幾次頁籤：不用存 DB，且分頁/瀏覽器關掉後自然歸零，
  // 下次重新開頁面就會從 0 重新累積，滿 4 次就跳出回饋視窗；同一次瀏覽只跳一次，填過與否都不重複彈出
  const handleTabChange = (idx: number) => {
    setActiveTabIdx(idx);
    try {
      if (sessionStorage.getItem('bazi_feedbackNudgeShown') === 'true') return;
      const count = Number(sessionStorage.getItem('bazi_tabViewCount') ?? '0') + 1;
      sessionStorage.setItem('bazi_tabViewCount', String(count));
      if (count >= 4) {
        sessionStorage.setItem('bazi_feedbackNudgeShown', 'true');
        setFeedbackNudgeSignal((prev) => prev + 1);
      }
    } catch {
      // sessionStorage 在隱私模式等環境可能不可用，略過即可，不影響主要功能
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.offsetWidth);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 鍵盤左右鍵也走同一個安全的移動（stepCarousel 定義在下面，用 ref 拿最新的）
  const stepCarouselRef = useRef<((dir: 1 | -1) => void) | null>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((document.activeElement?.tagName ?? ''))) return;
      if (event.key === 'ArrowRight') stepCarouselRef.current?.(1);
      if (event.key === 'ArrowLeft') stepCarouselRef.current?.(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const spring = () => setTransitionConfig({ type: 'spring', stiffness: 260, damping: 26 });

  // 輪播左右各多放一張複本（3 1 2 3 1）做成無限循環：滑到複本後，動畫結束再瞬間跳回對應的真卡片。
  // 動畫還沒播完就又點（或按鍵盤、拖曳）時，位置會跑到複本外面、整片空白；
  // 所以每次移動前先把位置拉回真卡片（1–3），再往左右走一格，永遠停在有卡片的位置
  const trackRef = useRef(trackIndex);
  trackRef.current = trackIndex;
  const stepCarousel = (dir: 1 | -1) => {
    const current = trackRef.current;
    const real = ((((current - 1) % 3) + 3) % 3) + 1;
    if (real === current) {
      spring();
      setTrackIndex(current + dir);
      return;
    }
    setTransitionConfig({ duration: 0 });
    setTrackIndex(real);
    trackRef.current = real;
    // 等瞬間歸位畫好之後，再用彈簧動畫往下一張
    requestAnimationFrame(() => requestAnimationFrame(() => {
      spring();
      setTrackIndex(real + dir);
    }));
  };
  useEffect(() => {
    stepCarouselRef.current = stepCarousel;
  });

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const token = await getToken();
      const res = await fetch(`/api/result/${reading.id}/recalculate`, {
        method: 'PUT',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!res.ok) { if (data.aiStatusText) console.error('後端api失敗訊息', data.aiStatusText); alert(data.error || '重新計算失敗'); return; }
      onUpdate({ ...reading, pillars: data.pillars, fortune: data.fortune, fortuneEn: {}, questions: data.questions });
    } catch {
      alert(t('tab.networkError'));
    } finally {
      setRecalculating(false);
    }
  };

  const cardWidth = containerWidth ? Math.min(containerWidth * 0.85, 760) : 320;
  const gap = 24;
  const offset = containerWidth ? (containerWidth - cardWidth) / 2 - trackIndex * (cardWidth + gap) : 0;
  const arrowInset = containerWidth ? Math.max(4, Math.round((containerWidth - cardWidth) / 4 - 20)) : 4;
  const slideIndex = trackIndex === 0 ? 2 : trackIndex === 4 ? 0 : trackIndex - 1;

  return (
    <motion.div
      id={RESULT_SECTION_IDS.card}
      className="w-full space-y-10 text-[#4A4A4A]"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* 英文介面：還沒翻好的內容先顯示中文，這裡提示正在準備英文版 */}
      {topPending && notice}
      {/* Mobile: swiper carousel */}
      <MobileCardCarousel reading={reading} theme={theme} />

      {/* Desktop: horizontal carousel */}
      <div className="hidden md:block relative">
        <button
          onClick={() => stepCarousel(-1)}
          className="absolute top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-[#EAE5DF] bg-white flex items-center justify-center text-[#4A4A4A] hover:bg-[#FAF7F4] active:scale-95 transition-all shadow-sm"
          style={{ left: arrowInset }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div ref={containerRef} className="relative w-full overflow-hidden py-4">
          <motion.div
            drag="x"
            dragConstraints={{ left: offset, right: offset }}
            dragElastic={0.4}
            onDragStart={spring}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70) stepCarousel(1);
              else if (info.offset.x > 70) stepCarousel(-1);
              else spring();
            }}
            animate={{ x: offset }}
            transition={transitionConfig}
            onAnimationComplete={() => {
              if (trackIndex <= 0) { setTransitionConfig({ duration: 0 }); setTrackIndex(3); }
              else if (trackIndex >= 4) { setTransitionConfig({ duration: 0 }); setTrackIndex(1); }
            }}
            className="flex items-stretch cursor-grab active:cursor-grabbing"
          >
            {TRACK_ITEMS.map((contentIdx, trackIdx) => (
              <div
                key={trackIdx}
                style={{ width: cardWidth }}
                className={`mx-3 shrink-0 transition-all duration-300 origin-center flex items-stretch ${
                  trackIdx === trackIndex ? 'opacity-100 scale-100' : 'opacity-40 scale-95 pointer-events-none'
                }`}
              >
                <div className="w-full bg-white border border-[#EAE5DF] rounded-3xl shadow-md p-6 md:p-8 flex flex-col h-[580px] overflow-hidden">
                  <div className="flex-1 flex items-stretch w-full min-h-0">
                    {renderSlide(contentIdx, reading, theme)}
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        <button
          onClick={() => stepCarousel(1)}
          className="absolute top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-[#EAE5DF] bg-white flex items-center justify-center text-[#4A4A4A] hover:bg-[#FAF7F4] active:scale-95 transition-all shadow-sm"
          style={{ right: arrowInset }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div className="flex flex-col items-center gap-1.5 mt-2">
          <span className="text-xs font-bold tracking-widest text-[#636363] uppercase">{t(SLIDE_TITLES[slideIndex])}</span>
          <div className="flex items-center gap-3 w-full max-w-[240px]">
            <span className="text-[10px] font-mono text-[#6B6159] tracking-widest shrink-0">{slideIndex + 1} / 3</span>
            <div className="h-1 flex-1 bg-black/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#4A4A4A] transition-all duration-300 ease-out"
                style={{ width: `${((slideIndex + 1) / 3) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="flex justify-center -mt-4">
          <motion.button
            onClick={handleRecalculate}
            disabled={recalculating}
            className="text-xs text-[#6B6159] border border-[#EAE5DF] bg-white px-5 py-2 rounded-full hover:border-[#E87878] hover:text-[#E87878] transition-all disabled:opacity-40 shadow-sm"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {recalculating ? '重新計算中…' : '↺ 重新排盤（Admin）'}
          </motion.button>
        </div>
      )}

      {/* Tab section: all other slides */}
      {/* 桌機（lg 以上）縮成跟天生卡一樣寬並置中；手機、平板直向維持滿版 */}
      <div id={RESULT_SECTION_IDS.tabs} className="lg:mx-auto lg:max-w-[760px]">
        <TabSection reading={reading} theme={theme} activeTabIdx={activeTabIdx} onActiveTabChange={handleTabChange} onUpdate={onUpdate} notice={tabPending ? notice : null} />
      </div>

      <div id={RESULT_SECTION_IDS.qa}>
        <QASection reading={reading} theme={theme} onUpdate={onUpdate} />
      </div>

      {isAdmin && (
        <AdminQASection reading={reading} onUpdate={onUpdate} />
      )}

      <FeedbackWidget autoOpenSignal={feedbackNudgeSignal} />
      <ResultScrollGuide />

      {showTopBtn && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-28 lg:bottom-6 right-6 z-50 w-11 h-11 rounded-full bg-[#4A4A4A]/80 hover:bg-[#2D2420] text-white shadow-lg backdrop-blur-sm transition-all flex items-center justify-center"
          aria-label={t('result.backToTop')}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>
      )}
    </motion.div>
  );
}
