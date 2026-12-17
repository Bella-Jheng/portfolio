'use client';

import { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import type { Reading } from '../../../types/bazi';
import type { MagazineTheme } from './theme';
import { CardSlide } from './CardSlide';
import { BaziTableSlide } from './BaziTableSlide';
import { MajorFortuneSlide } from './MajorFortuneSlide';
import { PersonalitySummaryCard } from './PersonalitySummaryCard';
import { CarouselArrow } from './CarouselArrow';
import { useLocale } from '../../../lib/i18n/locale-context';
import { TERM_HINT_TOGGLE_EVENT } from '../term-hint/TermHint';

interface MobileCardCarouselProps {
  reading: Reading;
  theme: MagazineTheme;
}

const SLIDE_COUNT = 2; // 基本排盤、大運分析

// 手動切換：點左右箭頭、圓點或用手指滑，不自動輪播（使用者看表格看到一半被換頁很困擾）
export function MobileCardCarousel({ reading, theme }: MobileCardCarouselProps) {
  const { t } = useLocale();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // 名詞說明框開著時先鎖住滑動，不然手指一滑換頁，說明框就對不到原本的名詞
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !swiper) return;
    const onToggle = (event: Event) => {
      swiper.allowTouchMove = !(event as CustomEvent<boolean>).detail;
    };
    el.addEventListener(TERM_HINT_TOGGLE_EVENT, onToggle);
    return () => el.removeEventListener(TERM_HINT_TOGGLE_EVENT, onToggle);
  }, [swiper]);

  return (
    <div className="md:hidden flex flex-col gap-4">
      {/* 天生卡：固定顯示，不參與滑動（跟另外兩張表格高度差太多，放同一個 swiper 會很怪） */}
      <div className="bg-white border border-[#EAE5DF] rounded-3xl shadow-sm p-5">
        <CardSlide reading={reading} theme={theme} mobile />
      </div>

      {/* 命主特質速覽：放在天生卡下面、基本排盤／大運流年上面，先看得懂的白話 */}
      <PersonalitySummaryCard reading={reading} theme={theme} />

      {/* 基本排盤 / 大運分析：使用者通常看不懂，收成小輪播 */}
      <div ref={containerRef}>
        <Swiper
          modules={[A11y]}
          onSwiper={setSwiper}
          onSlideChange={(instance) => setIndex(instance.activeIndex)}
          spaceBetween={8}
          autoHeight
          // 大運、流年那排可以左右捲，手指在上面滑時要捲那一排，不是換頁
          noSwipingSelector=".overflow-x-auto"
          className="w-full"
        >
          <SwiperSlide>
            <div className="bg-white border border-[#EAE5DF] rounded-3xl shadow-sm p-5">
              <BaziTableSlide reading={reading} theme={theme} mobile />
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className="bg-white border border-[#EAE5DF] rounded-3xl shadow-sm p-5">
              <MajorFortuneSlide reading={reading} theme={theme} mobile />
            </div>
          </SwiperSlide>
        </Swiper>

        {/* 左右箭頭 + 圓點 */}
        <div className="flex justify-center items-center gap-4 mt-3">
          <CarouselArrow
            direction="prev"
            size="sm"
            label={t('result.prevSlide')}
            onClick={() => swiper?.slidePrev()}
            disabled={index === 0}
          />
          <div className="flex items-center gap-2">
            {Array.from({ length: SLIDE_COUNT }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => swiper?.slideTo(i)}
                aria-label={t('result.slideN', { n: i + 1 })}
                className={`h-2 rounded-full transition-all ${
                  i === index ? 'w-5 bg-[#4A4A4A]' : 'w-2 bg-[#D8D2C8]'
                }`}
              />
            ))}
          </div>
          <CarouselArrow
            direction="next"
            size="sm"
            label={t('result.nextSlide')}
            onClick={() => swiper?.slideNext()}
            disabled={index === SLIDE_COUNT - 1}
          />
        </div>
      </div>
    </div>
  );
}
