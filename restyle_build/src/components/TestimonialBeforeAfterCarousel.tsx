import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  CUSTOMER_STORIES,
  DETAIL_COLORS,
  DetailColorId,
  PoloBaseId,
  SERVICES_CATALOG,
  ServiceModId,
  calculateQuote,
} from '../data/restyleData';
import { SynchronizedPoloVisual } from './SynchronizedPoloVisual';

interface TestimonialBeforeAfterCarouselProps {
  comparePos: number;
  onComparePosChange: (pos: number) => void;
  syncAll: boolean;
  onApplyPreset: (
    baseId: PoloBaseId,
    modIds: ServiceModId[],
    detailColor: DetailColorId
  ) => void;
}

export const TestimonialBeforeAfterCarousel: React.FC<
  TestimonialBeforeAfterCarouselProps
> = ({ comparePos, onComparePosChange, syncAll, onApplyPreset }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const total = CUSTOMER_STORIES.length;
  const current = CUSTOMER_STORIES[activeIndex];
  const quote = calculateQuote(current.modIds);
  const colorInfo = DETAIL_COLORS[current.detailColor];

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      className="mx-auto max-w-[1200px] px-4 sm:px-6 py-14 md:py-20"
      aria-label="Carrusel de testimonios con prendas transformadas"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#52525B]">
            Historias reales con comparativa sincronizada
          </p>
          <h2 className="mt-1 font-display text-2xl md:text-3xl font-bold text-[#18181B] tracking-tight">
            Prendas transformadas por nuestros clientes
          </h2>
        </div>

        {/* Carousel Controls */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#52525B] tabular-nums">
            0{activeIndex + 1} / 0{total}
          </span>
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Testimonio anterior"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D8] bg-white text-[#18181B] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente testimonio"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D8] bg-white text-[#18181B] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Main Card */}
      <div className="rounded-2xl border border-[#E5E0D8] bg-white p-4 sm:p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Synchronized Before & After Photo of the Customer's Garment */}
          <div className="lg:col-span-6">
            <SynchronizedPoloVisual
              baseId={current.baseId}
              detailColor={current.detailColor}
              modIds={current.modIds}
              position={syncAll ? comparePos : undefined}
              onPositionChange={syncAll ? onComparePosChange : undefined}
              showQuickButtons
              altLabel={current.garmentLabel}
            />
          </div>

          {/* Right: Customer Testimonial & Before/After Breakdown */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
                <span className="font-semibold text-[#18181B]">
                  {current.garmentLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: colorInfo.primaryHex }}
                  />
                  {colorInfo.name}
                </span>
              </div>

              <blockquote className="mt-4 font-display text-xl md:text-2xl font-medium text-[#18181B] leading-snug">
                “{current.quote}”
              </blockquote>

              <div className="mt-4">
                <p className="text-sm font-semibold text-[#18181B]">{current.name}</p>
                <p className="text-xs text-[#52525B]">{current.context}</p>
              </div>
            </div>

            {/* Structured Antes vs Después Comparison Text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#E5E0D8]">
              <div>
                <p className="text-xs font-semibold text-[#52525B]">Antes</p>
                <p className="mt-1 text-sm text-[#3F3F46] leading-relaxed">
                  {current.beforeSummary}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#1E40AF]">Después</p>
                <p className="mt-1 text-sm text-[#18181B] leading-relaxed">
                  {current.afterSummary}
                </p>
              </div>
            </div>

            {/* Changes applied + Price + CTA */}
            <div className="pt-4 border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#52525B]">
                  {current.modIds
                    .map(
                      (id) =>
                        SERVICES_CATALOG.find((s) => s.id === id)?.shortLabel || id
                    )
                    .join(' · ')}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-lg font-bold text-[#18181B] tabular-nums">
                    Pagó S/{quote.finalTotal}
                  </span>
                  {quote.savings > 0 && (
                    <span className="font-mono text-xs text-[#71717A] line-through tabular-nums">
                      S/{quote.rawTotal}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onApplyPreset(
                    current.baseId,
                    current.modIds,
                    current.detailColor
                  )
                }
                className="px-4 py-2.5 text-xs font-semibold text-white bg-[#18181B] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Usar este diseño como base
              </button>
            </div>
          </div>
        </div>

        {/* Slide Selector Bar */}
        <div className="mt-6 pt-5 border-t border-[#E5E0D8] grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CUSTOMER_STORIES.map((story, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#18181B] bg-[#FAF9F6]'
                    : 'border-transparent hover:bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: DETAIL_COLORS[story.detailColor].primaryHex,
                    }}
                  />
                  <span className="text-xs font-semibold text-[#18181B] truncate">
                    {story.name}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#52525B] truncate">
                  {story.garmentLabel}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
