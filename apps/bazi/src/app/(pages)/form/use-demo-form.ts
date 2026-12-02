import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { DEMO_BIRTH } from '../../lib/demo/demo-reading';
import { withDemo } from '../../lib/demo/demo-url';
import { LOADING_CONTENT } from '../../lib/i18n/content';
import type { CalculateRequest } from '../../types/bazi';
import { useReading } from '../result/[id]/api/use-reading';

/** 訪客體驗的 Loading 每一步停多久；全部跑完約 6 秒就進結果頁 */
export const DEMO_STEP_MS = 1200;
const DEMO_LOADING_MS = DEMO_STEP_MS * LOADING_CONTENT.zh.steps.length;

/**
 * 訪客體驗（匿名帳號）的表單頁：
 * - 欄位帶入範例命盤的生辰，全部寫死不能改（範例命盤可能來自 DEMO_TEMPLATE_READING_ID，以命盤上的資料為準）
 * - 按「開始排盤」不呼叫 AI，只播 Loading，播完進範例命盤的結果頁（命盤已預先抓好，不會再等一次）
 * - 沒有匿名帳號（例如直接打開 /form?demo=1）就回首頁，從「開始測算」重新進來
 */
export function useDemoForm() {
  const router = useRouter();
  const { user, loading, readingId, readingLoading } = useAuth();
  const active = !!user?.isAnonymous;
  const { data: reading } = useReading(active && readingId ? readingId : '');
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (loading || readingLoading) return;
    const demoUrl = new URLSearchParams(window.location.search).get('demo') === '1';
    if (demoUrl && !user) router.replace(withDemo('/', true));
  }, [loading, readingLoading, user, router]);

  const birth = useMemo<CalculateRequest>(() => {
    const source = reading ?? DEMO_BIRTH;
    return {
      name: reading?.name || DEMO_BIRTH.name,
      gender: source.gender ?? DEMO_BIRTH.gender,
      birthYear: source.birthYear,
      birthMonth: source.birthMonth,
      birthDay: source.birthDay,
      birthHour: source.birthHour ?? undefined,
    };
  }, [reading]);

  const start = () => {
    if (running || !readingId) return;
    setRunning(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
    timer.current = setTimeout(() => router.push(withDemo(`/result/${readingId}`, true)), DEMO_LOADING_MS);
  };

  return { active, running, birth, start };
}
