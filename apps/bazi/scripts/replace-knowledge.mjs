/**
 * 用法: node scripts/replace-knowledge.mjs <notes.json> [--dry-run]
 * 例如: node scripts/replace-knowledge.mjs ~/Downloads/bazi-knowledge-course.json --dry-run
 *
 * 把 Firestore 的 knowledge collection 整個換成 notes.json 的內容：
 * 1. 先把現有資料完整備份到 scripts/knowledge-backup-<時間>.json（已 gitignore）
 * 2. 刪除所有現有文件
 * 3. 匯入 notes.json（[{ title, content, category, tags }]），每筆給新的 uuid 與 createdAt/updatedAt
 *
 * --dry-run：只備份並列出會刪除／匯入的筆數，不寫入資料庫
 * 需要 apps/bazi/service-account.json（Firebase 服務帳戶金鑰）
 *
 * 課程筆記是付費課程整理，repo 是公開的，notes.json 不要放進 repo
 */
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { readFileSync, writeFileSync } from 'fs';
import { randomUUID } from 'crypto';
import path from 'path';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const notesPath = args.find((arg) => !arg.startsWith('--'));
if (!notesPath) {
  console.error('用法: node scripts/replace-knowledge.mjs <notes.json> [--dry-run]');
  process.exit(1);
}

const ALLOWED_TAGS = new Set([
  '金', '木', '水', '火', '土',
  '桃花', '財運', '健康', '事業', '運勢', '婚姻', '子女', '流年',
  '通用', '天干', '地支', '基礎',
]);

// 先檢查匯入檔，有問題就不碰資料庫
const notes = JSON.parse(readFileSync(path.resolve(notesPath), 'utf8'));
if (!Array.isArray(notes) || notes.length === 0) {
  console.error('notes.json 必須是非空陣列');
  process.exit(1);
}
notes.forEach((note, index) => {
  const where = `第 ${index + 1} 筆`;
  if (typeof note.title !== 'string' || !note.title.trim()) throw new Error(`${where} 缺少 title`);
  if (typeof note.content !== 'string' || !note.content.trim()) throw new Error(`${where} 缺少 content`);
  if (!Array.isArray(note.tags) || note.tags.length === 0) throw new Error(`${where} 缺少 tags`);
  const unknown = note.tags.filter((tag) => !ALLOWED_TAGS.has(tag));
  if (unknown.length) throw new Error(`${where} 有不在清單內的標籤：${unknown.join('、')}`);
});

const serviceAccount = require('../service-account.json');
initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();
const collection = db.collection('knowledge');

const snapshot = await collection.get();
const existing = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(__dirname, `knowledge-backup-${stamp}.json`);
writeFileSync(backupPath, JSON.stringify(existing, null, 2));
console.log(`已備份 ${existing.length} 筆到 ${backupPath}`);

if (dryRun) {
  console.log(`[dry-run] 會刪除 ${existing.length} 筆、匯入 ${notes.length} 筆：`);
  notes.forEach((note) => console.log(`  - ${note.title}（${note.tags.join('、')}）`));
  process.exit(0);
}

// Firestore 一個 batch 最多 500 筆操作
const BATCH_SIZE = 400;
for (let i = 0; i < snapshot.docs.length; i += BATCH_SIZE) {
  const batch = db.batch();
  snapshot.docs.slice(i, i + BATCH_SIZE).forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
}
console.log(`已刪除 ${existing.length} 筆`);

const now = new Date();
for (let i = 0; i < notes.length; i += BATCH_SIZE) {
  const batch = db.batch();
  notes.slice(i, i + BATCH_SIZE).forEach((note, offset) => {
    // createdAt 依檔案順序遞增 1ms，後台列表排序才會跟筆記順序一致
    const createdAt = new Date(now.getTime() + i + offset).toISOString();
    batch.set(collection.doc(randomUUID()), {
      title: note.title.trim(),
      content: note.content.trim(),
      category: note.category ?? 'general',
      tags: note.tags,
      createdAt,
      updatedAt: createdAt,
    });
  });
  await batch.commit();
}
console.log(`已匯入 ${notes.length} 筆，完成`);
