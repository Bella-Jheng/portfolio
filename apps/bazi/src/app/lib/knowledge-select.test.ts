import { describe, it, expect } from 'vitest';
import { formatKnowledge, selectKnowledge } from './knowledge-select';

const docs = [
  { id: 'core', title: '定格局', content: 'A', tags: ['基礎', '通用'] },
  { id: 'wealth', title: '財星', content: 'B', tags: ['財運', '流年'] },
  { id: 'love', title: '正緣', content: 'C', tags: ['婚姻', '桃花'] },
  { id: 'luck', title: '大運', content: 'D', tags: ['運勢'] },
  { id: 'legacy', title: '舊資料', content: 'E' },
];
const ids = (list: typeof docs) => list.map((doc) => doc.id);

describe('selectKnowledge', () => {
  it('核心筆記與沒標籤的舊資料每次都帶', () => {
    expect(ids(selectKnowledge(docs, 'tenGodAnalysis'))).toEqual(['core', 'legacy']);
  });
  it('詳細分析只多帶對應主題', () => {
    expect(ids(selectKnowledge(docs, 'wealth'))).toEqual(['core', 'wealth', 'legacy']);
    expect(ids(selectKnowledge(docs, 'romance'))).toEqual(['core', 'love', 'legacy']);
    expect(ids(selectKnowledge(docs, 'cycleAnalysis'))).toEqual(['core', 'wealth', 'luck', 'legacy']);
  });
  it('命盤總覽帶核心加運勢', () => {
    expect(ids(selectKnowledge(docs, 'overview'))).toEqual(['core', 'luck', 'legacy']);
  });
  it('自由提問全部帶', () => {
    expect(selectKnowledge(docs, 'question')).toHaveLength(docs.length);
  });
});

describe('formatKnowledge', () => {
  it('組成【標題】內容', () => {
    expect(formatKnowledge(docs.slice(0, 2))).toBe('【定格局】\nA\n\n【財星】\nB');
  });
});
