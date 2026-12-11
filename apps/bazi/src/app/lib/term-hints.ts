import type { Locale } from './i18n/locale';

// 結果頁專有名詞的小說明（hover / 點一下看），每一則都導到知識頁（/learn/[slug]）對應的段落。
// section 是文章裡第幾個段落（從 1 開始），對應 /learn/[slug] 頁面上的 #section-n 錨點；
// 中英文文章的段落順序一樣，所以共用同一個 section。改文章段落順序時記得一起改這裡。

export type TermKey =
  | 'dayMaster'
  | 'strength'
  | 'follow'
  | 'helpful'
  | 'harmful'
  | 'mainStar'
  | 'stem'
  | 'branch'
  | 'hiddenStem'
  | 'subStar';

export interface TermHintContent {
  title: string;
  body: string;
}

export interface TermHint {
  slug: string;
  section?: number;
  content: Record<Locale, TermHintContent>;
}

export const TERM_HINTS: Record<TermKey, TermHint> = {
  dayMaster: {
    slug: 'day-master',
    section: 2,
    content: {
      zh: {
        title: '日主',
        body: '日柱的天干，代表「你自己」。整張命盤的十神、身強弱和喜忌，都是從日主出發推算的。',
      },
      en: {
        title: 'Day Master',
        body: 'The heavenly stem of your day pillar — it stands for you. Every Ten God, the strength reading and the favourable elements are worked out from it.',
      },
    },
  },
  strength: {
    slug: 'strong-weak-day-master',
    section: 1,
    content: {
      zh: {
        title: '身強・身弱',
        body: '看命盤裡幫助日主的力量多不多。強弱沒有好壞，但決定了哪些五行對你有幫助、什麼做事方式比較適合你。',
      },
      en: {
        title: 'Strong / weak',
        body: 'Whether the chart has plenty of support for your Day Master. Neither is better — it decides which elements help you and which ways of working suit you.',
      },
    },
  },
  follow: {
    slug: 'strong-weak-day-master',
    section: 2,
    content: {
      zh: {
        title: '從格',
        body: '日主極強或極弱時，不再硬撐或硬補，而是順著命盤最強的那股力量走，喜忌會和一般身強、身弱相反。',
      },
      en: {
        title: 'Follow chart',
        body: 'When the Day Master is extremely strong or weak, it goes with the dominant force instead of resisting it, so the favourable elements flip compared with an ordinary chart.',
      },
    },
  },
  helpful: {
    slug: 'five-elements',
    section: 3,
    content: {
      zh: {
        title: '用神・喜神',
        body: '能讓你的命盤回到平衡的五行。生活中多接觸這些五行（顏色、方位、行業），運勢會比較順。',
      },
      en: {
        title: 'Favourable elements',
        body: 'The elements that bring your chart back into balance. Leaning into them — colours, directions, industries — tends to make things go more smoothly.',
      },
    },
  },
  harmful: {
    slug: 'five-elements',
    section: 3,
    content: {
      zh: {
        title: '忌神',
        body: '會讓命盤更失衡的五行。遇到忌神旺的年份或月份，容易覺得壓力大、阻礙多，適合保守一點。',
      },
      en: {
        title: 'Elements to avoid',
        body: 'Elements that push your chart further out of balance. In years or months when they are strong, things can feel heavier — a good time to play it safe.',
      },
    },
  },
  mainStar: {
    slug: 'ten-gods',
    section: 3,
    content: {
      zh: {
        title: '主星（十神）',
        body: '各柱天干和日主的關係，用十神表示，例如正財、七殺、食神。代表你和金錢、工作、人際等面向的互動方式。',
      },
      en: {
        title: 'Main star (Ten Gods)',
        body: "How each pillar's stem relates to your Day Master, named as a Ten God such as Direct Wealth or Eating God. It shows how you deal with money, work and people.",
      },
    },
  },
  stem: {
    slug: 'five-elements',
    section: 2,
    content: {
      zh: {
        title: '天干',
        body: '甲乙丙丁戊己庚辛壬癸十個字，各自帶一種五行，是命盤上「表面看得到」的能量。',
      },
      en: {
        title: 'Heavenly stems',
        body: 'The ten characters from Jia to Gui. Each carries one element — the energy that shows on the surface of your chart.',
      },
    },
  },
  branch: {
    slug: 'five-elements',
    section: 2,
    content: {
      zh: {
        title: '地支',
        body: '子丑寅卯等十二個字，也就是十二生肖。地支裡面還藏著天干，是比較深層、需要時間發揮的能量。',
      },
      en: {
        title: 'Earthly branches',
        body: 'The twelve characters from Zi to Hai — the twelve zodiac animals. They hold hidden stems inside: deeper energy that takes time to show.',
      },
    },
  },
  hiddenStem: {
    slug: 'five-elements',
    section: 4,
    content: {
      zh: {
        title: '藏干',
        body: '藏在地支裡的天干。表面上缺的五行，可能就藏在這裡，所以不能只數天干地支就說「五行缺什麼」。',
      },
      en: {
        title: 'Hidden stems',
        body: "Stems tucked inside each branch. An element that looks missing may be hiding here, so counting stems and branches alone can mislead.",
      },
    },
  },
  subStar: {
    slug: 'ten-gods',
    section: 4,
    content: {
      zh: {
        title: '副星',
        body: '藏干和日主的關係（十神）。主星是外顯的個性，副星則是內在、潛藏的特質。',
      },
      en: {
        title: 'Sub stars',
        body: 'The Ten Gods of the hidden stems. Main stars show your outward traits; sub stars show the inner, quieter side.',
      },
    },
  },
};

/** 知識頁連結（帶段落錨點） */
export function termHintHref(hint: TermHint): string {
  return `/learn/${hint.slug}${hint.section ? `#section-${hint.section}` : ''}`;
}

/** 身強弱徽章：從強、從弱導到從格說明，身強、身弱導到一般強弱說明 */
export function strengthTermKey(strength: string): TermKey {
  return strength.includes('從') ? 'follow' : 'strength';
}
