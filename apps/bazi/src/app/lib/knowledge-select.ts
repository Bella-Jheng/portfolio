// 知識庫依用途挑選，避免每次呼叫 AI 都把整個知識庫塞進 prompt：
// - 標「基礎」的核心方法筆記（定格局、抓用神、十神、刑沖合會、問答）每次都帶
// - 主題筆記只在需要時帶：命盤總覽帶「運勢」，各詳細分析帶對應主題
// - 自由提問題目範圍不定，全部帶
// - 沒有任何標籤的舊資料一律帶，避免漏掉
export type KnowledgeFocus = 'overview' | 'question' | DetailKnowledgeSection;

type DetailKnowledgeSection =
  | 'wealth' | 'career' | 'romance' | 'health' | 'remedy'
  | 'cycleAnalysis' | 'monthlyFortune' | 'tenGodAnalysis';

export const CORE_KNOWLEDGE_TAG = '基礎';

const FOCUS_TAGS: Record<Exclude<KnowledgeFocus, 'question'>, string[]> = {
  overview: ['運勢'],
  wealth: ['財運'],
  career: ['事業'],
  romance: ['桃花', '婚姻'],
  health: ['健康'],
  remedy: ['運勢'],
  cycleAnalysis: ['流年', '運勢'],
  monthlyFortune: ['流年', '運勢'],
  tenGodAnalysis: [],
};

export type KnowledgeEntry = Record<string, unknown>;

export function selectKnowledge<T extends KnowledgeEntry>(docs: T[], focus: KnowledgeFocus): T[] {
  if (focus === 'question') return docs;
  const wanted = new Set([CORE_KNOWLEDGE_TAG, ...FOCUS_TAGS[focus]]);
  return docs.filter((doc) => {
    const tags = Array.isArray(doc['tags']) ? (doc['tags'] as string[]) : [];
    return tags.length === 0 || tags.some((tag) => wanted.has(tag));
  });
}

export function formatKnowledge(docs: KnowledgeEntry[]): string {
  return docs.map((doc) => `【${doc['title']}】\n${doc['content']}`).join('\n\n');
}
