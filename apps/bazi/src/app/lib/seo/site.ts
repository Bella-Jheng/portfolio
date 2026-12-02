// 網站網址與共用的 SEO 文字。正式網址優先用環境變數 NEXT_PUBLIC_SITE_URL，沒設定就用 Vercel 的正式網址
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://portfolio-bazi.vercel.app').replace(/\/$/, '');
export const SITE_NAME = '命格貓';

export const HOME_TITLE = '免費八字算命｜AI 八字命盤解析 – 命格貓';
export const HOME_DESCRIPTION =
  '輸入國曆生日，免費排出你的八字命盤：AI 解析日主、十神、五行喜忌，看懂天生個性、財運、事業、感情與今年流年運勢。不知道出生時辰也能算。';

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** 輸出 JSON-LD 用：把 < 轉義，避免內容裡的字串提前結束 script 標籤 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
