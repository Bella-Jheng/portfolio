'use client';

import { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Keyboard } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import type { Reading } from '../../../types/bazi';
import type { MagazineTheme } from './theme';
import { CardSlide } from './CardSlide';
import { BaziTableSlide } from './BaziTableSlide';
import { MajorFortuneSlide } from './MajorFortuneSlide';
import { CarouselArrow } from './CarouselArrow';
import { useLocale } from '../../../lib/i18n/locale-context';
import type { MessageKey } from '../../../lib/i18n/messages';

interface DesktopCardCarouselProps {
  reading: Reading;
  theme: MagazineTheme;
}

// 3 張：天生卡 (0)、基本排盤 (1)、大運流年 (2)
const SLIDE_TITLES: MessageKey[] = ['result.slideCard', 'result.slideTable', 'result.slideFortune'];
const SLIDE_COUNT = SLIDE_TITLES.length;
// Swiper 的 loop 搭配置中、寬度 auto 時，3 張不夠它在左右補位（會跳警告、邊緣露白），所以放兩輪共 6 張
const LOOP_SLIDES = [0, 1, 2, 0, 1, 2];

function renderSlide(contentIdx: number, reading: Reading, theme: MagazineTheme) {
  switch (contentIdx) {
    case 0: return <CardSlide reading={reading} theme={theme} />;
    case 1: return <BaziTableSlide reading={reading} theme={theme} />;
    case 2: return <MajorFortuneSlide reading={reading} theme={theme} />;
    default: return null;
  }
}

/** 桌機版結果頁最上面的三張卡：Swiper 無限循環、置中，左右露出半透明的前後張 */
export function DesktopCardCarousel({ reading, theme }: DesktopCardCarouselProps) {
  const { t } = useLocale();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);

  return (
    <div className="hidden md:block relative">
      <CarouselArrow
        direction="prev"
        label={t('result.prevSlide')}
        onClick={() => swiper?.slidePrev()}
        className="absolute left-2 lg:left-6 top-1/2 -translate-y-1/2 z-10"
      />

      <Swiper
        modules={[Keyboard, A11y]}
        onSwiper={setSwiper}
        onSlideChange={(instance) => setSlideIndex(instance.realIndex % SLIDE_COUNT)}
        loop
        centeredSlides
        slidesPerView="auto"
        spaceBetween={24}
        speed={450}
        grabCursor
        // 平板（md～lg）天生卡會變成上下排、比 580px 高，所以 lg 以下每張用自己的高度，外框跟著目前這張變高
        autoHeight
        // 大運、流年那排可以左右捲，手指在上面滑時要捲那一排，不是換頁
        noSwipingSelector=".overflow-x-auto"
        keyboard={{ enabled: true, onlyInViewport: true }}
        className="w-full !py-4"
      >
        {LOOP_SLIDES.map((contentIdx, i) => (
          <SwiperSlide key={i} className="!w-[85%] max-w-[760px]">
            {({ isActive }) => (
              <div
                className={`h-full transition-all duration-300 origin-center ${
                  isActive ? 'opacity-100 scale-100' : 'opacity-40 scale-95 pointer-events-none'
                }`}
              >
                <div className="w-full bg-white border border-[#EAE5DF] rounded-3xl shadow-md p-6 md:p-8 flex flex-col lg:h-[580px] lg:overflow-hidden">
                  <div className="flex-1 flex items-stretch w-full lg:min-h-0">
                    {renderSlide(contentIdx, reading, theme)}
                  </div>
                </div>
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>

      <CarouselArrow
        direction="next"
        label={t('result.nextSlide')}
        onClick={() => swiper?.slideNext()}
        className="absolute right-2 lg:right-6 top-1/2 -translate-y-1/2 z-10"
      />

      <div className="flex flex-col items-center gap-1.5 mt-2">
        <span className="text-xs font-bold tracking-widest text-[#636363] uppercase">{t(SLIDE_TITLES[slideIndex])}</span>
        <div className="flex items-center gap-3 w-full max-w-[240px]">
          <span className="text-[10px] font-mono text-[#6B6159] tracking-widest shrink-0">{slideIndex + 1} / {SLIDE_COUNT}</span>
          <div className="h-1 flex-1 bg-black/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4A4A4A] transition-all duration-300 ease-out"
              style={{ width: `${((slideIndex + 1) / SLIDE_COUNT) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
