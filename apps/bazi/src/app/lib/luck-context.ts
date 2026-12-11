import { BRANCHES, getBranchHiddenStems, getTenGod } from './bazi-calculator';
import type { BaziPillars, Pillar } from '../types/bazi';

// 大運、流年交給程式先算好再給 AI，避免 AI 自己推錯（徐玉蘭課程 12–17 講）：
// - 大運前五年看天干、後五年看地支（地支力量較大）
// - 大運、流年對日主各是什麼十神
// - 流年／大運地支跟命盤哪一柱有刑沖害破合，有沒有犯太歲

const PILLAR_NAMES: Record<'year' | 'month' | 'day' | 'hour', string> = {
  year: '年柱（父母、長輩）',
  month: '月柱（父母、兄弟、工作環境）',
  day: '日支（夫妻宮）',
  hour: '時柱（子女、晚輩）',
};

const pairIn = (pairs: string[][], a: string, b: string) =>
  pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

const XING_PAIRS = [['寅', '巳'], ['巳', '申'], ['寅', '申'], ['丑', '戌'], ['戌', '未'], ['丑', '未'], ['子', '卯']];
const SELF_XING = ['辰', '午', '酉', '亥'];
const HAI_PAIRS = [['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌']];
const PO_PAIRS = [['寅', '亥'], ['巳', '申'], ['子', '酉'], ['午', '卯'], ['戌', '未'], ['丑', '辰']];
const HE_PAIRS = [['子', '丑'], ['寅', '亥'], ['卯', '戌'], ['辰', '酉'], ['巳', '申'], ['午', '未']];

/** 兩個地支之間的關係：沖、刑、害、破、六合、同字（值） */
export function getBranchRelations(incoming: string, natal: string): string[] {
  const relations: string[] = [];
  if (incoming === natal) relations.push(SELF_XING.includes(natal) ? '同字（自刑）' : '同字');
  const diff = Math.abs(BRANCHES.indexOf(incoming) - BRANCHES.indexOf(natal));
  if (diff === 6) relations.push('沖');
  if (pairIn(XING_PAIRS, incoming, natal)) relations.push('刑');
  if (pairIn(HAI_PAIRS, incoming, natal)) relations.push('害');
  if (pairIn(PO_PAIRS, incoming, natal)) relations.push('破');
  if (pairIn(HE_PAIRS, incoming, natal)) relations.push('六合（合絆）');
  return relations;
}

const TAISUI_RELATIONS = ['同字', '同字（自刑）', '沖', '刑', '害', '破'];

function natalEntries(pillars: BaziPillars): Array<[keyof typeof PILLAR_NAMES, Pillar]> {
  return [
    ['year', pillars.year],
    ['month', pillars.month],
    ['day', pillars.day],
    ...(pillars.hour ? [['hour', pillars.hour] as ['hour', Pillar]] : []),
  ];
}

function describeHits(incoming: string, pillars: BaziPillars): string[] {
  return natalEntries(pillars)
    .map(([key, pillar]) => {
      const relations = getBranchRelations(incoming, pillar.branch);
      return relations.length ? `${PILLAR_NAMES[key]}${pillar.branch}：${relations.join('、')}` : '';
    })
    .filter(Boolean);
}

function tenGodsOf(stem: string, branch: string, dayStem: string): string {
  const branchGod = getBranchHiddenStems(branch, dayStem)[0]?.tenGod ?? '';
  return `天干${stem}＝${getTenGod(dayStem, stem)}、地支${branch}＝${branchGod}`;
}

export interface LuckContextInput {
  pillars: BaziPillars;
  currentYear: number;
  /** 目前大運；尚未起運時為 null */
  cycle: { stem: string; branch: string; startYear: number } | null;
  annual: { stem: string; branch: string };
}

/** 給 AI 的大運流年預算結果（內部參考，輸出時仍要轉成白話） */
export function describeLuckContext({ pillars, currentYear, cycle, annual }: LuckContextInput): string {
  const dayStem = pillars.day.stem;
  const lines: string[] = [];

  if (cycle) {
    const yearInCycle = currentYear - cycle.startYear + 1;
    const phase = yearInCycle <= 5
      ? `前五年（第 ${yearInCycle} 年），以天干${cycle.stem}為主，地支${cycle.branch}仍有影響`
      : `後五年（第 ${yearInCycle} 年），以地支${cycle.branch}為主，力量比天干大`;
    lines.push(`大運${cycle.stem}${cycle.branch}：目前在${phase}`);
    lines.push(`大運十神：${tenGodsOf(cycle.stem, cycle.branch, dayStem)}`);
    const cycleHits = describeHits(cycle.branch, pillars);
    lines.push(`大運地支與命盤：${cycleHits.length ? cycleHits.join('；') : '無刑沖害破合'}`);
  } else {
    lines.push('尚未起大運：只看流年');
  }

  lines.push(`${currentYear} 流年${annual.stem}${annual.branch}（流年地支力量大於天干）`);
  lines.push(`流年十神：${tenGodsOf(annual.stem, annual.branch, dayStem)}`);
  const annualHits = describeHits(annual.branch, pillars);
  lines.push(`流年地支與命盤：${annualHits.length ? annualHits.join('；') : '無刑沖害破合'}`);
  if (cycle) {
    const cycleAnnual = getBranchRelations(annual.branch, cycle.branch);
    if (cycleAnnual.length) lines.push(`流年地支與大運地支${cycle.branch}：${cycleAnnual.join('、')}`);
  }

  const offendsTaisui = natalEntries(pillars).some(([, pillar]) =>
    getBranchRelations(annual.branch, pillar.branch).some(relation => TAISUI_RELATIONS.includes(relation)));
  lines.push(offendsTaisui
    ? '犯太歲：是（命盤有地支與流年同字或刑沖害破）→ 建議安太歲，注意車關、跌倒、開刀，動作放慢；大運流年都好時影響較小'
    : '犯太歲：否');

  return lines.join('\n');
}
