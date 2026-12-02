import type { Locale } from '../../../lib/i18n/locale';

// 五行相生相剋圖：五個元素排成五邊形（木在最上面，順時針 火、土、金、水），
// 外圈箭頭是相生（順時針一圈），中間的星形紅色虛線是相剋（隔一個剋一個）
const ELEMENTS = [
  { zh: '木', en: 'Wood', fill: '#6E9E57', text: '#FFFFFF', stroke: '#5A8646' },
  { zh: '火', en: 'Fire', fill: '#D9644A', text: '#FFFFFF', stroke: '#BF5038' },
  { zh: '土', en: 'Earth', fill: '#E6BE52', text: '#3D2E12', stroke: '#C9A23A' },
  { zh: '金', en: 'Metal', fill: '#F4F1EA', text: '#3D3A35', stroke: '#BDB5A6' },
  { zh: '水', en: 'Water', fill: '#2F3E4E', text: '#FFFFFF', stroke: '#22303D' },
];

const CX = 200;
const CY = 190;
const R = 132; // 元素圓心離中心的距離
const NODE = 40; // 元素圓的半徑
const GEN = '#8A7F76';
const CTRL = '#C9573F';

const rad = (deg: number) => (deg * Math.PI) / 180;
const angleOf = (i: number) => -90 + i * 72;
const point = (deg: number, r = R) => ({ x: CX + r * Math.cos(rad(deg)), y: CY + r * Math.sin(rad(deg)) });
const f = (n: number) => n.toFixed(1);

const LABELS: Record<Locale, { title: string; gen: string; ctrl: string; genDesc: string; ctrlDesc: string }> = {
  zh: {
    title: '五行相生相剋圖',
    gen: '相生',
    ctrl: '相剋',
    genDesc: '木生火、火生土、土生金、金生水、水生木',
    ctrlDesc: '木剋土、土剋水、水剋火、火剋金、金剋木',
  },
  en: {
    title: 'Five Elements: generating and controlling cycles',
    gen: 'Generates',
    ctrl: 'Controls',
    genDesc: 'Wood → Fire → Earth → Metal → Water → Wood',
    ctrlDesc: 'Wood → Earth → Water → Fire → Metal → Wood',
  },
};

export function FiveElementsDiagram({ locale }: { locale: Locale }) {
  const label = LABELS[locale];
  // 外圈相生：沿著大圓的弧線，從一個元素走到下一個，兩端各留出元素圓的空間
  const gap = 23; // 度
  const genArcs = ELEMENTS.map((_, i) => {
    const from = point(angleOf(i) + gap);
    const to = point(angleOf(i + 1) - gap);
    return `M ${f(from.x)} ${f(from.y)} A ${R} ${R} 0 0 1 ${f(to.x)} ${f(to.y)}`;
  });
  // 中間相剋：i 剋 i+2（木剋土、火剋金、土剋水、金剋木、水剋火），直線兩端縮到圓的外面
  const ctrlLines = ELEMENTS.map((_, i) => {
    const a = point(angleOf(i));
    const b = point(angleOf(i + 2));
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const startPad = NODE + 6;
    const endPad = NODE + 10;
    return {
      x1: a.x + ux * startPad,
      y1: a.y + uy * startPad,
      x2: b.x - ux * endPad,
      y2: b.y - uy * endPad,
    };
  });

  return (
    <figure className="mt-6 rounded-2xl border border-[#EFE6D2] bg-white/90 px-3 pb-5 pt-4 md:px-6">
      <svg viewBox="0 0 400 380" role="img" aria-labelledby="five-elements-title five-elements-desc" className="mx-auto block w-full max-w-[420px]">
        <title id="five-elements-title">{label.title}</title>
        <desc id="five-elements-desc">{`${label.gen}：${label.genDesc}。${label.ctrl}：${label.ctrlDesc}。`}</desc>
        <defs>
          <marker id="fe-gen-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={GEN} />
          </marker>
          <marker id="fe-ctrl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={CTRL} />
          </marker>
        </defs>

        {ctrlLines.map((line, i) => (
          <line
            key={`ctrl-${i}`}
            x1={f(line.x1)}
            y1={f(line.y1)}
            x2={f(line.x2)}
            y2={f(line.y2)}
            stroke={CTRL}
            strokeWidth="2"
            strokeDasharray="6 5"
            markerEnd="url(#fe-ctrl-arrow)"
            opacity="0.85"
          />
        ))}

        {genArcs.map((d, i) => (
          <path key={`gen-${i}`} d={d} fill="none" stroke={GEN} strokeWidth="2.5" markerEnd="url(#fe-gen-arrow)" />
        ))}

        {ELEMENTS.map((element, i) => {
          const c = point(angleOf(i));
          return (
            <g key={element.zh}>
              <circle cx={f(c.x)} cy={f(c.y)} r={NODE} fill={element.fill} stroke={element.stroke} strokeWidth="2" />
              <text
                x={f(c.x)}
                y={f(locale === 'en' ? c.y + 2 : c.y + 11)}
                textAnchor="middle"
                fontSize={locale === 'en' ? 28 : 32}
                fontWeight="700"
                fill={element.text}
                fontFamily="'Noto Serif TC', 'Songti TC', serif"
              >
                {element.zh}
              </text>
              {locale === 'en' && (
                <text x={f(c.x)} y={f(c.y + 22)} textAnchor="middle" fontSize="11" fill={element.text} fontFamily="Inter, sans-serif">
                  {element.en}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* 圖例 */}
      <figcaption className="mx-auto mt-3 grid max-w-[420px] gap-2 text-sm text-[#5A4E46]">
        <p className="flex items-start gap-3">
          <svg aria-hidden width="36" height="14" viewBox="0 0 36 14" className="mt-1 shrink-0">
            <line x1="1" y1="7" x2="28" y2="7" stroke={GEN} strokeWidth="2.5" />
            <path d="M 26 2 L 35 7 L 26 12 z" fill={GEN} />
          </svg>
          <span><span className="font-medium text-[#2D2420]">{label.gen}</span>：{label.genDesc}</span>
        </p>
        <p className="flex items-start gap-3">
          <svg aria-hidden width="36" height="14" viewBox="0 0 36 14" className="mt-1 shrink-0">
            <line x1="1" y1="7" x2="28" y2="7" stroke={CTRL} strokeWidth="2" strokeDasharray="6 5" />
            <path d="M 26 2 L 35 7 L 26 12 z" fill={CTRL} />
          </svg>
          <span><span className="font-medium text-[#2D2420]">{label.ctrl}</span>：{label.ctrlDesc}</span>
        </p>
      </figcaption>
    </figure>
  );
}
