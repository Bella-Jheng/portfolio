import type { Locale } from '../i18n/locale';

// 八字知識頁（/learn/[slug]）：每一篇對應一組長尾關鍵字，內容中文為主版本、英文為翻譯版。
// 內容只講通用的命理觀念，不針對個人下結論；每篇最後都導回免費排盤。

export interface LearnSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  table?: { head: string[]; rows: string[][] };
}

export interface LearnArticleContent {
  /** <title>，含主要關鍵字 */
  title: string;
  /** 頁面上的 H1 */
  h1: string;
  description: string;
  /** 卡片上的短摘要 */
  summary: string;
  intro: string[];
  sections: LearnSection[];
}

/** 部落格分類 */
export type LearnCategory = 'basics' | 'tenGods' | 'structure' | 'yearly';

export const LEARN_CATEGORIES: Record<LearnCategory, Record<Locale, string>> = {
  basics: { zh: '八字入門', en: 'Basics' },
  tenGods: { zh: '十神', en: 'Ten Gods' },
  structure: { zh: '格局強弱', en: 'Chart strength' },
  yearly: { zh: '流年運勢', en: 'Yearly luck' },
};

/** 封面配色：依文章主題對應五行的顏色 */
export type CoverTone = 'wood' | 'fire' | 'earth' | 'metal' | 'water';

export interface LearnArticle {
  slug: string;
  emoji: string;
  category: LearnCategory;
  /** 封面上的大字和配色 */
  cover: { char: string; tone: CoverTone };
  /** 發布日 */
  published: string;
  /** 最後更新日（sitemap、結構化資料用） */
  updated: string;
  keywords: string[];
  content: Record<Locale, LearnArticleContent>;
}

export const LEARN_ARTICLES: LearnArticle[] = [
  {
    slug: 'strong-weak-day-master',
    category: 'structure',
    cover: { char: '強', tone: 'metal' },
    published: '2026-12-02',
    emoji: '⚖️',
    updated: '2026-12-02',
    keywords: ['身強身弱', '從強', '從弱', '從格', '八字身強', '八字身弱', '身強身弱個性', '身強身弱流年'],
    content: {
      zh: {
        title: '身強、身弱、從強、從弱是什麼？個性差異與流年影響一次看懂',
        h1: '身強、身弱、從強、從弱：個性差在哪？遇到流年又會怎樣？',
        description:
          '八字的身強、身弱、從強、從弱怎麼判斷？四種格局的個性有什麼不同、各自喜歡和害怕哪些五行，以及為什麼同一個流年，有人很順、有人很卡。',
        summary: '同樣遇到 2027 丁未年，為什麼有人很順、有人很卡？關鍵在日主的強弱。',
        intro: [
          '看八字時，常聽到「你是身強」「他是身弱」，甚至還有「從強」「從弱」。這四個詞說的都是同一件事：日主（代表你自己的那個字）在整張命盤裡，力量是大還是小。',
          '強弱本身沒有好壞，但它決定了你適合用什麼方式做事、哪些五行對你有幫助，也決定了每一年的流年對你是助力還是壓力。這篇用白話把四種格局一次講清楚。',
        ],
        sections: [
          {
            heading: '日主的強弱怎麼判斷？',
            paragraphs: [
              '傳統上看三件事：出生的月份是不是日主當令的季節（得令）、地支裡有沒有同類的根（得地）、天干上有沒有幫手（得勢）。說得更簡單一點，就是把命盤裡「幫助你」和「消耗你」的力量放在一起比。',
              '幫助日主的是「印」（生我）和「比劫」（同我）；消耗日主的是「食傷」（我生）、「財」（我剋）和「官殺」（剋我）。命格貓排盤時會依位置給每個字不同的分量，加總後算出幫助的力量占多少。',
            ],
            table: {
              head: ['格局', '幫助日主的力量', '狀態'],
              rows: [
                ['身強', '約一半以上', '日主有力，但命盤裡仍有足夠的財、官、食傷可以發揮'],
                ['身弱', '不到一半', '日主力量不足，需要印和比劫來撐'],
                ['從強', '超過八成', '幾乎整張命盤都在幫日主，消耗的力量弱到可以忽略'],
                ['從弱', '不到兩成', '日主幾乎沒有根也沒有幫手，整張命盤都是財、官、食傷'],
              ],
            },
          },
          {
            heading: '「從」是什麼意思？',
            paragraphs: [
              '從強、從弱合稱「從格」。一般的命盤，是要讓強的變弱一點、弱的變強一點，追求平衡；但當一邊壓倒性地大，硬要去平衡反而會出問題，這時就要「順從」那股最強的力量。',
              '所以從強的人，不是要被削弱，而是要順著旺勢走；從弱的人，也不是要被補強，而是要順著財、官、食傷的大環境走。從格的條件很嚴格，相對少見。因為判斷影響很大，命格貓遇到這兩種情況時，會請你回想過去幾個特定年份過得好不好，用實際經驗來校正。',
            ],
          },
          {
            heading: '四種格局的個性差異',
            paragraphs: ['以下是傳統上常見的傾向，實際還要看十神組合，不要直接對號入座：'],
            table: {
              head: ['格局', '個性傾向', '優勢', '要留意'],
              rows: [
                ['身強', '有主見、自信、行動力強，習慣自己做決定', '能扛責任、抗壓性高、敢衝', '容易固執，聽不太進別人的意見'],
                ['身弱', '細膩體貼、觀察力好，重視合作與關係', '協調能力強、懂得借力、敏感度高', '容易累，壓力大時會退縮，需要支持'],
                ['從強', '意志非常堅定，認定一件事就一路走到底', '專注、專精、毅力驚人', '不太會轉彎，遇到逆風時反彈很大'],
                ['從弱', '隨和、適應力極強，懂得順勢而為', '能在大環境裡找到位置，善於配合', '容易被環境帶著走，要練習保有自己的想法'],
              ],
            },
          },
          {
            heading: '喜用神：各自喜歡、害怕哪些五行',
            paragraphs: ['強弱決定了用神。注意身強和從強、身弱和從弱，喜忌剛好相反：'],
            table: {
              head: ['格局', '喜（用神）', '忌'],
              rows: [
                ['身強', '財、官殺、食傷（消耗多餘的力量）', '印、比劫（再加強會過旺）'],
                ['身弱', '印、比劫（補足力量）', '財、官殺、食傷（再消耗會撐不住）'],
                ['從強', '印、比劫（順著旺勢）', '財、官殺、食傷（逆著旺勢）'],
                ['從弱', '財、官殺、食傷（順著大環境）', '印、比劫（逆著大環境）'],
              ],
            },
          },
          {
            heading: '和流年的關係：同一年，為什麼有人順、有人卡？',
            paragraphs: [
              '每一年的流年都帶著某種五行。流年的五行如果是你的喜用神，這一年做起事來比較順；如果是忌神，就容易覺得壓力大、阻礙多。因為四種格局的喜忌不同，同一個流年對每個人的影響也不一樣。',
              '以 2027 丁未年為例：丁是火、未是土。對戊土日主來說，丁火是正印、未土是劫財，都是「幫助日主」的力量。同樣是戊土，四種格局的感受會差很多：',
            ],
            list: [
              '身強的戊土：本來就很旺，再被加強，容易更固執、跟人比較或競爭，花錢也要多留意。',
              '身弱的戊土：正好補到需要的力量，貴人運好、做事得到支持，是相對順的一年。',
              '從強的戊土：順著旺勢走，通常也是順的一年，適合專心衝刺自己擅長的事。',
              '從弱的戊土：被拉回不擅長的方向，反而容易卡關，做決定前多聽聽身邊人的意見。',
            ],
          },
          {
            heading: '強弱之外，還要看什麼？',
            paragraphs: [
              '流年只是其中一層，十年一換的大運也很重要：大運是喜用、流年是忌神，影響會被減輕；兩者都是忌神，才需要特別小心。此外，流年地支和命盤地支的沖、合，也會讓事情產生變動。',
              '想知道自己是哪一種格局、今年的流年對你是助力還是壓力，可以用命格貓免費排盤。結果頁會寫出你的格局和喜忌，今年的運勢分析也是依你的強弱推算的。',
            ],
          },
        ],
      },
      en: {
        title: 'Strong, Weak and Follow Charts in Bazi: Personality and Yearly Luck',
        h1: 'Strong, weak, follow-strong and follow-weak charts: how they differ and how each year affects them',
        description:
          'How Bazi decides whether a Day Master is strong, weak, follow-strong or follow-weak, how the four types differ in personality and favourable elements, and why the same year can go well for one person and badly for another.',
        summary: 'Why does the same year feel easy for some and hard for others? It starts with your chart’s strength.',
        intro: [
          'In Bazi you often hear “a strong chart” or “a weak chart”, and sometimes “follow strong” or “follow weak”. All four describe one thing: how much power your Day Master — the character that represents you — has in the chart.',
          'Strength is not good or bad, but it decides how you work best, which elements help you, and whether each year’s energy supports or strains you.',
        ],
        sections: [
          {
            heading: 'How is strength decided?',
            paragraphs: [
              'Traditionally you check whether you were born in the Day Master’s season, whether the branches hold its roots, and whether other stems support it. Put simply, you compare what supports you with what drains you.',
              'Resource (produces me) and Companion (same as me) support the Day Master; Output (I produce), Wealth (I control) and Officer (controls me) drain it. Bazi Cat weights each character by position and works out the share of support.',
            ],
            table: {
              head: ['Type', 'Share of support', 'What it means'],
              rows: [
                ['Strong', 'About half or more', 'The Day Master is powerful, with enough Wealth, Officer and Output to use it'],
                ['Weak', 'Less than half', 'The Day Master needs Resource and Companion to hold up'],
                ['Follow strong', 'Over 80%', 'Almost the whole chart supports the Day Master'],
                ['Follow weak', 'Under 20%', 'The Day Master has almost no root or help'],
              ],
            },
          },
          {
            heading: 'What does “follow” mean?',
            paragraphs: [
              'Normally a chart seeks balance. But when one side is overwhelming, forcing balance backfires, so the chart “follows” the dominant force instead. Follow charts are rare and have strict conditions.',
              'Because this changes the whole reading, Bazi Cat asks how a few specific past years went for you whenever it detects a follow chart, and uses your answers to confirm it.',
            ],
          },
          {
            heading: 'Personality differences',
            table: {
              head: ['Type', 'Tendency', 'Strengths', 'Watch out for'],
              rows: [
                ['Strong', 'Confident, decisive, likes to lead', 'Takes responsibility, handles pressure', 'Can be stubborn'],
                ['Weak', 'Attentive, observant, values cooperation', 'Coordination, sensitivity, finds support', 'Tires easily, may retreat under stress'],
                ['Follow strong', 'Extremely determined, single-minded', 'Focus, mastery, persistence', 'Hard to change course'],
                ['Follow weak', 'Easy-going and highly adaptable', 'Finds a place in any environment', 'Can lose sight of what they want'],
              ],
            },
          },
          {
            heading: 'Favourable elements',
            paragraphs: ['Strong and follow-strong — and weak and follow-weak — have opposite needs:'],
            table: {
              head: ['Type', 'Favourable', 'Unfavourable'],
              rows: [
                ['Strong', 'Wealth, Officer, Output', 'Resource, Companion'],
                ['Weak', 'Resource, Companion', 'Wealth, Officer, Output'],
                ['Follow strong', 'Resource, Companion', 'Wealth, Officer, Output'],
                ['Follow weak', 'Wealth, Officer, Output', 'Resource, Companion'],
              ],
            },
          },
          {
            heading: 'Yearly luck: why the same year feels different',
            paragraphs: [
              'Each year carries an element. If it is one of your favourable elements, the year tends to flow; if not, it brings more pressure. Since the four types want different things, the same year affects them differently.',
              'Take 2027 (Ding Wei: Fire over Earth) for a Wu Earth Day Master. Ding is Direct Resource and Wei is Rob Wealth — both support the Day Master:',
            ],
            list: [
              'Strong Wu Earth: already powerful and now stronger — watch stubbornness, rivalry and spending.',
              'Weak Wu Earth: gets exactly the support it needs — mentors and help make it a smoother year.',
              'Follow-strong Wu Earth: goes with its momentum — usually a good year to push what it does best.',
              'Follow-weak Wu Earth: pulled against its flow — more friction, so ask for advice before big decisions.',
            ],
          },
          {
            heading: 'Beyond strength',
            paragraphs: [
              'Your ten-year luck cycle matters too: a favourable cycle softens an unfavourable year, and two unfavourable layers call for extra care. Clashes and combinations between the year’s branch and your chart also bring change.',
              'Build your chart free with Bazi Cat to see your type, your favourable elements and a yearly forecast based on them.',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'day-master',
    category: 'basics',
    cover: { char: '日', tone: 'fire' },
    published: '2026-12-02',
    emoji: '🌱',
    updated: '2026-12-02',
    keywords: ['日主', '日元', '日主是什麼', '八字日主', '十天干個性'],
    content: {
      zh: {
        title: '日主是什麼？十天干日主個性一次看懂',
        h1: '日主是什麼？看懂八字裡代表「你自己」的那個字',
        description:
          '日主（日元）是出生那天的天干，八字命盤裡代表你自己。這篇整理日主怎麼找、甲乙丙丁戊己庚辛壬癸十種日主的個性，以及身強身弱的意思。',
        summary: '出生那天的天干就是你的日主，整張命盤都圍繞著它來看。',
        intro: [
          '八字由年、月、日、時四柱組成，每一柱上面是天干、下面是地支。其中「日柱的天干」就叫做日主，也叫日元，代表命主本人。',
          '看八字時，所有的判斷都從日主出發：其他七個字跟日主是相生還是相剋、力量大還是小，決定了十神、格局和喜忌。所以想讀懂自己的命盤，第一步就是認識自己的日主。',
        ],
        sections: [
          {
            heading: '日主怎麼找？',
            paragraphs: [
              '日柱是用六十甲子一天一天往下輪的，跟國曆、農曆的日期沒有固定對應，沒辦法從生日直接看出來，要用萬年曆或排盤工具換算。另外，晚上 11 點以後出生的人，有些流派會算成隔天的日柱，排盤時要留意。',
              '用命格貓輸入國曆生日，系統會自動排出四柱，結果頁的天生卡上就會寫出你的日主（例如「戊土」）。',
            ],
          },
          {
            heading: '十種日主的個性',
            paragraphs: ['十個天干各有五行和陰陽，傳統上會用自然界的意象來形容它的性格：'],
            table: {
              head: ['日主', '五行・陰陽', '意象', '常見特質'],
              rows: [
                ['甲', '陽木', '參天大樹', '正直、有擔當、目標明確，不太會轉彎'],
                ['乙', '陰木', '花草藤蔓', '柔軟有韌性、適應力強、懂得借力'],
                ['丙', '陽火', '太陽', '熱情大方、樂觀外放、喜歡照顧人'],
                ['丁', '陰火', '燭火、燈光', '細膩溫暖、觀察力強、內心有堅持'],
                ['戊', '陽土', '高山、大地', '穩重可靠、守信用、包容但有時固執'],
                ['己', '陰土', '田園土壤', '務實細心、會照顧人、重視安全感'],
                ['庚', '陽金', '刀劍、礦石', '果斷講義氣、行動力強、說話直接'],
                ['辛', '陰金', '珠寶、首飾', '精緻有品味、重面子、內心敏感'],
                ['壬', '陽水', '江河大海', '聰明靈活、眼界廣、喜歡自由'],
                ['癸', '陰水', '雨露、霧氣', '細膩有直覺、善解人意、想得多'],
              ],
            },
          },
          {
            heading: '日主強弱：身強、身弱是什麼？',
            paragraphs: [
              '同樣是戊土日主，有人「身強」、有人「身弱」。強弱主要看三件事：出生月份（月令）是否幫助日主、地支裡有沒有同類的根、天干上有沒有幫手。',
              '身強的人通常主見強、抗壓性高，適合用財、官、食傷來發揮；身弱的人比較需要印星（貴人、學習）和比劫（朋友、同伴）的支持。強弱決定了「用神」和「忌神」，也就是哪些五行對你有幫助、哪些要小心。',
            ],
          },
          {
            heading: '常見的誤會',
            list: [
              '日主不是生肖：生肖看的是年柱的地支，日主看的是日柱的天干，兩者是不同的東西。',
              '同一個日主不代表命一樣：日主只是起點，其他七個字的組合不同，個性和運勢就差很多。',
              '日主沒有好壞之分：每種日主都有自己的優勢，重點是整張命盤是否平衡。',
            ],
          },
        ],
      },
      en: {
        title: 'What Is the Day Master in Bazi? The 10 Day Masters Explained',
        h1: 'What is the Day Master? The character in your Bazi chart that represents you',
        description:
          'The Day Master is the Heavenly Stem of the day you were born — it represents you in a Bazi chart. Learn how to find it, the personality of each of the 10 Day Masters, and what strong or weak means.',
        summary: 'The stem of your birth day is your Day Master — the whole chart is read around it.',
        intro: [
          'A Bazi chart has four pillars — year, month, day and hour — each made of a Heavenly Stem on top and an Earthly Branch below. The stem of the day pillar is called the Day Master, and it represents you.',
          'Every part of a reading starts from the Day Master: how the other seven characters support or challenge it defines your Ten Gods, your chart structure and your favourable elements. Knowing your Day Master is the first step to reading your chart.',
        ],
        sections: [
          {
            heading: 'How do I find my Day Master?',
            paragraphs: [
              'Day pillars run through a 60-day cycle that does not line up with calendar dates, so you cannot read it straight from your birthday — you need a perpetual calendar or a chart calculator. Some schools also count births after 11 pm as the next day.',
              'Enter your Gregorian birthday in Bazi Cat and your four pillars are calculated automatically; your Day Master (for example “Wu Earth”) appears on your result card.',
            ],
          },
          {
            heading: 'The 10 Day Masters',
            table: {
              head: ['Day Master', 'Element', 'Image', 'Common traits'],
              rows: [
                ['Jia 甲', 'Yang Wood', 'Tall tree', 'Upright, responsible, goal-driven, not easily swayed'],
                ['Yi 乙', 'Yin Wood', 'Flowers and vines', 'Flexible, resilient, good at finding support'],
                ['Bing 丙', 'Yang Fire', 'The sun', 'Warm, generous, outgoing, likes to look after people'],
                ['Ding 丁', 'Yin Fire', 'Candle light', 'Attentive, gentle, observant, quietly determined'],
                ['Wu 戊', 'Yang Earth', 'Mountain', 'Steady, reliable, trustworthy, sometimes stubborn'],
                ['Ji 己', 'Yin Earth', 'Farm soil', 'Practical, caring, values security'],
                ['Geng 庚', 'Yang Metal', 'Sword, ore', 'Decisive, loyal, action-oriented, direct'],
                ['Xin 辛', 'Yin Metal', 'Jewellery', 'Refined, image-conscious, sensitive inside'],
                ['Ren 壬', 'Yang Water', 'River, ocean', 'Smart, adaptable, broad-minded, loves freedom'],
                ['Gui 癸', 'Yin Water', 'Rain, mist', 'Intuitive, empathetic, thoughtful'],
              ],
            },
          },
          {
            heading: 'Strong or weak Day Master',
            paragraphs: [
              'Two people with the same Day Master can be “strong” or “weak”. It depends on whether the birth month supports the Day Master, whether the branches hold the same element, and whether other stems help it.',
              'A strong Day Master usually handles pressure well and benefits from wealth, career and output elements; a weak one benefits from resource (mentors, learning) and companion elements. This decides your favourable and unfavourable elements.',
            ],
          },
          {
            heading: 'Common misunderstandings',
            list: [
              'Your Day Master is not your zodiac animal — the animal comes from the year branch.',
              'The same Day Master does not mean the same destiny; the other seven characters change a lot.',
              'No Day Master is better than another; what matters is the balance of the whole chart.',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'ten-gods',
    category: 'tenGods',
    cover: { char: '神', tone: 'water' },
    published: '2026-12-02',
    emoji: '🧭',
    updated: '2026-12-02',
    keywords: ['十神', '八字十神', '正官', '七殺', '傷官', '食神', '正財', '偏財', '正印', '偏印'],
    content: {
      zh: {
        title: '八字十神是什麼？比肩、食神、正財、七殺、正印意思整理',
        h1: '八字十神是什麼？十種關係一次看懂',
        description:
          '十神是八字裡其他字和日主的關係：比肩、劫財、食神、傷官、偏財、正財、七殺、正官、偏印、正印。這篇說明十神怎麼推、各代表什麼，以及在命盤上怎麼看。',
        summary: '比肩、食神、正財、正官、正印……十神是其他字和你（日主）的關係。',
        intro: [
          '在八字裡，日主代表自己，其他的天干地支跟日主之間都有一種關係，這些關係就叫做「十神」。十神把抽象的五行生剋，翻譯成生活裡看得懂的面向：錢財、事業、貴人、才華、朋友。',
          '十神分成五類、每類一正一偏，共十種。只要知道五行生剋和陰陽，就能自己推出來。',
        ],
        sections: [
          {
            heading: '十神怎麼推？',
            paragraphs: ['以日主為「我」，看對方的五行和我是什麼關係，再看陰陽是否相同：'],
            table: {
              head: ['關係', '陰陽相同', '陰陽不同', '代表'],
              rows: [
                ['同我（五行一樣）', '比肩', '劫財', '自己、兄弟朋友、同儕競爭'],
                ['我生', '食神', '傷官', '才華、表達、創意、口才'],
                ['我剋', '偏財', '正財', '錢財、資源、經營能力'],
                ['剋我', '七殺（偏官）', '正官', '事業、規範、壓力、名聲'],
                ['生我', '偏印', '正印', '長輩、貴人、學習、保護'],
              ],
            },
          },
          {
            heading: '以甲木日主為例',
            paragraphs: [
              '甲是陽木。遇到甲是比肩、乙是劫財；木生火，丙是食神、丁是傷官；木剋土，戊是偏財、己是正財；金剋木，庚是七殺、辛是正官；水生木，壬是偏印、癸是正印。換成其他日主，用同樣的規則就能推出來。',
            ],
          },
          {
            heading: '十神各代表什麼',
            list: [
              '比肩：獨立、自尊心強，重視公平；多的時候固執、容易跟人比較。',
              '劫財：行動力強、交友廣、敢衝；多的時候花錢快、要注意合夥和借貸。',
              '食神：溫和、有口福、懂得享受，才華表現自然；代表好人緣和創作力。',
              '傷官：聰明、有創意、表現慾強，敢挑戰規則；多的時候說話太直、容易得罪人。',
              '偏財：大方、交際手腕好，有業外收入或投資眼光；來得快也去得快。',
              '正財：務實、勤勞，重視穩定收入和存錢；做事一步一步來。',
              '七殺：魄力、抗壓、敢承擔，常在壓力中成長；過多時壓力大、比較急躁。',
              '正官：守規矩、責任感重、重名聲，適合穩定的組織；代表升遷和地位。',
              '偏印：思考獨特、對冷門學問有興趣、靈感多；多的時候想太多、比較孤僻。',
              '正印：善良、有貴人緣、喜歡學習，受長輩照顧；代表學歷、證照和保護。',
            ],
          },
          {
            heading: '十神在命盤上怎麼看？',
            paragraphs: [
              '看十神不是數哪一種最多就好，還要看位置和力量：月柱的十神（尤其月令藏干透出天干的那一個）通常決定「格局」，例如七殺格、正官格；年柱偏向早年和家庭背景，時柱偏向晚年和子女。',
              '同一個十神對身強、身弱的人意義也不同。例如財星對身強的人是可以掌握的機會，對身弱的人可能是負擔。命格貓的結果頁會依你的格局和強弱，把十神轉成白話說明。',
            ],
          },
        ],
      },
      en: {
        title: 'The Ten Gods in Bazi: Meaning of Each Relationship',
        h1: 'What are the Ten Gods in Bazi?',
        description:
          'The Ten Gods describe how every other character in a Bazi chart relates to your Day Master — Companion, Rob Wealth, Eating God, Hurting Officer, Wealth, Officer, Seven Killings and Resource. Learn how they are derived and what each means.',
        summary: 'Companion, Wealth, Officer, Resource… the Ten Gods are how the chart relates to you.',
        intro: [
          'In Bazi, the Day Master is you, and every other stem and branch has a relationship with it. These relationships are the Ten Gods. They translate Five Element interactions into everyday themes: money, career, mentors, talent and friends.',
          'There are five groups, each with a direct and an indirect version — ten in total. Knowing the Five Elements and yin–yang is enough to work them out.',
        ],
        sections: [
          {
            heading: 'How are the Ten Gods derived?',
            table: {
              head: ['Relationship', 'Same polarity', 'Different polarity', 'Represents'],
              rows: [
                ['Same element', 'Companion 比肩', 'Rob Wealth 劫財', 'Self, siblings, peers, competition'],
                ['I produce', 'Eating God 食神', 'Hurting Officer 傷官', 'Talent, expression, creativity'],
                ['I control', 'Indirect Wealth 偏財', 'Direct Wealth 正財', 'Money, resources, management'],
                ['Controls me', 'Seven Killings 七殺', 'Direct Officer 正官', 'Career, rules, pressure, status'],
                ['Produces me', 'Indirect Resource 偏印', 'Direct Resource 正印', 'Mentors, learning, protection'],
              ],
            },
          },
          {
            heading: 'Example: a Jia Wood Day Master',
            paragraphs: [
              'Jia is Yang Wood. Jia is Companion and Yi is Rob Wealth; Wood produces Fire, so Bing is Eating God and Ding is Hurting Officer; Wood controls Earth, so Wu is Indirect Wealth and Ji is Direct Wealth; Metal controls Wood, so Geng is Seven Killings and Xin is Direct Officer; Water produces Wood, so Ren is Indirect Resource and Gui is Direct Resource.',
            ],
          },
          {
            heading: 'What each one means',
            list: [
              'Companion: independent and fair-minded; too much can mean stubbornness.',
              'Rob Wealth: bold and sociable; watch spending, partnerships and loans.',
              'Eating God: easy-going, creative, enjoys life; brings goodwill.',
              'Hurting Officer: clever and expressive, challenges rules; can be too blunt.',
              'Indirect Wealth: generous, good with people and side income; comes and goes fast.',
              'Direct Wealth: practical and hard-working; values steady income and saving.',
              'Seven Killings: courage and resilience, grows under pressure; can be impatient.',
              'Direct Officer: responsible and principled; promotion and reputation.',
              'Indirect Resource: original thinker, drawn to niche knowledge; can overthink.',
              'Direct Resource: kind, supported by mentors, loves learning; qualifications.',
            ],
          },
          {
            heading: 'Reading the Ten Gods in a chart',
            paragraphs: [
              'Position and strength matter, not just counts. The Ten God of the month pillar usually sets the chart structure (for example Seven Killings structure); the year pillar leans toward family background and the hour pillar toward later life.',
              'The same Ten God also means different things for a strong or weak Day Master. Bazi Cat turns your Ten Gods into plain-language explanations based on your own structure and strength.',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'five-elements',
    category: 'basics',
    cover: { char: '五', tone: 'wood' },
    published: '2026-12-02',
    emoji: '🔥',
    updated: '2026-12-02',
    keywords: ['五行', '五行相生相剋', '五行屬性', '喜用神', '五行缺什麼'],
    content: {
      zh: {
        title: '八字五行是什麼？相生相剋、喜用神、五行缺什麼一次看懂',
        h1: '八字五行：木火土金水的相生相剋',
        description:
          '五行是八字的基礎：木、火、土、金、水彼此相生相剋。這篇整理五行對應的天干地支、顏色方位、相生相剋的口訣，以及喜用神和「五行缺」該怎麼看。',
        summary: '木生火、火生土……五行的生剋是讀懂八字的基本功。',
        intro: [
          '五行是木、火、土、金、水五種能量。八字裡的每一個天干、地支都屬於某一種五行，整張命盤就是這五種能量的組合。',
          '五行之間有「相生」也有「相剋」，命理上就是透過它們的消長，判斷一個人的個性傾向和運勢。',
        ],
        sections: [
          {
            heading: '五行相生、相剋',
            list: [
              '相生：木生火、火生土、土生金、金生水、水生木。像木頭可以燒成火、火燒完變成灰土。',
              '相剋：木剋土、土剋水、水剋火、火剋金、金剋木。像樹根穿透土壤、水可以澆熄火。',
              '生剋沒有好壞：被生太多會過旺，被剋適當反而能成器，重點是平衡。',
            ],
          },
          {
            heading: '五行對應表',
            table: {
              head: ['五行', '天干', '地支', '季節', '方位', '顏色'],
              rows: [
                ['木', '甲、乙', '寅、卯', '春', '東', '綠、青'],
                ['火', '丙、丁', '巳、午', '夏', '南', '紅、紫、橘'],
                ['土', '戊、己', '辰、戌、丑、未', '四季之末', '中', '黃、咖啡、米色'],
                ['金', '庚、辛', '申、酉', '秋', '西', '白、金、銀'],
                ['水', '壬、癸', '亥、子', '冬', '北', '黑、深藍'],
              ],
            },
          },
          {
            heading: '喜用神與忌神',
            paragraphs: [
              '先判斷日主是身強還是身弱，再找出能讓命盤平衡的五行，這就是「用神」；對你有幫助的叫喜神，會加重失衡的叫忌神。',
              '例如身弱的戊土，通常喜歡火（生土）和土（幫身），比較忌木（剋土）和水（耗土）。補運建議裡的幸運色、方位，就是從喜用神來的。',
            ],
          },
          {
            heading: '「五行缺」一定不好嗎？',
            paragraphs: [
              '八字只有八個字，五行不齊很常見。缺某一行不代表人生就少了那一塊，要看它是不是你需要的五行：如果缺的正好是忌神，反而是好事；如果缺的是用神，再透過大運、流年，或生活中的顏色、方位、習慣來補足。',
              '另外，地支裡還有藏干，表面上沒有的五行，可能藏在地支裡。單看天干地支數量下結論，很容易誤判。',
            ],
          },
        ],
      },
      en: {
        title: 'The Five Elements in Bazi: Generating and Controlling Cycles',
        h1: 'The Five Elements in Bazi: Wood, Fire, Earth, Metal and Water',
        description:
          'The Five Elements are the foundation of Bazi. Learn the generating and controlling cycles, which stems and branches belong to each element, and what favourable elements and “missing elements” really mean.',
        summary: 'Wood feeds Fire, Fire makes Earth… the element cycles behind every chart.',
        intro: [
          'The Five Elements — Wood, Fire, Earth, Metal and Water — are five kinds of energy. Every stem and branch in a Bazi chart belongs to one of them, so a chart is a mix of these energies.',
          'Elements both generate and control each other, and Bazi reads personality and timing from how they rise and fall.',
        ],
        sections: [
          {
            heading: 'Generating and controlling cycles',
            list: [
              'Generating: Wood → Fire → Earth → Metal → Water → Wood. Wood fuels fire; fire leaves ash, which becomes earth.',
              'Controlling: Wood controls Earth, Earth controls Water, Water controls Fire, Fire controls Metal, Metal controls Wood.',
              'Neither is good or bad on its own — balance is what matters.',
            ],
          },
          {
            heading: 'Element reference',
            table: {
              head: ['Element', 'Stems', 'Branches', 'Season', 'Direction', 'Colours'],
              rows: [
                ['Wood', 'Jia, Yi', 'Yin, Mao', 'Spring', 'East', 'Green'],
                ['Fire', 'Bing, Ding', 'Si, Wu', 'Summer', 'South', 'Red, purple, orange'],
                ['Earth', 'Wu, Ji', 'Chen, Xu, Chou, Wei', 'End of each season', 'Centre', 'Yellow, brown, beige'],
                ['Metal', 'Geng, Xin', 'Shen, You', 'Autumn', 'West', 'White, gold, silver'],
                ['Water', 'Ren, Gui', 'Hai, Zi', 'Winter', 'North', 'Black, navy'],
              ],
            },
          },
          {
            heading: 'Favourable and unfavourable elements',
            paragraphs: [
              'First decide whether the Day Master is strong or weak, then find the elements that bring the chart into balance — your favourable elements. Elements that push it further out of balance are unfavourable.',
              'A weak Wu Earth, for example, usually favours Fire (which produces Earth) and Earth, and is wary of Wood and Water. The lucky colours and directions in your remedies come from these.',
            ],
          },
          {
            heading: 'Is a “missing element” bad?',
            paragraphs: [
              'With only eight characters, missing an element is common. It only matters if that element is one you need; if it is an unfavourable one, missing it can even help.',
              'Branches also hide stems, so an element that seems missing may be present inside a branch. Counting characters alone often leads to the wrong conclusion.',
            ],
          },
        ],
      },
    },
  },
  {
    slug: '2027-fortune',
    category: 'yearly',
    cover: { char: '未', tone: 'earth' },
    published: '2026-12-02',
    emoji: '🐑',
    updated: '2026-12-02',
    keywords: ['2027 流年', '2027 運勢', '丁未年', '2027 八字', '羊年運勢'],
    content: {
      zh: {
        title: '2027 流年運勢：丁未年對十種日主的影響',
        h1: '2027 丁未年流年運勢：十種日主怎麼看',
        description:
          '2027 年是丁未年（羊年），天干丁火、地支未土。這篇依甲乙丙丁戊己庚辛壬癸十種日主，整理 2027 流年帶來的十神與重點，並說明流年怎麼和自己的命盤一起看。',
        summary: '2027 是丁未年：看看丁火、未土對你的日主代表什麼。',
        intro: [
          '2027 年的干支是「丁未」：天干是丁火，地支是未土（生肖羊），未土裡還藏著己土、丁火、乙木。八字的流年從立春開始算，2027 年大約在國曆 2 月 4 日立春，在那之前出生或發生的事，仍算 2026 丙午年。',
          '同一個流年，對不同日主的意義完全不同。下面先用日主快速看 2027 帶來的十神，再說明為什麼還要搭配自己的整張命盤。',
        ],
        sections: [
          {
            heading: '2027 丁未年：十種日主速查',
            paragraphs: ['表格中的十神，是流年天干丁火、以及未土本氣己土對各日主的關係：'],
            table: {
              head: ['日主', '丁火', '未土（己）', '2027 的重點'],
              rows: [
                ['甲木', '傷官', '正財', '才華和想法容易被看見，適合用專業賺錢；說話別太衝'],
                ['乙木', '食神', '偏財', '心情放鬆、人緣好，有業外收入的機會；注意花費'],
                ['丙火', '劫財', '傷官', '競爭和合作並存、表現慾強；避免衝動花錢與口舌'],
                ['丁火', '比肩', '食神', '朋友和同伴多、想做自己的事，創作與表達順'],
                ['戊土', '正印', '劫財', '貴人和長輩運好，適合進修考證照；合夥借貸要謹慎'],
                ['己土', '偏印', '比肩', '靈感多、適合研究專業；自我意識強，多聽別人意見'],
                ['庚金', '正官', '正印', '官印相生，升遷、考試、名聲有利，責任也變重'],
                ['辛金', '七殺', '偏印', '壓力和挑戰變多，也是突破的機會；靠專業技能應對'],
                ['壬水', '正財', '正官', '財官並見，工作穩、收入穩，適合長期規劃'],
                ['癸水', '偏財', '七殺', '機會和壓力一起來，賺錢伴隨壓力，量力而為'],
              ],
            },
          },
          {
            heading: '和自己命盤的互動',
            list: [
              '丑未相沖：日柱或年柱地支是「丑」的人，2027 容易有搬家、換工作等變動，提早規劃比較順。',
              '午未相合：命盤裡有「午」的人，流年和原局相合，人際和合作的機會變多。',
              '亥卯未三合木局：命盤有亥、卯的人，木的力量會被帶動，對喜木或忌木的人影響方向相反。',
            ],
          },
          {
            heading: '為什麼不能只看日主？',
            paragraphs: [
              '上面的速查只用了日主一個字。實際的流年吉凶，還要看你是身強還是身弱、喜用神是什麼，以及目前走的大運：同樣是七殺年，喜官殺的人是升遷舞台，忌官殺的人就是壓力來源。',
              '命格貓會根據你完整的四柱、大運和喜忌，產生專屬的 2027 年運勢與每月運勢，比通用的速查更貼近你的狀況。',
            ],
          },
        ],
      },
      en: {
        title: '2027 Bazi Forecast: The Ding Wei (Fire Goat) Year for Each Day Master',
        h1: '2027 Ding Wei year forecast for the 10 Day Masters',
        description:
          '2027 is the Ding Wei (Fire Goat) year: Yin Fire over Yin Earth. See what Ten Gods the year brings to each of the 10 Day Masters, and how to read the year together with your own chart.',
        summary: '2027 is the Ding Wei year — what Ding Fire and Wei Earth mean for your Day Master.',
        intro: [
          'The 2027 pillar is Ding Wei: Ding (Yin Fire) over Wei (Yin Earth, the Goat), which hides Ji Earth, Ding Fire and Yi Wood. The Bazi year starts at Li Chun, around February 4, 2027; anything before that still belongs to the 2026 Bing Wu year.',
          'The same year means very different things for different Day Masters. Below is a quick look by Day Master, followed by why your full chart still matters.',
        ],
        sections: [
          {
            heading: '2027 at a glance by Day Master',
            table: {
              head: ['Day Master', 'Ding Fire', 'Wei Earth (Ji)', 'Focus for 2027'],
              rows: [
                ['Jia Wood', 'Hurting Officer', 'Direct Wealth', 'Talent gets noticed and can earn money; watch blunt words'],
                ['Yi Wood', 'Eating God', 'Indirect Wealth', 'Relaxed and well-liked, side income possible; watch spending'],
                ['Bing Fire', 'Rob Wealth', 'Hurting Officer', 'Competition and collaboration; avoid impulsive spending'],
                ['Ding Fire', 'Companion', 'Eating God', 'More allies, more independence; creative expression flows'],
                ['Wu Earth', 'Direct Resource', 'Rob Wealth', 'Mentors and study go well; be careful with partnerships and loans'],
                ['Ji Earth', 'Indirect Resource', 'Companion', 'Insightful year for specialist study; stay open to advice'],
                ['Geng Metal', 'Direct Officer', 'Direct Resource', 'Good for promotion, exams and reputation; more responsibility'],
                ['Xin Metal', 'Seven Killings', 'Indirect Resource', 'More pressure and challenge — and a chance to break through'],
                ['Ren Water', 'Direct Wealth', 'Direct Officer', 'Stable work and income; good for long-term plans'],
                ['Gui Water', 'Indirect Wealth', 'Seven Killings', 'Opportunity with pressure; take on only what you can handle'],
              ],
            },
          },
          {
            heading: 'Interactions with your chart',
            list: [
              'Chou–Wei clash: if your year or day branch is Chou (Ox), expect changes such as moving or changing jobs; plan ahead.',
              'Wu–Wei combination: if your chart has Wu (Horse), the year combines with it — more chances to collaborate.',
              'Hai–Mao–Wei Wood frame: if your chart has Hai and Mao, Wood is activated — good or challenging depending on whether you favour Wood.',
            ],
          },
          {
            heading: 'Why the Day Master alone is not enough',
            paragraphs: [
              'This table uses only one character. Whether the year is easy or hard also depends on your strength, favourable elements and current luck cycle — a Seven Killings year is a stage for some and a strain for others.',
              'Bazi Cat writes a personal 2027 outlook and monthly forecasts from your full chart, luck cycles and favourable elements.',
            ],
          },
        ],
      },
    },
  },
];

/** 閱讀時間（分鐘）：中文每分鐘約 400 字、英文約 200 字 */
export function readingMinutes(content: LearnArticleContent, locale: Locale): number {
  const text = [
    ...content.intro,
    ...content.sections.flatMap((section) => [
      section.heading,
      ...(section.paragraphs ?? []),
      ...(section.list ?? []),
      ...(section.table?.rows.flat() ?? []),
    ]),
  ].join('');
  const units = locale === 'zh' ? text.replace(/\s/g, '').length / 400 : text.split(/\s+/).length / 200;
  return Math.max(1, Math.round(units));
}

export function findLearnArticle(slug: string): LearnArticle | undefined {
  return LEARN_ARTICLES.find((article) => article.slug === slug);
}
