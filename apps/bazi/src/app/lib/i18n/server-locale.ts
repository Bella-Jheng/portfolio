import { cookies, headers } from 'next/headers';
import { DEFAULT_LOCALE, isLocale, localeFromAcceptLanguage, LOCALE_COOKIE, type Locale } from './locale';

// 搜尋引擎、社群預覽的爬蟲：一律給中文主版本。網址沒有分語言，爬蟲如果帶英文的 Accept-Language
// 來爬，會把英文版收錄成這個網址的內容，台灣使用者搜尋時就對不上
const CRAWLER_PATTERN =
  /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|facebookcatalog|line-poker|embedly|quora link preview|whatsapp|telegram|skypeuripreview|google-inspectiontool|lighthouse/i;

export function isCrawler(userAgent: string | null | undefined): boolean {
  return !!userAgent && CRAWLER_PATTERN.test(userAgent);
}

/** 伺服器端判斷這次請求的語言：使用者切換過（cookie）> 爬蟲固定中文 > 瀏覽器語言 */
export async function getRequestLocale(): Promise<Locale> {
  const cookieLocale = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(cookieLocale)) return cookieLocale;
  const headerList = await headers();
  if (isCrawler(headerList.get('user-agent'))) return DEFAULT_LOCALE;
  return localeFromAcceptLanguage(headerList.get('accept-language'));
}
