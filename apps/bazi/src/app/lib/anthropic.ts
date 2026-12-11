import { GoogleGenerativeAI } from '@google/generative-ai';
import type { BaziPillars, FortuneReading, Gender } from '../types/bazi';
import { formatPillarsForPrompt } from './bazi-calculator';
import { glossaryForPrompt } from './i18n/glossary';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY ?? '');
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

function sanitizeJsonControlChars(input: string): string {
  let inString = false;
  let escaped = false;
  let result = '';
  for (const char of input) {
    if (escaped) { result += char; escaped = false; continue; }
    if (char === '\\' && inString) { result += char; escaped = true; continue; }
    if (char === '"') { inString = !inString; result += char; continue; }
    if (inString && char.charCodeAt(0) < 0x20) {
      if (char === '\n') result += '\\n';
      else if (char === '\r') result += '\\r';
      else if (char === '\t') result += '\\t';
      else result += `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`;
      continue;
    }
    result += char;
  }
  return result;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delayMs = 2000): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      const status = (err as { status?: number })?.status;
      const isRetryable = status === 503 || status === 429 || status === 500 ||
        (err instanceof Error && (err.message.includes('503') || err.message.includes('overloaded')));
      if (!isRetryable || i === retries - 1) throw err;
      await new Promise(resolve => setTimeout(resolve, delayMs * (i + 1)));
    }
  }
  throw new Error('Max retries reached');
}

export interface CycleInfo {
  currentCycle: string;
  currentAnnual: string;
  currentMonth: string;
  /** 程式預算好的大運流年細節（前後五年、十神、刑沖害破、犯太歲），見 luck-context.ts */
  luckNotes?: string;
}

function buildCycleSection(info?: CycleInfo): string {
  if (!info) return '';
  const luck = info.luckNotes ? `\n【大運流年預算】（系統依課程規則算好，請直接採用）\n${info.luckNotes}\n` : '';
  return `\n【當前大運 / 流年 / 流月】\n目前大運：${info.currentCycle}\n今年流年：${info.currentAnnual}\n本月流月：${info.currentMonth}\n${luck}`;
}

// 分析步驟依徐玉蘭人生八字應用課：身強弱用加權計分＋流年定盤，不用得令/得地/得助，也不取「XX格」名稱
function buildMethodSteps(strength: string, strengthScore?: number): string {
  const scoreText = strengthScore !== undefined ? `（生我、同我的字權重合計 ${strengthScore}%）` : '';
  return `## 分析步驟（請依序執行，結果融入回覆）

### Step 1：確認日主五行
日柱天干即為日主。天干五行：甲乙=木、丙丁=火、戊己=土、庚辛=金、壬癸=水。

### Step 2：身強 / 身弱 / 從格 — 已由系統預算
此命主：**${strength}**${scoreText}。請直接採用，不要自行重新判斷。
系統用的是徐玉蘭老師的方法：日干以外七個字，生我、同我的字依位置加權（年干5 年支20 月干5 月支35 日支20 時干5 時支10），≥45 身強、<45 身弱、>80 可能從強、<20 可能從弱，再以使用者回報的過去流年感受校正。
⚠️ 不要使用「得令、得地、得助」或其他派別的方法分析強弱，也不要替命盤取「正官格」「七殺格」「建祿格」這類格局名稱。

### Step 3：用神 / 忌神
五行相生：水生木、木生火、火生土、土生金、金生水；相剋：木剋土、土剋水、水剋火、火剋金、金剋木

| 判斷 | 用神（喜） | 忌神（避） |
|------|----------|----------|
| 身強 | 剋我（官殺）、我剋（財）、我生（食傷） | 生我（印）、同我（比劫） |
| 身弱 | 生我（印）、同我（比劫） | 剋我（官殺）、我剋（財）、我生（食傷） |
| 從強（順勢） | 生我、同我 | 剋我、我剋、我生 |
| 從弱（順勢） | 剋我、我剋、我生 | 生我、同我 |

身強、從弱的喜用：木→火土金；火→土金水；土→金水木；金→火水木；水→木火土
身弱、從強的喜用：木→水木；火→木火；土→火土；金→土金（濕土辰丑生金較強）；水→金水
用神有好幾個時：優先補命盤中數量最多的那個用神；數量相同就都可以，依想加強的面向選（求財補財、求工作補官殺、求表達讀書補食傷）。
從格的人選工作看十神多寡，只有選伴侶時才求平衡；從弱格官殺多反而好，走官殺年易升遷（一般身弱遇官殺年則壓力大）。得財日、桃花時機不看格局。

### Step 4：十神與六親（以日主為基準）
- 我剋＝財（異性正財、同性偏財）→ 財運、父親與男性長輩；男命也是妻子／女友、桃花婚姻
- 剋我＝官殺（異性正官、同性七殺）→ 工作事業、老闆、壓力；女命也是丈夫／男友、桃花婚姻；男命也是子女
- 我生＝食傷（異性傷官、同性食神）→ 才華、表達口才、技術、讀書、員工、寵物；女命也是子女
- 生我＝印（異性正印、同性偏印）→ 母親與女性長輩、貴人、學習
- 同我＝比劫（異性劫財、同性比肩）→ 兄弟姊妹、朋友同學、同事、競爭
天干陰陽：甲丙戊庚壬=陽；乙丁己辛癸=陰。十神數量越多特質越明顯，透在天干較外顯，藏在地支較內隱。

### Step 5：大運與流年
- 大運十年一換：前五年看天干、後五年看地支（地支力量較大）；流年地支力量也大於天干。目前在前段或後段、十神、刑沖害破、犯太歲都已在【大運流年預算】算好。
- 大運是用神＝平衡運，再看流年是什麼十神：平衡運遇財年得財、遇官殺年工作好、遇食傷年才華被看見；遇忌神年要防漏財、健康、家人狀況。
- 不平衡的運：凡是用神的流年就是好年（好只維持那一年，適合做重大決定）；不平衡運又遇忌神年最辛苦，保守求穩、不做重大決定。好運遇壞年影響較小，壞運遇好年會明顯好轉。
- 合化幾乎不成立，只當「合絆」：用神被大運或流年合走＝扣分，忌神被合走＝加分。
- 先看刑沖（力量大、來得快）再看合會；刑沖落在哪一柱就應在那一宮的人事（日支＝伴侶、月柱＝父母兄弟與工作、時柱＝子女、年柱＝長輩）。寅巳申易急事、車關、急性病；丑戌未易糾紛官司、慢性腫瘤。
- 犯太歲（命盤地支與流年同字或刑沖害破）：建議安太歲、注意車關、跌倒、開刀；大運流年都好時影響較小。`;
}

// 隱私：送給 AI 的只有性別、出生時間和命盤，不送姓名、Google 帳號（email、uid）等可識別身分的資料；
// 八字分析本來就用不到姓名，結果頁上「Hi, 名字」是前端用資料庫裡的姓名自己顯示的
export async function generateBaziReading(params: {
  gender?: Gender;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  birthHour?: number;
  pillars: BaziPillars;
  knowledge: string;
  currentYear: number;
  majorFortuneInfo?: CycleInfo;
  strengthScore?: number;
  strength: string;
}): Promise<FortuneReading> {
  const { gender, birthYear, birthMonth, birthDay, birthHour, pillars, knowledge, currentYear, majorFortuneInfo, strength, strengthScore } = params;

  const genderText = gender === 'male' ? '男' : gender === 'female' ? '女' : '未提供';
  const birthTimeText = birthHour !== undefined ? `${birthHour}時` : '（未提供時辰）';

  const knowledgeSection = knowledge
    ? `\n以下是命理知識庫，請根據這些知識進行分析：\n---\n${knowledge}\n---\n`
    : '';

  const cycleSection = buildCycleSection(majorFortuneInfo);

  const prompt = `你是一位精通子平八字的命理師。請根據以下已排出的八字命盤，依照子平命理規則進行深度分析。
${knowledgeSection}${cycleSection}
【命主資料】
性別：${genderText}
出生：${birthYear}年${birthMonth}月${birthDay}日${birthTimeText}

【八字命盤】（已由系統排出，請直接使用）
${formatPillarsForPrompt(pillars)}

---

${buildMethodSteps(strength, strengthScore)}

---

## 輸出要求

請分析以下面向（繁體中文），第 2-6、8 項這階段只需要「白話重點結論」。
⚠️ HTML 格式說明：標註「HTML 格式」的欄位請使用 <p>、<ul>/<ol>、<li>、<strong> 等標籤，不要使用 Markdown。字數計算不含 HTML 標籤本身。
⚠️ 第 2-6、8 項結論：純文字 40-80 字，完全不使用命理術語（十神、正官、七殺、傷官、格局、用神、忌神、日主、大運、流年等一律禁止），改用一般人能懂的白話，像跟完全不懂命理的朋友講結論一樣，直接講結論本身，不要說「本節將分析...」這類鋪陳。這幾項使用者之後可再點擊查看詳細分析，此階段先給精簡結論即可。
⚠️ 第 1 項（性格特質）沒有後續的詳細分析可看，不受上述 40-80 字長度限制：請給完整、精準的內容。同樣禁止出現十神、正官、七殺、格局、用神、忌神、日主、大運、流年等術語本身，但精準度不能因此打折——內部先判斷是哪一柱、哪個十神組合帶出這個特質，再把它轉譯成具體、只屬於這個命盤的白話描述（例如具體的行為傾向、決策習慣、人際互動方式），不要用「你很有能力」「個性鮮明」這類套在誰身上都成立的空泛形容詞。

1. **性格特質**（HTML 格式，200-300字）：日主五行 + 最突出的 2~3 個十神組合特質，語氣親切像對本人說話，內部依哪一柱、哪個十神組合推導，但輸出只呈現轉譯後的具體白話行為描述，不出現術語，寧可具體也不要籠統
2. **${currentYear} 年財運**（HTML 格式，200-500字）：白話重點結論 + 具體建議
3. **${currentYear} 年工作事業**（HTML 格式，200-500字）：白話重點結論 + 具體建議 + 今年適合的行動
4. **${currentYear} 年感情桃花**（HTML 格式，200-500字）：白話重點結論 + 具體建議 + 桃花時機 + 夫妻宮狀態
5. **${currentYear} 年健康**（HTML 格式，200-500字）：白話重點結論 + 今年需注意部位 + 具體建議
6. **補運建議**（HTML 格式，200-500字）：根據用神五行給出顏色、方向、生肖、飾品建議
7. **年度重點行動建議**（純文字，禁止使用 HTML 或 Markdown）：具體可操作的 3~5 個建議，每條一句話，嚴格以「1. 2. 3.」數字加句點格式列出，每條以 \n 換行，例如：1. 建議一\n2. 建議二\n3. 建議三
0. **命格關鍵詞**：3 個最能代表此命主個性的短詞，每個 2~4 字，以「・」分隔，例如「精緻・原則・執行力」
8. **${currentYear} 年運勢**（HTML 格式，200-500字）：${majorFortuneInfo
  ? `內部參考：目前大運「${majorFortuneInfo.currentCycle}」、今年流年「${majorFortuneInfo.currentAnnual}」。⚠️ 輸出時完全不要出現「大運」「流年」這兩個詞，也不要提到任何干支或五行組合名稱（如戊土、丙火、甲乙丙丁、子丑寅卯等），全部轉換成一般人聽得懂的白話說法，點出今年整體的有利方向與需要注意的風險。`
  : '（未提供運勢資訊，請略過此項，輸出空字串）'}
9. **本月運勢**（HTML 格式，200-500字）：${majorFortuneInfo
  ? `內部參考：本月流月「${majorFortuneInfo.currentMonth}」，並綜合目前大運「${majorFortuneInfo.currentCycle}」、今年流年「${majorFortuneInfo.currentAnnual}」判斷本月氣場對命主的影響。⚠️ 輸出時完全不要出現「大運」「流年」「流月」這些詞，也不要提到任何干支或五行組合名稱，全部轉換成一般人聽得懂的白話說法，點出這個月的重點提醒與有利方向。`
  : '（未提供運勢資訊，請略過此項，輸出空字串）'}
10. **十神白話重點結論**（遵循徐玉蘭老師體系，不取格局名稱）：
  - 六個面向各 2–4 句：①核心性格 ②優勢能力 ③潛在風險 ④事業方向 ⑤感情特質（依性別看夫妻星：男看財、女看官殺） ⑥身強弱對命主的影響

請以以下 JSON 格式回覆，不要加入其他文字：
{
  "personality": "性格特質（純文字）...",
  "wealth": "<p>財運 HTML...</p>",
  "career": "<p>工作事業 HTML...</p>",
  "romance": "<p>感情桃花 HTML...</p>",
  "health": "<p>健康 HTML...</p>",
  "remedy": "<p>補運建議 HTML...</p>",
  "actions": "1. 具體建議一\n2. 具體建議二\n3. 具體建議三",
  "cycleAnalysis": "<p>${currentYear} 年運勢 HTML...</p>",
  "monthlyFortune": "<p>本月運勢 HTML...</p>",
  "tenGodAnalysis": "【命盤】身強/身弱/從強/從弱｜用神：XX｜忌神：XX\n【核心性格】...\n【優勢能力】...\n【潛在風險】...\n【事業方向】...\n【感情特質】...\n【強弱影響】...",
  "traits": "關鍵詞一・關鍵詞二・關鍵詞三"
}`;

  const result = await withRetry(() => model.generateContent(prompt));
  const text = result.response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Failed to parse AI response as JSON');

  return JSON.parse(sanitizeJsonControlChars(jsonMatch[0])) as FortuneReading;
}

const DETAIL_SECTIONS = {
  wealth: { key: 'wealthDetail', instruction: (year: number) => `**${year} 年財運**（HTML 格式，200-500字）：用神忌神判斷 + 結合流年干支說明財星狀況 + 具體建議` },
  career: { key: 'careerDetail', instruction: (year: number) => `**${year} 年工作事業**（HTML 格式，200-500字）：十神角度 + 點明官殺/食傷在哪個柱 + 今年適合的行動` },
  romance: { key: 'romanceDetail', instruction: (year: number) => `**${year} 年感情桃花**（HTML 格式，200-500字）：夫妻星（男看財星、女看官殺）在哪個柱 + 桃花時機 + 夫妻宮狀態` },
  health: { key: 'healthDetail', instruction: (year: number) => `**${year} 年健康**（HTML 格式，200-500字）：命盤弱點五行（哪個柱過旺或過弱）+ 今年需注意部位` },
  remedy: { key: 'remedyDetail', instruction: () => `**補運建議**（HTML 格式，200-500字）：根據用神五行給出顏色、方向、生肖、飾品建議` },
  cycleAnalysis: {
    key: 'cycleAnalysisDetail',
    instruction: (year: number, majorFortuneInfo?: CycleInfo) => majorFortuneInfo
      ? `**${year} 年運勢**（HTML 格式，200-500字）：內部參考目前大運「${majorFortuneInfo.currentCycle}」與今年流年「${majorFortuneInfo.currentAnnual}」的核心氣場與五行特質對命主的影響，分析今年整體運勢走向、有利方向與需要注意的風險。⚠️ 輸出時完全不要出現「大運」「流年」字樣，也不要提到任何干支或五行組合名稱（如戊土、丙火、甲乙丙丁、子丑寅卯等），全部轉換成一般人聽得懂的白話說法。這一項不需要點名命盤干支，跟其他面向的「引用命盤」要求不同。`
      : `**${year} 年運勢**（未提供運勢資訊，請輸出空字串）`,
  },
  monthlyFortune: {
    key: 'monthlyFortuneDetail',
    instruction: (year: number, majorFortuneInfo?: CycleInfo) => majorFortuneInfo
      ? `**本月運勢**（HTML 格式，200-500字）：內部參考本月流月「${majorFortuneInfo.currentMonth}」，並綜合目前大運「${majorFortuneInfo.currentCycle}」與今年流年「${majorFortuneInfo.currentAnnual}」判斷本月氣場對命主的影響，分析這個月的重點提醒與有利方向。⚠️ 輸出時完全不要出現「大運」「流年」「流月」字樣，也不要提到任何干支或五行組合名稱（如戊土、丙火、甲乙丙丁、子丑寅卯等），全部轉換成一般人聽得懂的白話說法。這一項不需要點名命盤干支，跟其他面向的「引用命盤」要求不同。`
      : `**本月運勢**（未提供運勢資訊，請輸出空字串）`,
  },
  tenGodAnalysis: {
    key: 'tenGodAnalysisDetail',
    instruction: () => `**十神深度解析**（遵循徐玉蘭老師體系）：
    - 依 Step 4 數一數命盤中五類十神（財、官殺、食傷、印、比劫）各有幾個，天干（主星）與地支藏干（副星）一起數，點出最多與最少的類別及所在的柱
    - 說明身強弱判斷（直接採用 Step 2 的系統結果與權重分數，用白話說明哪幾個字在幫日主、哪幾個字在耗日主），以及據此得出的用神、忌神；用神有多個時依 Step 3 說明優先補哪個
    - 不要用得令/得地/得助，也不要取格局名稱
    - 六個面向各 2–4 句：①核心性格 ②優勢能力 ③潛在風險 ④事業方向 ⑤感情特質（依性別看夫妻星：男看財、女看官殺） ⑥身強弱對命主的影響`,
  },
} as const;

export type DetailSection = keyof typeof DETAIL_SECTIONS;

export async function generateDetailedAnalysis(params: {
  gender?: Gender;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  birthHour?: number;
  pillars: BaziPillars;
  knowledge: string;
  currentYear: number;
  majorFortuneInfo?: CycleInfo;
  strengthScore?: number;
  strength: string;
  sections: DetailSection[];
  existingSummary?: Partial<FortuneReading>;
}): Promise<Partial<FortuneReading>> {
  const { gender, birthYear, birthMonth, birthDay, birthHour, pillars, knowledge, currentYear, majorFortuneInfo, strength, strengthScore, sections, existingSummary } = params;

  const genderText = gender === 'male' ? '男' : gender === 'female' ? '女' : '未提供';
  const birthTimeText = birthHour !== undefined ? `${birthHour}時` : '（未提供時辰）';

  const knowledgeSection = knowledge
    ? `\n以下是命理知識庫，請根據這些知識進行分析：\n---\n${knowledge}\n---\n`
    : '';

  const cycleSection = buildCycleSection(majorFortuneInfo);

  const summarySection = existingSummary
    ? `\n【已產出的白話重點結論】（本次詳細分析需與其結論保持一致，不可矛盾）\n${sections.map((s) => `${s}：${existingSummary[s] ?? '（無）'}`).join('\n')}\n`
    : '';

  const requested = sections.map((s, i) => `${i + 1}. ${DETAIL_SECTIONS[s].instruction(currentYear, majorFortuneInfo)}`).join('\n');
  const jsonExample = sections.map((s) => `  "${DETAIL_SECTIONS[s].key}": "..."`).join(',\n');

  const prompt = `你是一位精通子平八字的命理師。請根據以下已排出的八字命盤，依照子平命理規則進行深度分析。
${knowledgeSection}${cycleSection}${summarySection}
【命主資料】
性別：${genderText}
出生：${birthYear}年${birthMonth}月${birthDay}日${birthTimeText}

【八字命盤】（已由系統排出，請直接使用）
${formatPillarsForPrompt(pillars)}

---

${buildMethodSteps(strength, strengthScore)}

---

## 輸出要求

⚠️ HTML 格式說明：使用 <p>、<ul>/<ol>、<li>、<strong> 等標籤，不要使用 Markdown。字數計算不含 HTML 標籤本身。
⚠️ 引用命盤：具體點名命盤干支（如「日主${pillars.day.stem}、月支${pillars.month.branch}、大運…」），讓命主能對照上方排盤理解，不要只說「你的命盤顯示」等模糊語。

${requested}

請以以下 JSON 格式回覆，不要加入其他文字：
{
${jsonExample}
}`;

  const result = await withRetry(() => model.generateContent(prompt));
  const text = result.response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Failed to parse AI response as JSON');

  return JSON.parse(sanitizeJsonControlChars(jsonMatch[0])) as Partial<FortuneReading>;
}

export async function answerCustomQuestion(params: {
  question: string;
  pillars: BaziPillars;
  fortune: FortuneReading;
  knowledge: string;
  gender?: Gender;
  majorFortuneInfo?: { currentCycle: string; currentAnnual: string; luckNotes?: string };
  strength?: string;
  strengthScore?: number;
  locale?: 'zh' | 'en';
}): Promise<string> {
  const { question, pillars, fortune, knowledge, gender, majorFortuneInfo, strength, strengthScore, locale = 'zh' } = params;

  const genderText = gender === 'male' ? '男' : gender === 'female' ? '女' : '未提供';
  const knowledgeSection = knowledge
    ? `\n命理知識庫：\n---\n${knowledge}\n---\n`
    : '';

  const cycleSection = majorFortuneInfo
    ? `\n【當前大運 / 流年】（以此為準，忽略既有分析中的大運流年資訊）\n目前大運：${majorFortuneInfo.currentCycle}\n今年流年：${majorFortuneInfo.currentAnnual}\n${
      majorFortuneInfo.luckNotes ? `\n【大運流年預算】（系統依課程規則算好，請直接採用）\n${majorFortuneInfo.luckNotes}\n` : ''}`
    : '';
  const methodSection = strength ? `\n${buildMethodSteps(strength, strengthScore)}\n` : '';

  const prompt = `你是一位精通子平八字的命理師。請根據以下資料回答問題。
${knowledgeSection}${cycleSection}
【命主資料】
性別：${genderText}

【八字命盤】
${formatPillarsForPrompt(pillars)}
${methodSection}
【既有分析摘要】
個性格局：${fortune.personality ?? '（未提供）'}
命格關鍵詞：${fortune.traits ?? '（未提供）'}
十神格局分析：${fortune.tenGodAnalysis ?? '（未提供）'}
桃花感情：${fortune.romance ?? '（未提供）'}
健康：${fortune.health ?? '（未提供）'}
工作事業：${fortune.career ?? '（未提供）'}

【問題】
${question}

${locale === 'en'
  ? `請用英文回答（150-350 words），讀者是不懂八字的外國人。結合命盤格局（身強/身弱）、用神忌神與十神關係作答，直接回答問題，不需要重複問題或加入額外說明。術語第一次出現時用英文並附上中文，例如「Day Master (日主)」，並用一句話白話解釋。術語英文請依照以下對照表：\n${glossaryForPrompt()}\n請使用 Markdown 格式：段落用空行分隔，重點用 **粗體**，條列用 \`-\`，不要使用 HTML 標籤。`
  : '請用繁體中文回答（200-500字），結合命盤格局（身強/身弱）、用神忌神與十神關係作答，直接回答問題，不需要重複問題或加入額外說明。請使用 Markdown 格式：段落用空行分隔，重點用 **粗體**，條列用 `-`，不要使用 HTML 標籤。'}`;

  const result = await withRetry(() => model.generateContent(prompt));
  return result.response.text();
}

export async function suggestKnowledgeTags(title: string, content: string): Promise<string[]> {
  const prompt = `你是命理知識分類專家。根據以下知識內容，從標籤清單中選出 1-5 個最相關的標籤。

【可用標籤】
五行：金、木、水、火、土
主題：桃花、財運、健康、事業、運勢、婚姻、子女、流年
其他：通用、天干、地支、基礎

【知識標題】
${title}

【知識內容（前800字）】
${content.slice(0, 800)}

請只回傳 JSON 陣列，例如：["金", "桃花"]
不要回傳任何其他文字。`;

  const result = await withRetry(() => model.generateContent(prompt));
  const text = result.response.text().trim();
  const match = text.match(/\[.*\]/s);
  return match ? JSON.parse(match[0]) : [];
}

// ─── 翻譯 ────────────────────────────────────────────────────────────────────
// 中文分析是主版本（知識庫是中文，用中文產生品質最好），英文版一律從中文翻譯，
// 這樣中英內容保證一致，也比用英文重跑整套分析便宜。

const TRANSLATION_RULES = `Translation rules:
- Translate from Traditional Chinese into natural, warm, plain English for a Western reader who knows nothing about Bazi.
- Keep every HTML tag (<p>, <ul>, <ol>, <li>, <strong>, <h3>, <h4>) exactly as it is; translate only the text inside.
- Keep plain-text fields plain text (no HTML, no Markdown). Keep line breaks (\\n) and numbered lists ("1. ", "2. ") as they are.
- Keep the 【...】 section markers, but translate the label inside, e.g. 【核心性格】 → 【Core Personality】. Keep the ｜ separators.
- Heavenly Stems and Earthly Branches (甲乙丙丁戊己庚辛壬癸, 子丑寅卯辰巳午未申酉戌亥) may stay as Chinese characters; add the English meaning the first time, e.g. "丁 (Yin Fire)".
- For traits ("A・B・C"), translate each keyword into one short English word or phrase and join them with " · ".
- Use this glossary for every Bazi term so the wording matches the chart on screen:
${glossaryForPrompt()}`;

/** 把中文 fortune 欄位翻成英文，回傳同樣的 key */
export async function translateFortuneToEnglish(
  fields: Partial<Record<keyof FortuneReading, string>>,
): Promise<Partial<FortuneReading>> {
  const entries = Object.entries(fields).filter(([, value]) => typeof value === 'string' && value.trim());
  if (entries.length === 0) return {};
  const source = JSON.stringify(Object.fromEntries(entries), null, 2);
  const prompt = `You are a professional translator who specialises in Chinese astrology (Bazi / 子平八字).
Translate the values of this JSON object. Do not change the keys. Do not add, remove or reinterpret any meaning — this is a translation, not a new reading.

${TRANSLATION_RULES}

Return only the translated JSON object, with the same keys, and no other text.

${source}`;
  const result = await withRetry(() => model.generateContent(prompt));
  const text = result.response.text();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Failed to parse translation response as JSON');
  const parsed = JSON.parse(sanitizeJsonControlChars(jsonMatch[0])) as Record<string, unknown>;
  // 只收原本要求翻譯的 key，避免模型多回其他欄位
  const translated: Partial<Record<keyof FortuneReading, string>> = {};
  for (const [key] of entries) {
    const value = parsed[key];
    if (typeof value === 'string') translated[key as keyof FortuneReading] = value;
  }
  return translated as Partial<FortuneReading>;
}

/** 翻譯一則 AI 追問（使用者在另一種語言介面按「翻譯」時用），答案保留 Markdown */
export async function translateQuestionAnswer(params: {
  question: string;
  answer: string;
  target: 'zh' | 'en';
}): Promise<{ question: string; answer: string }> {
  const { question, answer, target } = params;
  const targetText = target === 'en'
    ? 'natural, plain English for a Western reader who knows nothing about Bazi'
    : '繁體中文（台灣用語），語氣親切自然';
  const prompt = `You are a professional translator who specialises in Chinese astrology (Bazi / 子平八字).
Translate the "question" and "answer" values into ${targetText}. Keep the Markdown formatting (bold, lists, blank lines). Do not add or change any meaning.
${target === 'en' ? `Use this glossary for Bazi terms:\n${glossaryForPrompt()}` : '命理術語請使用原本的中文說法（例如日主、正官、用神）。'}

Return only a JSON object: {"question": "...", "answer": "..."}

${JSON.stringify({ question, answer }, null, 2)}`;
  const result = await withRetry(() => model.generateContent(prompt));
  const text = result.response.text();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Failed to parse translation response as JSON');
  const parsed = JSON.parse(sanitizeJsonControlChars(jsonMatch[0])) as { question?: unknown; answer?: unknown };
  return {
    question: typeof parsed.question === 'string' ? parsed.question : question,
    answer: typeof parsed.answer === 'string' ? parsed.answer : answer,
  };
}
