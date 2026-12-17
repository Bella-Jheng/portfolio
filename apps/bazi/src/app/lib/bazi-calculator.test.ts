import { describe, it, expect } from 'vitest';
import {
  calculateBaziPillars,
  getDayMasterElement,
  findStrongElementYears,
  recalibrateDayMasterStrength,
  defaultDayMasterStrength,
  calculateDayMasterScore,
  getMonthPillar,
} from './bazi-calculator';
import type { BaziPillars } from '../types/bazi';

describe('calculateBaziPillars', () => {
  it('1996/03/08 23:08 → 丙子 / 辛卯 / 乙巳 / 丙子', () => {
    const pillars = calculateBaziPillars(1996, 3, 8, 23);

    expect(`${pillars.year.stem}${pillars.year.branch}`).toBe('丙子');
    expect(`${pillars.month.stem}${pillars.month.branch}`).toBe('辛卯');
    expect(`${pillars.day.stem}${pillars.day.branch}`).toBe('乙巳');
    expect(`${pillars.hour?.stem}${pillars.hour?.branch}`).toBe('丙子');
  });
});

function makePillars(dayStem: string): BaziPillars {
  return {
    year: { stem: '甲', branch: '子', element: '木/水' },
    month: { stem: '甲', branch: '子', element: '木/水' },
    day: { stem: dayStem, branch: '子', element: '木/水' },
  };
}

describe('getDayMasterElement', () => {
  it('reads the day stem element (乙 → 木)', () => {
    expect(getDayMasterElement(makePillars('乙'))).toBe('木');
  });
});

describe('findStrongElementYears', () => {
  it('ranks stem+branch double matches above branch-only matches, most recent first, capped at 5', () => {
    const years = findStrongElementYears(makePillars('甲'), 1996, 2036);
    expect(years.map((y) => y.year)).toEqual([2035, 2034, 2023, 2022, 2011]);
    expect(years.find((y) => y.year === 2035)?.isDoubleMatch).toBe(true);
    expect(years.find((y) => y.year === 2034)?.isDoubleMatch).toBe(true);
    expect(years.find((y) => y.year === 2023)?.isDoubleMatch).toBe(false);
  });

  it('returns an empty list when no year in range has a branch matching the day master element', () => {
    const years = findStrongElementYears(makePillars('甲'), 1997, 1997);
    expect(years).toEqual([]);
  });
});

describe('recalibrateDayMasterStrength', () => {
  it('keeps the original verdict when there are no answers', () => {
    expect(recalibrateDayMasterStrength('身弱', [])).toBe('身弱');
  });

  it('keeps the original verdict on a tie', () => {
    expect(recalibrateDayMasterStrength('身強', [
      { year: 2020, feeling: 'good' },
      { year: 2021, feeling: 'bad' },
    ])).toBe('身強');
  });

  it('nudges toward 從強 when most years felt bad (element is a burden)', () => {
    expect(recalibrateDayMasterStrength('身弱', [
      { year: 2020, feeling: 'bad' },
      { year: 2021, feeling: 'bad' },
      { year: 2022, feeling: 'good' },
    ])).toBe('身強');
  });

  it('nudges toward 從弱 when most years felt good (element is helpful)', () => {
    expect(recalibrateDayMasterStrength('身強', [
      { year: 2020, feeling: 'good' },
      { year: 2021, feeling: 'good' },
    ])).toBe('身弱');
  });

  it('clamps at the 從強 boundary instead of overshooting', () => {
    expect(recalibrateDayMasterStrength('從強', [{ year: 2020, feeling: 'bad' }])).toBe('從強');
  });

  it('clamps at the 從弱 boundary instead of overshooting', () => {
    expect(recalibrateDayMasterStrength('從弱', [{ year: 2020, feeling: 'good' }])).toBe('從弱');
  });
});

describe('defaultDayMasterStrength', () => {
  it('falls back from 從強 to 身強 when the user gave no calibration answers', () => {
    expect(defaultDayMasterStrength('從強')).toBe('身強');
  });

  it('falls back from 從弱 to 身弱 when the user gave no calibration answers', () => {
    expect(defaultDayMasterStrength('從弱')).toBe('身弱');
  });

  it('leaves 身強/身弱 unchanged since they are already the moderate verdicts', () => {
    expect(defaultDayMasterStrength('身強')).toBe('身強');
    expect(defaultDayMasterStrength('身弱')).toBe('身弱');
  });
});

describe('calculateBaziPillars 子時換日', () => {
  it('23:00 後算隔天的日柱（晚子時）', () => {
    const late = calculateBaziPillars(1996, 3, 8, 23);
    expect(`${late.day.stem}${late.day.branch}`).toBe('乙巳');
  });

  it('00:00–01:00（早子時）本來就是當天日期，不再多加一天', () => {
    const early = calculateBaziPillars(1996, 3, 9, 0);
    expect(`${early.day.stem}${early.day.branch}`).toBe('乙巳');
    expect(`${early.hour?.stem}${early.hour?.branch}`).toBe('丙子');
  });

  it('22 點還是當天', () => {
    const beforeZi = calculateBaziPillars(1996, 3, 8, 22);
    expect(`${beforeZi.day.stem}${beforeZi.day.branch}`).toBe('甲辰');
  });
});

function chart(year: string, month: string, day: string, hour?: string): BaziPillars {
  const pillar = (text: string) => ({ stem: text[0], branch: text[1], element: '' });
  return {
    year: pillar(year),
    month: pillar(month),
    day: pillar(day),
    ...(hour ? { hour: pillar(hour) } : {}),
  };
}

// 範例取自徐玉蘭課程 1-3「定格局」
describe('calculateDayMasterScore（課程範例）', () => {
  it('辛金 甲申 己巳 辛卯 壬辰 → 35 身弱（壬辰對金日主不加分，所以辰仍算土）', () => {
    expect(calculateDayMasterScore(chart('甲申', '己巳', '辛卯', '壬辰'))).toEqual({ score: 35, strength: '身弱' });
  });

  it('乙木 丙子 乙未 乙卯 辛巳 → 乙未透干成木庫，80 身強（剛好 80 不算從強）', () => {
    expect(calculateDayMasterScore(chart('丙子', '乙未', '乙卯', '辛巳'))).toEqual({ score: 80, strength: '身強' });
  });

  it('己土 甲戌 癸酉 己未 丙寅 → 時柱丙寅貪生忘剋，55 身強', () => {
    expect(calculateDayMasterScore(chart('甲戌', '癸酉', '己未', '丙寅'))).toEqual({ score: 55, strength: '身強' });
  });

  it('丁火 乙巳 乙酉 丁未 癸卯 → 卯未半合木，60 身強', () => {
    expect(calculateDayMasterScore(chart('乙巳', '乙酉', '丁未', '癸卯'))).toEqual({ score: 60, strength: '身強' });
  });

  it('丁火 己卯 丙寅 丁巳 甲辰 → 寅卯辰會木，從強', () => {
    expect(calculateDayMasterScore(chart('己卯', '丙寅', '丁巳', '甲辰')).strength).toBe('從強');
  });

  it('辛金 壬子 壬子 辛卯 辛卯 → 只有時干 5，從弱', () => {
    expect(calculateDayMasterScore(chart('壬子', '壬子', '辛卯', '辛卯'))).toEqual({ score: 5, strength: '從弱' });
  });
});

describe('calculateDayMasterScore（計分細節）', () => {
  it('剛好 45 算身強', () => {
    // 甲木：年支子 20、日支寅 20、年干壬 5 = 45
    expect(calculateDayMasterScore(chart('壬子', '辛酉', '甲寅', '辛酉'))).toEqual({ score: 45, strength: '身強' });
  });

  it('剛好 20 算身弱，不是從弱', () => {
    // 甲木：只有日支寅 20
    expect(calculateDayMasterScore(chart('庚申', '辛酉', '甲寅', '辛酉'))).toEqual({ score: 20, strength: '身弱' });
  });

  it('年柱不能貪生忘剋', () => {
    // 己土：年柱丙寅（寅剋己、丙生己）隔著月柱，不加分
    expect(calculateDayMasterScore(chart('丙寅', '壬子', '己亥', '壬子')).score).toBe(5);
  });

  it('被六合合住的地支不能貪生忘剋', () => {
    // 庚金：時柱戊午（午剋庚、戊生庚）；日支是未時午未相合，午被合住就不加分
    const free = calculateDayMasterScore(chart('壬子', '壬子', '庚子', '戊午'));
    const locked = calculateDayMasterScore(chart('壬子', '壬子', '庚未', '戊午'));
    expect(free.score).toBe(15); // 戊 5 + 午 10（沒被合住，貪生忘剋）
    expect(locked.score).toBe(5 + 20); // 戊 5 + 日支未土 20，午被未合住不加分
  });

  it('沒有時辰時以前六字 85 為滿分換算', () => {
    // 甲木：年支子 20、日支寅 20、年干壬 5 = 45 / 85 → 52.9
    expect(calculateDayMasterScore(chart('壬子', '辛酉', '甲寅')).score).toBe(52.9);
  });
});

// 五虎遁：丙辛年寅月起庚 → 丙午年（2026）子月庚子、丑月辛丑
describe('getMonthPillar 子月、丑月', () => {
  const pillar = (y: number, m: number, d: number) => {
    const p = getMonthPillar(y, m, d);
    return `${p.stem}${p.branch}`;
  };
  it('大雪後的十二月是庚子', () => expect(pillar(2026, 12, 17)).toBe('庚子'));
  it('小寒前的一月仍是庚子', () => expect(pillar(2027, 1, 3)).toBe('庚子'));
  it('小寒後的一月是辛丑', () => expect(pillar(2027, 1, 10)).toBe('辛丑'));
  it('立春前的二月仍是辛丑', () => expect(pillar(2027, 2, 1)).toBe('辛丑'));
  it('立春後換成丁未年的壬寅', () => expect(pillar(2027, 2, 10)).toBe('壬寅'));
  it('其他月份不受影響：丙午年卯月辛卯、亥月己亥', () => {
    expect(pillar(2026, 3, 17)).toBe('辛卯');
    expect(pillar(2026, 11, 17)).toBe('己亥');
  });
  it('出生在十二月的命盤月柱也跟著修正：1995/12/20 乙亥年戊子月', () => {
    const p = calculateBaziPillars(1995, 12, 20, 12);
    expect(`${p.month.stem}${p.month.branch}`).toBe('戊子');
  });
});
