import type { Locale } from '../i18n/locale';

export interface FaqItem {
  q: string;
  a: string;
}

// 首頁「常見問題」：畫面和結構化資料（FAQPage）共用同一份，兩邊內容一定一致
export const HOME_FAQ: Record<Locale, { title: string; label: string; items: FaqItem[] }> = {
  zh: {
    label: 'FAQ',
    title: '常見問題',
    items: [
      {
        q: '什麼是八字？',
        a: '八字又叫「四柱」，是把出生的年、月、日、時各換成一組天干和地支，一共八個字。命理上用出生那天的天干（日主）代表自己，再看其他七個字和日主之間的五行生剋、十神關係，推論天生個性、優勢弱點，以及不同年份的運勢起伏。',
      },
      {
        q: '不知道出生時辰也可以算嗎？',
        a: '可以。時辰選「不知道時辰」，命格貓會用年、月、日三柱（六個字）排盤分析。日主、五行強弱和大部分的判斷都不受影響，只有跟時柱有關的細節會比較粗略。知道時辰的話，結果會更完整。',
      },
      {
        q: '生日要填國曆還是農曆？',
        a: '請填國曆生日（身分證上的日期）。系統會自動換算成干支：八字的年份以「立春」為分界、月份以「節氣」為分界，不是用農曆初一或國曆一月一日，所以年初、月初出生的人不用自己換算。',
      },
      {
        q: '命格貓是免費的嗎？',
        a: '目前排盤和所有分析都免費，用 Google 帳號登入就能使用。排完盤後還可以針對自己的命盤追問 AI，每天有 3 題的免費額度。',
      },
      {
        q: '我的生辰資料安全嗎？',
        a: '生辰資料只用來排盤和產生解析，存在你自己的帳號底下，命盤只有你本人登入後看得到，不會公開。產生解析時，生辰與命盤會交給 AI 模型撰寫文字。不需要填身分證字號、電話等其他個人資料。',
      },
    ],
  },
  en: {
    label: 'FAQ',
    title: 'Frequently asked questions',
    items: [
      {
        q: 'What is Bazi?',
        a: 'Bazi, also called the Four Pillars, turns your birth year, month, day and hour into pairs of Heavenly Stems and Earthly Branches — eight characters in total. The stem of your birth day (your Day Master) represents you, and its Five Element and Ten God relationships with the other seven characters describe your personality, strengths and how each year tends to go.',
      },
      {
        q: "Can I get a reading if I don't know my birth time?",
        a: 'Yes. Choose "Unknown" for the hour and Bazi Cat builds your chart from the year, month and day pillars (six characters). Your Day Master and most of the reading stay the same; only details tied to the hour pillar are less precise.',
      },
      {
        q: 'Should I enter my Gregorian or lunar birthday?',
        a: 'Enter your Gregorian (solar) birthday. We convert it automatically: in Bazi the year changes at Li Chun (around February 4) and each month changes at a solar term, not on the lunar new year or January 1.',
      },
      {
        q: 'Is Bazi Cat free?',
        a: 'Yes — building your chart and every reading are free; just sign in with Google. You can also ask the AI follow-up questions about your chart, up to 3 a day.',
      },
      {
        q: 'Is my birth data safe?',
        a: 'Your birth details are only used to build your chart and write your reading. They are stored under your own account, only you can see your chart after signing in, and it is never made public. To write the reading, your birth details and chart are sent to an AI model. We never ask for ID numbers, phone numbers or other personal data.',
      },
    ],
  },
};
