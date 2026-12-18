'use client';

import { useEffect, useState } from 'react';
import { COUNTDOWN_SECONDS } from './moved';

/**
 * 「前往新家」按鈕上的倒數：底色由左往右變深當進度條，歸零就跳到新網址。
 * 依無障礙規範（WCAG 2.2.1），自動跳轉一定要能暫停，所以下面有「先留在這頁」。
 */
export function MovedCountdown({ target }: { target: string }) {
  const [left, setLeft] = useState(COUNTDOWN_SECONDS);
  const [paused, setPaused] = useState(false);
  // 帶上原本網址的查詢字串（例如 ?demo=1），新網站才會打開同一個畫面
  const [href, setHref] = useState(target);

  useEffect(() => {
    setHref(target + window.location.search + window.location.hash);
  }, [target]);

  useEffect(() => {
    if (paused || left <= 0) return;
    const timer = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left, paused]);

  useEffect(() => {
    // replace：按上一頁不會又回到這個公告、再被帶走一次
    if (left <= 0) window.location.replace(href);
  }, [left, href]);

  const done = left <= 0;
  const progress = ((COUNTDOWN_SECONDS - left) / COUNTDOWN_SECONDS) * 100;

  return (
    <div className="flex flex-col items-stretch gap-1.5 md:items-start">
      <a
        href={href}
        className="relative inline-flex min-h-14 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-[#C4544A] pl-7 pr-5 text-[17px] font-bold text-white no-underline shadow-[0_6px_18px_rgba(196,84,74,0.28)]"
      >
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 bg-[#A3372E] transition-[width] duration-1000 ease-linear motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
        <span className="relative flex items-center gap-2.5">
          {done ? '正在前往新家…' : '前往新家'}
          <span aria-hidden>→</span>
          {!done && !paused && (
            <span role="timer" aria-label={`${left} 秒後自動前往`} className="flex h-[30px] min-w-[30px] items-center justify-center rounded-full bg-white/20 px-1.5 text-sm">
              {left}
            </span>
          )}
        </span>
      </a>
      {!done && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="min-h-11 self-center px-1 text-[13px] text-[#6B5D57] md:self-start"
        >
          {paused ? '已暫停自動前往。' : `${left} 秒後會自動前往新家，`}
          <span className="font-bold text-[#A3372E] underline">{paused ? '繼續倒數' : '先留在這頁'}</span>
        </button>
      )}
    </div>
  );
}
