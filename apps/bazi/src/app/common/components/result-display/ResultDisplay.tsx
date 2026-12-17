'use client';

import { useState, useEffect, useLayoutEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Reading } from '../../../types/bazi';
import { useAuth } from '../../../lib/auth-context';
import { STEM_ELEMENT, ELEMENT_THEME, DEFAULT_THEME } from './theme';
import { MobileCardCarousel } from './MobileCardCarousel';
import { DesktopCardCarousel } from './DesktopCardCarousel';
import { ResultScrollGuide, RESULT_SECTION_IDS } from './ResultScrollGuide';
import { TabSection } from './TabSection';
import { QASection } from './QASection';
import { AdminQASection } from './AdminQASection';
import { FeedbackWidget } from '../feedback/FeedbackWidget';
import { useLocale } from '../../../lib/i18n/locale-context';
import type { TranslatableFortuneKey } from '../../../types/bazi';
import { useLocalizedReading } from './use-localized-reading';
import { TranslationNotice } from './TranslationNotice';

interface ResultDisplayProps {
  reading: Reading;
  onUpdate: (updated: Reading) => void;
}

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

function deriveTheme(reading: Reading) {
  const dayElement = STEM_ELEMENT[reading.pillars?.day?.stem ?? ''] ?? '';
  return ELEMENT_THEME[dayElement] ?? DEFAULT_THEME;
}

export function ResultDisplay({ reading: sourceReading, onUpdate: onSourceUpdate }: ResultDisplayProps) {
  const { isAdmin, getToken } = useAuth();
  const [recalculating, setRecalculating] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  // 從推播點進來（?tab=monthly）直接打開本月運勢
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'monthly') setActiveTabIdx(1);
  }, []);
  const [feedbackNudgeSignal, setFeedbackNudgeSignal] = useState(0);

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
    const onScroll = () => setShowTopBtn(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      {/* Mobile: 天生卡 + 手動切換的小輪播 */}
      <MobileCardCarousel reading={reading} theme={theme} />

      {/* Desktop: Swiper 輪播 */}
      <DesktopCardCarousel reading={reading} theme={theme} />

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
