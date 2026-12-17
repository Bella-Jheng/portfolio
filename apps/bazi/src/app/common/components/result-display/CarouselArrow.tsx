'use client';

interface CarouselArrowProps {
  direction: 'prev' | 'next';
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md';
}

/** 輪播左右箭頭（桌機、手機共用） */
export function CarouselArrow({ direction, label, onClick, disabled, className = '', size = 'md' }: CarouselArrowProps) {
  const box = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const icon = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`${box} rounded-full border border-[#EAE5DF] bg-white flex items-center justify-center text-[#4A4A4A] hover:bg-[#FAF7F4] active:scale-95 transition-all shadow-sm disabled:opacity-30 disabled:pointer-events-none ${className}`}
    >
      <svg className={icon} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d={direction === 'prev' ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'} />
      </svg>
    </button>
  );
}
