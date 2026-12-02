import type { CoverTone } from '../../../lib/seo/learn-articles';

// 封面配色：依五行，淡色漸層底 + 深色大字
const TONES: Record<CoverTone, { from: string; to: string; ink: string }> = {
  wood: { from: '#E7F0DE', to: '#C7DCB4', ink: '#4F7A3A' },
  fire: { from: '#FCE6DA', to: '#F3BFA4', ink: '#A84A2A' },
  earth: { from: '#F9EBCB', to: '#EDD08E', ink: '#85651C' },
  metal: { from: '#F1EFEA', to: '#D8D3C8', ink: '#5A564E' },
  water: { from: '#E0EAF2', to: '#B9CFE0', ink: '#3B5F7E' },
};

const SIZES = {
  thumb: { box: 'aspect-square', char: 'text-[44px]', emoji: 'hidden', pad: 'p-0' },
  sm: { box: 'aspect-[16/9]', char: 'text-[76px]', emoji: 'text-lg', pad: 'p-3.5' },
  md: { box: 'aspect-[16/9]', char: 'text-[104px] md:text-[128px]', emoji: 'text-xl', pad: 'p-4 md:p-5' },
  lg: { box: 'aspect-[16/9] md:aspect-auto md:h-[280px]', char: 'text-[120px] md:text-[168px]', emoji: 'text-2xl md:text-3xl', pad: 'p-5 md:p-7' },
} as const;

/**
 * 文章封面：不用圖片檔，用文章主題的一個字當主視覺（例如「日」「神」「強」），配上五行的顏色。
 * 每篇風格一致、載入快，也不會用到有版權的圖。
 */
export function ArticleCover({
  char,
  tone,
  emoji,
  size = 'md',
  className = '',
}: {
  char: string;
  tone: CoverTone;
  emoji: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const color = TONES[tone];
  const s = SIZES[size];
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${s.box} ${className}`}
      style={{ background: `linear-gradient(135deg, ${color.from} 0%, ${color.to} 100%)` }}
    >
      {/* 背景的同心圓，像羅盤的紋路 */}
      <div
        className="absolute -right-[12%] -top-[30%] aspect-square w-[70%] rounded-full opacity-40"
        style={{ boxShadow: `0 0 0 1px ${color.ink}33, 0 0 0 28px ${color.from}55, 0 0 0 29px ${color.ink}22` }}
      />
      <span
        className={`absolute ${size === 'thumb' ? 'left-1/2 -translate-x-1/2' : 'right-[9%]'} top-1/2 -translate-y-1/2 font-serif leading-none ${s.char}`}
        style={{ color: color.ink, opacity: 0.9 }}
      >
        {char}
      </span>
      <span className={`absolute left-0 top-0 ${s.pad} ${s.emoji}`}>{emoji}</span>
    </div>
  );
}
