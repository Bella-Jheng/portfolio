import type { Metadata } from 'next';
import { MovedCountdown } from '../MovedCountdown';
import { CopyUrlButton } from '../CopyUrlButton';
import { CLOSE_DATE_LABEL, NEW_ORIGIN, newUrlFor } from '../moved';

type Props = { params: Promise<{ slug?: string[] }> };

function pathFrom(slug?: string[]) {
  return '/' + (slug ?? []).map(encodeURIComponent).join('/');
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // 每一頁都指向新網站的同一頁，讓搜尋引擎把排名轉過去
  return { alternates: { canonical: newUrlFor(pathFrom(slug)) } };
}

const STEPS = [
  { when: '今天', what: '新家開張，舊網址會自動帶你過去', active: true },
  { when: '接下來三個月', what: '打開舊網址都會看到這個公告', active: false },
  { when: CLOSE_DATE_LABEL, what: '舊網址正式關閉', active: false },
];

const FAQ = [
  { q: '我的命盤紀錄還在嗎？', a: '都在。新網站用的是同一個資料庫，用原本的 Google 帳號登入就看得到。' },
  { q: '要重新登入嗎？', a: '要。到新網址用原本的 Google 帳號登入就可以了。' },
  { q: '推播通知、加到主畫面的 App 呢？', a: '換了網址，這兩個都要在新網站重新開一次：到「我的」打開通知，再用瀏覽器「加入主畫面」。' },
  { q: '舊網址的書籤怎麼辦？', a: `請改成新網址 ${NEW_ORIGIN.replace('https://', '')}。關閉前點進舊網址，都會自動帶你過去。` },
];

const CATS = [
  { src: '/cats/bazi-cat-wood.webp', alt: '木命貓' },
  { src: '/cats/bazi-cat-fire.webp', alt: '火命貓' },
  { src: '/cats/bazi-cat-earth.webp', alt: '土命貓' },
  { src: '/cats/bazi-cat-gold.webp', alt: '金命貓' },
  { src: '/cats/bazi-cat-water.webp', alt: '水命貓' },
];

const CAPTION = 'text-xs font-medium tracking-[0.3em] text-[#8C6D35]';

export default async function MovedPage({ params }: Props) {
  const { slug } = await params;
  const path = pathFrom(slug);
  const target = newUrlFor(path);
  const host = NEW_ORIGIN.replace('https://', '');

  return (
    <main>
      <section className="bg-gradient-to-b from-[#F7E5BD] to-[#FFFDF6] px-6 pb-12 pt-6 md:pb-16 md:pt-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          <img src="/logo-nobg.png" alt="命格貓 Bazi Cat" className="h-16 w-16 object-contain md:h-[72px] md:w-[72px]" />
          <div className="flex flex-wrap items-center gap-10">
            <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-5">
              <p className={CAPTION}>重要公告</p>
              <h1 className="font-serif text-4xl font-black leading-snug md:text-[56px] md:leading-tight">
                命格貓<br className="md:hidden" />搬新家了
              </h1>
              <p className="max-w-[34em] text-base leading-loose text-[#6B5D57] md:text-lg">
                謝謝你一直以來的陪伴！命格貓搬到新網址了。這個網址會在
                <b className="text-[#2D2420]"> {CLOSE_DATE_LABEL} </b>
                關閉，之後請到新家找我們。
              </p>
              <img
                src="/cats/bazi-cat-default.webp"
                alt="命格貓"
                className="mx-auto h-56 w-56 object-contain md:hidden"
              />
              <MovedCountdown target={target} />
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-[#6B5D57]">新網址：</span>
                <span className="font-mono font-bold">{host}</span>
                <CopyUrlButton url={NEW_ORIGIN} />
              </div>
            </div>
            <div className="hidden flex-[1_1_320px] justify-center md:flex">
              <img src="/cats/bazi-cat-default.webp" alt="命格貓" className="aspect-square w-full max-w-[380px] object-contain" />
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-12 md:py-14">
        <div className="mx-auto flex max-w-5xl flex-wrap gap-12">
          <div className="flex flex-[1_1_320px] flex-col gap-5">
            <p className={CAPTION}>搬家時程</p>
            <ol className="flex flex-col gap-5">
              {STEPS.map((step, index) => (
                <li key={step.when} className="flex items-start gap-3.5">
                  <span
                    className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-sm font-bold ${
                      step.active ? 'bg-[#C4544A] text-white' : 'bg-[#EDE8E2] text-[#4A3F3A]'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-[#8C6D35]">{step.when}</span>
                    <span className="text-[15px] leading-relaxed">{step.what}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-[1_1_420px] flex-col">
            <p className={`${CAPTION} mb-2`}>搬家須知</p>
            {FAQ.map((item) => (
              <details key={item.q} className="group border-b border-[#EAE0CC]">
                <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <svg className="h-[18px] w-[18px] shrink-0 text-[#8C6D35] transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                <p className="mb-4 text-sm leading-relaxed text-[#6B5D57]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#FFF9EE] px-6 pb-14 pt-12">
        <div className="mx-auto flex max-w-[820px] flex-col items-center gap-5 text-center">
          <p className="font-serif text-[22px] font-black md:text-[28px]">五隻貓咪都在新家等你</p>
          <div className="grid w-full grid-cols-5 gap-1 md:gap-3">
            {CATS.map((cat) => (
              <img key={cat.src} src={cat.src} alt={cat.alt} className="aspect-square w-full object-contain" />
            ))}
          </div>
          <a
            href={target}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#C4544A] px-7 text-[17px] font-bold text-white no-underline shadow-[0_6px_18px_rgba(196,84,74,0.28)] hover:bg-[#A3372E] md:w-auto"
          >
            前往新家 <span aria-hidden>→</span>
          </a>
          <p className="mt-2 text-xs text-[#8A7A72]">命格貓 Bazi Cat・We&apos;ve moved to {host}</p>
        </div>
      </section>
    </main>
  );
}
