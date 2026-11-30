import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Palette,
  QrCode,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Upload,
} from 'lucide-react';
import {
  DETAIL_COLORS,
  DetailColorId,
  POLO_BASES,
  PageId,
  PoloBaseId,
  ServiceModId,
  calculateQuote,
} from '../data/restyleData';
import { SynchronizedPoloVisual } from '../components/SynchronizedPoloVisual';

interface TutorialPageProps {
  onNavigate: (page: PageId) => void;
  onStartOrder: () => void;
}

const DEMO_MODS: { id: ServiceModId; label: string; price: number }[] = [
  { id: 'corte', label: 'Corte boxy', price: 10 },
  { id: 'bolsillo', label: 'Bolsillo', price: 9 },
  { id: 'bordado', label: 'Bordado', price: 14 },
  { id: 'estampado', label: 'Estampado', price: 16 },
];

export const TutorialPage: React.FC<TutorialPageProps> = ({
  onNavigate,
  onStartOrder,
}) => {
  const [demoBase, setDemoBase] = useState<PoloBaseId>('crudo');
  const [demoColor, setDemoColor] = useState<DetailColorId>('indigo');
  const [demoMods, setDemoMods] = useState<ServiceModId[]>(['corte', 'bolsillo']);
  const [demoPos, setDemoPos] = useState(50);

  const toggleDemoMod = (id: ServiceModId) => {
    setDemoMods((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const demoQuote = calculateQuote(demoMods);

  return (
    <div className="mx-auto max-w-[1100px] px-4 sm:px-6 py-10 md:py-14 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E0D8]">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#18181B] mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a Inicio
          </button>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#18181B] tracking-tight">
            Tutorial de uso
          </h1>
          <p className="mt-1.5 text-sm md:text-base text-[#52525B]">
            Aprende en 4 pasos visuales cómo diseñar, cotizar y pedir tu polo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('servicios')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ir al personalizador
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* INTERACTIVE PLAYGROUND STEP 1 & 2 */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-4 sm:p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#18181B] font-mono text-xs font-bold text-white shrink-0 tabular-nums">
                01
              </span>
              <div>
                <h2 className="text-lg font-semibold text-[#18181B] flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#1E40AF]" />
                  Prueba tocar los colores y cambios
                </h2>
                <p className="mt-1 text-sm text-[#52525B]">
                  Cada opción que marques actualiza la imagen y el precio al instante.
                </p>
              </div>
            </div>

            {/* Interactive Practice Controls */}
            <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-4 space-y-4">
              <div>
                <span className="block text-xs font-semibold text-[#18181B] mb-2">
                  Tono del polo
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(POLO_BASES) as PoloBaseId[]).map((id) => {
                    const base = POLO_BASES[id];
                    const active = demoBase === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setDemoBase(id)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border text-xs font-medium cursor-pointer ${
                          active
                            ? 'border-[#1E40AF] bg-white text-[#18181B]'
                            : 'border-[#E5E0D8] text-[#52525B]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: base.swatchHex }}
                        />
                        {base.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#18181B]">
                  Color ({DETAIL_COLORS[demoColor].name})
                </span>
                <div className="flex items-center gap-1.5">
                  {(Object.keys(DETAIL_COLORS) as DetailColorId[]).map((cid) => {
                    const c = DETAIL_COLORS[cid];
                    const active = demoColor === cid;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setDemoColor(cid)}
                        aria-label={`Probar color ${c.name}`}
                        className={`w-6 h-6 rounded-full border cursor-pointer ${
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

              <div className="grid grid-cols-2 gap-2">
                {DEMO_MODS.map((m) => {
                  const checked = demoMods.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleDemoMod(m.id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                        checked
                          ? 'border-[#1E40AF] bg-white text-[#18181B]'
                          : 'border-[#E5E0D8] text-[#52525B]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border shrink-0 ${
                            checked
                              ? 'bg-[#1E40AF] border-[#1E40AF] text-white'
                              : 'border-[#D4CFC5] bg-white'
                          }`}
                        >
                          {checked && <Check className="w-2.5 h-2.5" />}
                        </span>
                        <span className="truncate">{m.label}</span>
                      </span>
                      <span className="font-mono text-[11px] tabular-nums">
                        S/{m.price}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#E5E0D8] flex items-center justify-between text-xs">
                <span className="text-[#1E40AF] font-medium">{demoQuote.capMessage}</span>
                <span className="font-mono text-base font-bold text-[#18181B] tabular-nums">
                  Total: S/{demoQuote.finalTotal}
                </span>
              </div>
            </div>
          </div>

          {/* Step 2 Interactive Slider */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E40AF] font-mono text-xs font-bold text-white shrink-0 tabular-nums">
                02
              </span>
              <div>
                <h2 className="text-lg font-semibold text-[#18181B] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#1E40AF]" />
                  Desliza para comparar Antes / Después
                </h2>
                <p className="mt-1 text-sm text-[#52525B]">
                  Mueve la barra central o usa los botones rápidos debajo de la foto.
                </p>
              </div>
            </div>

            <SynchronizedPoloVisual
              baseId={demoBase}
              detailColor={demoColor}
              modIds={demoMods}
              position={demoPos}
              onPositionChange={setDemoPos}
              showQuickButtons
              altLabel="Práctica de comparador"
            />
          </div>
        </div>
      </section>

      {/* STEP 3 & STEP 4: SIMPLE VISUAL CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Step 3: Upload Reference Photo */}
        <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#18181B] font-mono text-xs font-bold text-white shrink-0 tabular-nums">
                03
              </span>
              <div>
                <h2 className="text-lg font-semibold text-[#18181B]">
                  Sube tu foto referencial
                </h2>
                <p className="mt-1 text-sm text-[#52525B]">
                  Puedes subir una captura de Pinterest, Instagram o un dibujo tuyo.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-[#1E40AF]/45 bg-[#1E40AF]/[0.03] p-5 text-center space-y-2">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-[#E5E0D8] text-[#1E40AF]">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-[#18181B]">
                Foto modelo + nota corta
              </p>
              <p className="text-xs text-[#52525B]">
                Ejemplo: “Quiero este largo boxy y el bolsillo en denim oscuro”.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('servicios')}
            className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Probar subir foto en Servicios
          </button>
        </section>

        {/* Step 4: Price Caps & Payments */}
        <section className="rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#18181B] font-mono text-xs font-bold text-white shrink-0 tabular-nums">
                04
              </span>
              <div>
                <h2 className="text-lg font-semibold text-[#18181B]">
                  Topes de precio y pagos
                </h2>
                <p className="mt-1 text-sm text-[#52525B]">
                  El boceto previo es gratis. Solo pagas cuando apruebas el diseño.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-3">
                <p className="text-[11px] text-[#52525B]">2 cambios</p>
                <p className="font-mono text-base font-bold text-[#18181B] tabular-nums">
                  máx. S/20
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-3">
                <p className="text-[11px] text-[#52525B]">3 cambios</p>
                <p className="font-mono text-base font-bold text-[#1E40AF] tabular-nums">
                  máx. S/27
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-3">
                <p className="text-[11px] text-[#52525B]">4+ cambios</p>
                <p className="font-mono text-base font-bold text-[#B45309] tabular-nums">
                  máx. S/30
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] px-3 py-2">
                <QrCode className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                <span className="font-medium text-[#18181B]">Yape</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] px-3 py-2">
                <Smartphone className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                <span className="font-medium text-[#18181B]">Plin</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] px-3 py-2">
                <Banknote className="w-3.5 h-3.5 text-[#3F6212] shrink-0" />
                <span className="font-medium text-[#18181B]">Banco</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] px-3 py-2">
                <CreditCard className="w-3.5 h-3.5 text-[#881337] shrink-0" />
                <span className="font-medium text-[#18181B]">Tarjeta</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartOrder}
            className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            Iniciar pedido ahora
          </button>
        </section>
      </div>
    </div>
  );
};
