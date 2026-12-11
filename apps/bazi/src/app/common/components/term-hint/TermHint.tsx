'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { DemoLink } from '../demo/DemoLink';
import { useLocale } from '../../../lib/i18n/locale-context';
import { TERM_HINTS, termHintHref, type TermKey } from '../../../lib/term-hints';

interface TermHintProps {
  term: TermKey;
  children: ReactNode;
  /** 文字型用虛線底線；徽章型（本身已有外框）用右上角的小問號 */
  variant?: 'underline' | 'badge';
  /** 連結顏色，跟著命盤主題色 */
  accent?: string;
  className?: string;
}

const POPOVER_WIDTH = 264;
const GAP = 8;
const EDGE = 12;
const CLOSE_DELAY = 150;

/** 說明框開關時往外冒泡的事件，detail 是 true / false */
export const TERM_HINT_TOGGLE_EVENT = 'termhint:toggle';

/**
 * 專有名詞小說明：桌機滑過去就跳出來，手機點一下打開、點外面關掉。
 * 說明框用 portal 掛在 body 上，避免被輪播卡片的 overflow-hidden 裁掉；
 * 框裡的連結導到知識頁對應段落。
 */
export function TermHint({ term, children, variant = 'underline', accent = '#B5862A', className = '' }: TermHintProps) {
  const { locale, t } = useLocale();
  const hint = TERM_HINTS[term];
  const content = hint.content[locale];
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPointerType = useRef<string>('');
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; placement: 'top' | 'bottom' } | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const height = popoverRef.current?.offsetHeight ?? 160;
    const width = Math.min(POPOVER_WIDTH, window.innerWidth - EDGE * 2);
    const left = Math.min(
      Math.max(rect.left + rect.width / 2 - width / 2, EDGE),
      window.innerWidth - width - EDGE,
    );
    // 上方放得下就放上面（不擋住命盤），否則放下面
    const placement = rect.top - height - GAP >= EDGE ? 'top' : 'bottom';
    const top = placement === 'top' ? rect.top - height - GAP : rect.bottom + GAP;
    setPosition({ top, left, placement });
  }, []);

  useLayoutEffect(() => {
    if (open) updatePosition();
    else setPosition(null);
  }, [open, updatePosition]);

  // 通知外層（例如會自動輪播的卡片）說明框開關了，開著的時候可以先暫停輪播
  useEffect(() => {
    triggerRef.current?.dispatchEvent(new CustomEvent(TERM_HINT_TOGGLE_EVENT, { bubbles: true, detail: open }));
  }, [open]);

  // 開著的時候持續盯著名詞的位置：小幅移動就跟著挪；被輪播滑走（橫向大幅移動）就關掉，不留一個孤兒說明框
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    if (!trigger) return;
    const start = trigger.getBoundingClientRect();
    let last = start;
    let frame = 0;
    const tick = () => {
      const rect = trigger.getBoundingClientRect();
      if (Math.abs(rect.left - start.left) > 24) {
        setOpen(false);
        return;
      }
      if (rect.left !== last.left || rect.top !== last.top) {
        last = rect;
        updatePosition();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [open, updatePosition]);

  // 關閉時通知一次就好；卸載時也要通知，避免外層一直停在暫停狀態
  useEffect(() => () => {
    triggerRef.current?.dispatchEvent(new CustomEvent(TERM_HINT_TOGGLE_EVENT, { bubbles: true, detail: false }));
  }, []);

  // 打開時：點外面、按 Esc、捲動或改變視窗大小就關掉
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, { passive: true, capture: true });
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, { capture: true });
      window.removeEventListener('resize', close);
    };
  }, [open]);

  useEffect(() => cancelClose, []);

  const triggerClass =
    variant === 'underline'
      ? 'underline decoration-dotted decoration-[#B0A898] underline-offset-[3px] hover:decoration-current'
      : 'relative';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        aria-label={t('hint.open', { term: content.title })}
        className={`cursor-help bg-transparent p-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#E9B93A]/60 rounded ${triggerClass} ${className}`}
        // 不讓按下去的動作觸發輪播拖曳
        onPointerDown={(event) => {
          event.stopPropagation();
          lastPointerType.current = event.pointerType;
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'mouse') return;
          cancelClose();
          setOpen(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') scheduleClose();
        }}
        // 只有鍵盤 Tab 進來才用焦點打開；滑鼠、手指交給 hover / click，避免「焦點打開、點擊又關掉」
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) setOpen(true);
        }}
        onClick={(event) => {
          event.stopPropagation();
          cancelClose();
          // 滑鼠已經 hover 打開了，點下去就固定開著；手指點一下切換開關
          if (lastPointerType.current === 'mouse') setOpen(true);
          else setOpen((prev) => !prev);
          lastPointerType.current = '';
        }}
      >
        {children}
        {variant === 'badge' && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-[#EAE5DF] bg-white text-[9px] font-black leading-none text-[#A09587] shadow-sm"
          >
            ?
          </span>
        )}
      </button>

      {open && typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            role="dialog"
            aria-label={content.title}
            className="fixed z-[9000] rounded-2xl border border-[#EAE5DF] bg-white p-4 text-left shadow-xl"
            style={{
              top: position?.top ?? -9999,
              left: position?.left ?? -9999,
              width: `min(${POPOVER_WIDTH}px, calc(100vw - ${EDGE * 2}px))`,
              visibility: position ? 'visible' : 'hidden',
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') cancelClose();
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') scheduleClose();
            }}
          >
            <p className="text-sm font-black tracking-wider text-[#4A4A4A]">{content.title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6B6159]">{content.body}</p>
            <DemoLink
              href={termHintHref(hint)}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold hover:underline"
              style={{ color: accent }}
              onClick={() => setOpen(false)}
            >
              {t('hint.readMore')}
              <span aria-hidden>→</span>
            </DemoLink>
          </div>,
          document.body,
        )}
    </>
  );
}
