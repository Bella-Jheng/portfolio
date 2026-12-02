/**
 * 記住這次打開 App 時的第一個網址，用來判斷「剛進來」：
 * 已排過盤的人剛打開 App（第一頁是首頁）會直接進排盤結果；
 * 之後在 App 裡點 Header 的「八字命理」回首頁，就停在首頁，不再自動跳走。
 * 這個檔案由 Providers 在 App 一啟動就載入，所以抓到的是真正的第一個網址。
 */
const entryPath = typeof window === 'undefined' ? null : window.location.pathname;
let entryHandled = false;

/** 這次打開 App 是不是從首頁進來、而且還沒處理過「剛進來」的跳轉；呼叫一次之後就不再成立 */
export function consumeHomeEntry(): boolean {
  if (entryHandled) return false;
  entryHandled = true;
  return entryPath === '/';
}
