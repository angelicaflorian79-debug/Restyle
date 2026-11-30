import React from 'react';
import { ArrowRight, BookOpen, Link2, ShoppingBag } from 'lucide-react';
import {
  BRAND_SLOGAN,
  DETAIL_COLORS,
  DetailColorId,
  HERO_TRANSFORMED_IMAGE,
  PageId,
  PoloBaseId,
  ServiceModId,
  TRANSFORMED_PRODUCTS,
  calculateQuote,
} from '../data/restyleData';
import { SynchronizedPoloVisual } from '../components/SynchronizedPoloVisual';
import { TestimonialBeforeAfterCarousel } from '../components/TestimonialBeforeAfterCarousel';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onStartOrder: () => void;
  comparePos: number;
  onComparePosChange: (pos: number) => void;
  syncAll: boolean;
  onToggleSync: () => void;
  onApplyPreset: (
    baseId: PoloBaseId,
    modIds: ServiceModId[],
    detailColor?: DetailColorId
  ) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onStartOrder,
  comparePos,
  onComparePosChange,
  syncAll,
  onToggleSync,
  onApplyPreset,
}) => {
  const featuredProducts = TRANSFORMED_PRODUCTS.slice(0, 3);

  return (
    <div>
      {/* 1. HERO LOOKBOOK: SLOGAN + ATTRACTIVE TRANSFORMED GARMENT */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 pb-12 md:pt-14 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT: Slogan, Headline & Clear CTAs */}
          <div className="lg:col-span-6 space-y-6 min-w-0">
            <div>
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#1E40AF]">
                {BRAND_SLOGAN}
              </p>
              <h1
                className="mt-3 font-display font-bold text-[#18181B] tracking-[-0.025em] leading-[1.06]"
                style={{
                  fontSize: 'clamp(2.1rem, 4vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Tu polo de siempre, convertido en una pieza única
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#52525B] leading-relaxed max-w-lg">
                Corte boxy, bolsillos denim, bordados y estampados hechos a medida desde S/9.
                Boceto previo gratis y entrega en 5 días hábiles.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={onStartOrder}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap cursor-pointer shadow-xs"
              >
                <ShoppingBag className="w-4 h-4" />
                Iniciar pedido
              </button>
              <button
                type="button"
                onClick={() => onNavigate('servicios')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#18181B] bg-white border border-[#E5E0D8] rounded-lg hover:bg-[#F2EFE9] transition-colors whitespace-nowrap cursor-pointer"
              >
                Personalizar mi polo
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tutorial')}
                className="inline-flex items-center justify-center sm:justify-start gap-1.5 px-2 py-2 text-xs sm:text-sm font-semibold text-[#52525B] hover:text-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                Ver tutorial de uso
              </button>
            </div>

            <div className="pt-5 border-t border-[#E5E0D8] grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-mono text-sm font-bold text-[#18181B] tabular-nums">
                  Desde S/9
                </p>
                <p className="text-[#52525B] mt-0.5">Descuentos en combos</p>
              </div>
              <div>
                <p className="font-mono text-sm font-bold text-[#18181B] tabular-nums">
                  &lt; 24 h
                </p>
                <p className="text-[#52525B] mt-0.5">Boceto digital gratis</p>
              </div>
              <div>
                <p className="font-mono text-sm font-bold text-[#18181B] tabular-nums">
                  5 días
                </p>
                <p className="text-[#52525B] mt-0.5">Entrega garantizada</p>
              </div>
            </div>
          </div>

          {/* RIGHT: Attractive Transformed Garment Showcase */}
          <div className="lg:col-span-6 min-w-0">
            <div className="rounded-2xl border border-[#E5E0D8] bg-white p-3 sm:p-4 shadow-xs">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#EFECE5]">
                <img
                  src={HERO_TRANSFORMED_IMAGE}
                  alt="Polo transformado en estudio Restyle con corte boxy, bolsillo denim y bordado botánico"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-3 pt-3 border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#18181B] truncate">
                    Modelo Destacado · Boxy Denim + Bordado
                  </p>
                  <p className="text-[11px] text-[#52525B]">
                    Corte boxy + bolsillo denim + bordado + parche · 4 cambios
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="block font-mono text-[11px] text-[#71717A] line-through tabular-nums">
                      S/46
                    </span>
                    <span className="font-mono text-base font-bold text-[#1E40AF] tabular-nums">
                      S/30 c/ desc.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onApplyPreset('crudo', ['corte', 'bolsillo', 'bordado', 'parche'], 'indigo')
                    }
                    className="px-3 py-2 text-xs font-semibold text-white bg-[#18181B] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Probar diseño
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Didactic Tutorial Callout Bar */}
        <div className="mt-10 rounded-2xl border border-[#E5E0D8] bg-white p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#18181B]">
              ¿Es tu primera vez personalizando un polo?
            </p>
            <p className="mt-0.5 text-xs sm:text-sm text-[#52525B]">
              Mira el paso a paso visual: comparador, foto referencial, descuentos en combo y pagos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tutorial')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#18181B] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Tutorial de uso
          </button>
        </div>
      </section>

      {/* 2. TESTIMONIOS CON COMPARATIVA ANTES / DESPUÉS */}
      <TestimonialBeforeAfterCarousel
        comparePos={comparePos}
        onComparePosChange={onComparePosChange}
        syncAll={syncAll}
        onApplyPreset={(b, m, c) => onApplyPreset(b, m, c)}
      />

      {/* 3. COLECCIÓN DESTACADA */}
      <section className="border-t border-[#E5E0D8] bg-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#18181B] tracking-tight">
                Colección destacada
              </h2>
              <p className="mt-1.5 text-sm text-[#52525B]">
                Modelos listos para personalizar al instante.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onToggleSync}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  syncAll
                    ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                    : 'bg-white text-[#18181B] border-[#E5E0D8] hover:bg-[#F2EFE9]'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                {syncAll ? 'Comparativas sincronizadas' : 'Sincronizar comparativas'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('productos')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#18181B] hover:text-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ver catálogo completo
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProducts.map((product) => {
              const prodQuote = calculateQuote(product.modIds);
              return (
                <article
                  key={product.id}
                  className="flex flex-col rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-4 transition-transform duration-200 hover:-translate-y-0.5 min-w-0"
                >
                  <SynchronizedPoloVisual
                    baseId={product.baseId}
                    detailColor={product.detailColor}
                    modIds={product.modIds}
                    position={syncAll ? comparePos : undefined}
                    onPositionChange={syncAll ? onComparePosChange : undefined}
                    compact
                    altLabel={product.title}
                  />

                  <div className="mt-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#52525B]">
                        <span>{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{DETAIL_COLORS[product.detailColor].name}</span>
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-[#18181B]">
                        {product.title}
                      </h3>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-base font-bold text-[#18181B] tabular-nums">
                            S/{prodQuote.finalTotal}
                          </span>
                          {prodQuote.savings > 0 && (
                            <span className="font-mono text-xs text-[#71717A] line-through tabular-nums">
                              S/{prodQuote.rawTotal}
                            </span>
                          )}
                        </div>
                        {prodQuote.savings > 0 && (
                          <span className="block text-[11px] font-medium text-[#1E40AF]">
                            Ahorro S/{prodQuote.savings} (desc. combo)
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onApplyPreset(
                            product.baseId,
                            product.modIds,
                            product.detailColor
                          )
                        }
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#18181B] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Personalizar
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
