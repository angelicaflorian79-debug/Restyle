import React, { useMemo, useState } from 'react';
import { Check, Eye, Link2, Scissors, ShoppingBag, X } from 'lucide-react';
import {
  DETAIL_COLORS,
  DetailColorId,
  POLO_BASES,
  PoloBaseId,
  SERVICES_CATALOG,
  ServiceModId,
  TRANSFORMED_PRODUCTS,
  TransformedProduct,
  calculateQuote,
} from '../data/restyleData';
import { SynchronizedPoloVisual } from '../components/SynchronizedPoloVisual';

interface ProductsPageProps {
  comparePos: number;
  onComparePosChange: (pos: number) => void;
  syncAll: boolean;
  onToggleSync: () => void;
  onApplyPreset: (
    baseId: PoloBaseId,
    modIds: ServiceModId[],
    detailColor?: DetailColorId
  ) => void;
  onStartOrderWithPreset: (
    baseId: PoloBaseId,
    modIds: ServiceModId[],
    detailColor?: DetailColorId
  ) => void;
}

type CategoryFilter = 'Todos' | TransformedProduct['category'];
type BaseFilter = 'Todos' | PoloBaseId;

const CATEGORIES: CategoryFilter[] = [
  'Todos',
  'Minimalista',
  'Urbano / Denim',
  'Botánico',
  'Corte Boxy',
];

export const ProductsPage: React.FC<ProductsPageProps> = ({
  comparePos,
  onComparePosChange,
  syncAll,
  onToggleSync,
  onApplyPreset,
  onStartOrderWithPreset,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('Todos');
  const [baseFilter, setBaseFilter] = useState<BaseFilter>('Todos');
  const [colorFilter, setColorFilter] = useState<'Todos' | DetailColorId>('Todos');

  // Interactive Detail Modal state so users can tweak Base, Color & Mods and watch Preview + Price update live
  const [inspected, setInspected] = useState<TransformedProduct | null>(null);
  const [modalBase, setModalBase] = useState<PoloBaseId>('crudo');
  const [modalColor, setModalColor] = useState<DetailColorId>('indigo');
  const [modalMods, setModalMods] = useState<ServiceModId[]>([]);

  const openModal = (product: TransformedProduct) => {
    setInspected(product);
    setModalBase(product.baseId);
    setModalColor(product.detailColor);
    setModalMods(product.modIds);
  };

  const toggleModalMod = (id: ServiceModId) => {
    setModalMods((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredProducts = useMemo(() => {
    return TRANSFORMED_PRODUCTS.filter((p) => {
      const catOk = categoryFilter === 'Todos' || p.category === categoryFilter;
      const baseOk = baseFilter === 'Todos' || p.baseId === baseFilter;
      const colorOk = colorFilter === 'Todos' || p.detailColor === colorFilter;
      return catOk && baseOk && colorOk;
    });
  }, [categoryFilter, baseFilter, colorFilter]);

  const modalQuote = useMemo(() => calculateQuote(modalMods), [modalMods]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 md:py-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5E0D8]">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#52525B]">Catálogo de tienda</p>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#18181B] tracking-tight">
            Polos transformados
          </h1>
          <p className="mt-2 text-sm md:text-base text-[#52525B] max-w-2xl">
            Explora nuestros modelos terminados con comparador sincronizado. Abre cualquier
            diseño para cambiar colores y acabados en vivo o inicia tu pedido directo.
          </p>
        </div>

        {/* Synchronized Master Slider Bar */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 w-full lg:w-[320px] min-w-0 shrink-0">
          <div className="flex items-center justify-between gap-3 mb-2">
            <button
              type="button"
              onClick={onToggleSync}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                syncAll ? 'text-[#1E40AF]' : 'text-[#52525B]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {syncAll ? 'Comparativas sincronizadas' : 'Sincronización desactivada'}
              </span>
            </button>
            <span className="font-mono text-xs tabular-nums text-[#52525B] shrink-0">
              {comparePos}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={comparePos}
            aria-label="Control maestro sincronizado de Antes y Después"
            onChange={(e) => {
              if (!syncAll) onToggleSync();
              onComparePosChange(Number(e.target.value));
            }}
            className="w-full accent-[#1E40AF] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#52525B] mt-1">
            <button
              type="button"
              onClick={() => onComparePosChange(0)}
              className="hover:text-[#18181B] cursor-pointer"
            >
              Antes (0%)
            </button>
            <button
              type="button"
              onClick={() => onComparePosChange(50)}
              className="hover:text-[#18181B] cursor-pointer"
            >
              Mitad (50%)
            </button>
            <button
              type="button"
              onClick={() => onComparePosChange(100)}
              className="hover:text-[#18181B] cursor-pointer"
            >
              Después (100%)
            </button>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EFECE5] w-full sm:w-fit max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#52525B] whitespace-nowrap">Base:</span>
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EFECE5] max-w-full">
              {(['Todos', 'crudo', 'carbon', 'salvia'] as BaseFilter[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBaseFilter(b)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    baseFilter === b
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {b === 'Todos' ? 'Todos' : POLO_BASES[b].shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#52525B] mr-1">Paleta:</span>
            <button
              type="button"
              onClick={() => setColorFilter('Todos')}
              className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                colorFilter === 'Todos'
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#EFECE5] text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Todos
            </button>
            {(Object.keys(DETAIL_COLORS) as DetailColorId[]).map((cid) => {
              const c = DETAIL_COLORS[cid];
              const active = colorFilter === cid;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setColorFilter(active ? 'Todos' : cid)}
                  title={c.name}
                  aria-label={`Filtrar por ${c.name}`}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                    active
                      ? 'scale-110 ring-2 ring-[#18181B] ring-offset-1 border-white'
                      : 'border-black/15 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.primaryHex }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 sm:p-12 text-center">
          <p className="text-base font-semibold text-[#18181B]">
            No hay modelos con esa combinación de filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('Todos');
              setBaseFilter('Todos');
              setColorFilter('Todos');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#18181B] rounded-lg cursor-pointer"
          >
            Mostrar todos los modelos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => {
            const quote = calculateQuote(product.modIds);
            const colorInfo = DETAIL_COLORS[product.detailColor];
            return (
              <article
                key={product.id}
                className="flex flex-col rounded-xl border border-[#E5E0D8] bg-white p-4 transition-transform duration-200 hover:-translate-y-0.5 min-w-0"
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
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#52525B]">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{quote.count} cambios</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: colorInfo.primaryHex }}
                        />
                        {colorInfo.name}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold text-[#18181B]">
                      {product.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed">
                      {product.summary}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E5E0D8] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-lg font-bold text-[#18181B] tabular-nums">
                          S/{quote.finalTotal}
                        </span>
                        {quote.savings > 0 && (
                          <span className="font-mono text-xs text-[#71717A] line-through tabular-nums">
                            S/{quote.rawTotal}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => openModal(product)}
                        aria-label={`Personalizar vista rápida de ${product.title}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] rounded-lg hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Ver y editar
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onApplyPreset(
                            product.baseId,
                            product.modIds,
                            product.detailColor
                          )
                        }
                        className="px-3 py-2 text-xs font-semibold text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Personalizar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onStartOrderWithPreset(
                            product.baseId,
                            product.modIds,
                            product.detailColor
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Iniciar pedido
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Zero-waste Offcuts Strip */}
      <section className="mt-14 rounded-2xl border border-[#E5E0D8] bg-[#F2EFE9] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-[#E5E0D8] text-[#18181B] shrink-0">
            <Scissors className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#18181B]">
              Retazos con propósito: cero desperdicio textil
            </h2>
            <p className="mt-1 text-sm text-[#52525B] leading-relaxed">
              Cuando eliges corte boxy o crop, aprovechamos la tela sobrante de tu propio polo
              para confeccionar scrunchies o mini tarjeteros a juego desde S/9.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onApplyPreset('salvia', ['corte', 'retazos', 'bordado'], 'oliva')
          }
          className="px-4 py-2.5 text-xs font-semibold text-[#18181B] bg-white border border-[#E5E0D8] rounded-lg hover:bg-[#18181B] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Probar modelo con retazos
        </button>
      </section>

      {/* Interactive Product Detail & Live Customizer Modal */}
      {inspected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={inspected.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspected(null);
          }}
        >
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#E5E0D8] bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[#E5E0D8] bg-white">
              <div className="min-w-0 pr-2">
                <span className="text-xs text-[#52525B] block truncate">
                  {inspected.category} · {POLO_BASES[modalBase].shortName} ·{' '}
                  {DETAIL_COLORS[modalColor].name}
                </span>
                <h3 className="text-base sm:text-lg font-semibold text-[#18181B] truncate">
                  {inspected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspected(null)}
                aria-label="Cerrar detalle"
                className="p-2 rounded-lg text-[#52525B] hover:bg-[#F2EFE9] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 sm:p-6">
              <div className="space-y-4">
                <SynchronizedPoloVisual
                  baseId={modalBase}
                  detailColor={modalColor}
                  modIds={modalMods}
                  showQuickButtons
                  altLabel={inspected.title}
                />

                {/* Live Base + Color inside Modal */}
                <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-3 space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {(Object.keys(POLO_BASES) as PoloBaseId[]).map((id) => {
                      const b = POLO_BASES[id];
                      const active = modalBase === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setModalBase(id)}
                          className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                            active
                              ? 'border-[#1E40AF] bg-white text-[#18181B]'
                              : 'border-[#E5E0D8] text-[#52525B]'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: b.swatchHex }}
                          />
                          {b.shortName}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#52525B]">
                      Paleta: {DETAIL_COLORS[modalColor].name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(Object.keys(DETAIL_COLORS) as DetailColorId[]).map((cid) => {
                        const c = DETAIL_COLORS[cid];
                        const active = modalColor === cid;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => setModalColor(cid)}
                            title={c.name}
                            aria-label={`Color ${c.name}`}
                            className={`w-5 h-5 rounded-full border cursor-pointer ${
                              active
                                ? 'scale-110 ring-2 ring-[#18181B] ring-offset-1 border-white'
                                : 'border-black/15'
                            }`}
                            style={{ backgroundColor: c.primaryHex }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between min-w-0">
                <div>
                  <p className="text-sm text-[#3F3F46] leading-relaxed">
                    {inspected.summary}
                  </p>
                  <p className="mt-1.5 text-xs text-[#52525B]">{inspected.craftNote}</p>

                  <h4 className="mt-4 text-xs font-semibold text-[#18181B]">
                    Ajusta los cambios y mira el precio en vivo
                  </h4>
                  <div className="mt-2 divide-y divide-[#E5E0D8] border-y border-[#E5E0D8] max-h-60 overflow-y-auto">
                    {SERVICES_CATALOG.map((srv) => {
                      const active = modalMods.includes(srv.id);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => toggleModalMod(srv.id)}
                          className="w-full py-2 px-1 flex items-center justify-between gap-2 text-xs text-left hover:bg-[#FAF9F6] cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded border shrink-0 ${
                                active
                                  ? 'bg-[#1E40AF] border-[#1E40AF] text-white'
                                  : 'border-[#D4CFC5] bg-white'
                              }`}
                            >
                              {active && <Check className="w-2.5 h-2.5" />}
                            </span>
                            <span className="text-[#18181B] font-medium truncate">
                              {srv.shortLabel}
                            </span>
                          </span>
                          <span className="font-mono text-[#52525B] tabular-nums shrink-0">
                            S/{srv.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E5E0D8] space-y-3">
                  {modalQuote.savings > 0 && (
                    <div className="rounded-lg border border-[#1E40AF]/20 bg-[#1E40AF]/[0.04] px-3 py-2 space-y-1 text-xs">
                      <div className="flex items-center justify-between text-[#52525B]">
                        <span>Precio regular ({modalQuote.count} cambios)</span>
                        <span className="font-mono line-through tabular-nums">
                          S/{modalQuote.rawTotal}
                        </span>
                      </div>
                      <div className="flex items-center justify-between font-semibold text-[#1E40AF]">
                        <span>Descuento combo aplicado</span>
                        <span className="font-mono tabular-nums">-S/{modalQuote.savings}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#1E40AF] font-medium">
                        {modalQuote.capMessage}
                      </p>
                      <p className="text-[11px] text-[#52525B]">
                        {modalQuote.savings > 0
                          ? 'Total final con descuento'
                          : `${modalQuote.count} ${modalQuote.count === 1 ? 'cambio' : 'cambios'} seleccionados`}
                      </p>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-2xl font-bold text-[#18181B] tabular-nums">
                        S/{modalQuote.finalTotal}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={modalQuote.count === 0}
                      onClick={() => {
                        onStartOrderWithPreset(modalBase, modalMods, modalColor);
                        setInspected(null);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Iniciar pedido
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPreset(modalBase, modalMods, modalColor);
                        setInspected(null);
                      }}
                      className="px-4 py-2.5 text-xs font-semibold text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Subir foto referencial
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
