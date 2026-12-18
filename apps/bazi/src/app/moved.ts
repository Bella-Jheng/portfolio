// 命格貓已搬到獨立網站。這個舊網址只剩搬家公告，倒數後自動帶到新網址的同一個路徑
export const NEW_ORIGIN = 'https://catbazi.com';
export const CLOSE_DATE_LABEL = '2027 年 3 月 18 日';
export const COUNTDOWN_SECONDS = 10;

/** 舊網址的路徑與查詢字串，對應到新網站的同一頁（例如 /result/abc → catbazi.com/result/abc） */
export function newUrlFor(path: string, search = ''): string {
  const safePath = path.startsWith('/') ? path : `/${path}`;
  return `${NEW_ORIGIN}${safePath}${search}`;
}
