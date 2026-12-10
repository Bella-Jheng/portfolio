import { describe, it, expect } from 'vitest';
import { describeLuckContext, getBranchRelations } from './luck-context';
import type { BaziPillars } from '../types/bazi';

const pillar = (text: string) => ({ stem: text[0], branch: text[1], element: '' });
// 1996/03/08 23:08：丙子 辛卯 乙巳 丙子
const chart: BaziPillars = { year: pillar('丙子'), month: pillar('辛卯'), day: pillar('乙巳'), hour: pillar('丙子') };

describe('getBranchRelations', () => {
  it('子午沖', () => expect(getBranchRelations('午', '子')).toEqual(['沖']));
  it('寅巳既刑又害', () => expect(getBranchRelations('寅', '巳')).toEqual(['刑', '害']));
  it('巳申刑、破、合', () => expect(getBranchRelations('巳', '申')).toEqual(['刑', '破', '六合（合絆）']));
  it('午午同字自刑', () => expect(getBranchRelations('午', '午')).toEqual(['同字（自刑）']));
  it('無關係回傳空陣列', () => expect(getBranchRelations('子', '寅')).toEqual([]));
});

describe('describeLuckContext', () => {
  it('2026 丙午：點出流年沖年柱、時柱的子，判定犯太歲', () => {
    const text = describeLuckContext({
      pillars: chart,
      currentYear: 2026,
      cycle: { stem: '丁', branch: '亥', startYear: 2024 },
      annual: { stem: '丙', branch: '午' },
    });
    expect(text).toContain('大運丁亥：目前在前五年（第 3 年），以天干丁為主');
    expect(text).toContain('大運十神：天干丁＝食神、地支亥＝正印');
    expect(text).toContain('大運地支與命盤：日支（夫妻宮）巳：沖');
    expect(text).toContain('流年十神：天干丙＝傷官、地支午＝食神');
    expect(text).toContain('年柱（父母、長輩）子：沖');
    expect(text).toContain('時柱（子女、晚輩）子：沖');
    expect(text).toContain('犯太歲：是');
  });

  it('大運第 6 年起改看地支', () => {
    const text = describeLuckContext({
      pillars: chart,
      currentYear: 2029,
      cycle: { stem: '丁', branch: '亥', startYear: 2024 },
      annual: { stem: '己', branch: '酉' },
    });
    expect(text).toContain('後五年（第 6 年），以地支亥為主');
  });

  it('尚未起運只看流年；沒有刑沖害破就不犯太歲', () => {
    const text = describeLuckContext({
      pillars: { year: pillar('甲寅'), month: pillar('丙寅'), day: pillar('甲寅') },
      currentYear: 2030,
      cycle: null,
      annual: { stem: '庚', branch: '戌' },
    });
    expect(text).toContain('尚未起大運：只看流年');
    expect(text).toContain('犯太歲：否');
  });
});
