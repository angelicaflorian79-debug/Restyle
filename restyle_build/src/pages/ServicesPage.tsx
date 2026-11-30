import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Banknote,
  BookOpen,
  Check,
  ChevronDown,
  CreditCard,
  Download,
  QrCode,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  DETAIL_COLORS,
  DetailColorId,
  FAQS,
  PAYMENT_METHODS,
  POLO_BASES,
  PageId,
  PaymentMethodId,
  PaymentScheduleId,
  PoloBaseId,
  QuoteSummary,
  SERVICES_CATALOG,
  ServiceModId,
  UploadedReference,
} from '../data/restyleData';
import { SynchronizedPoloVisual } from '../components/SynchronizedPoloVisual';
import { ReferenceUploader } from '../components/ReferenceUploader';
import { PaymentMethodsPanel } from '../components/PaymentMethodsPanel';
import { GoogleDrivePanel } from '../components/GoogleDrivePanel';
import { buildShareUrl, downloadDesignBrief } from '../utils/exportQuote';

interface ServicesPageProps {
  activeBase: PoloBaseId;
  onSelectBase: (base: PoloBaseId) => void;
  detailColor: DetailColorId;
  onSelectDetailColor: (color: DetailColorId) => void;
  selectedMods: ServiceModId[];
  onToggleMod: (id: ServiceModId) => void;
  quote: QuoteSummary;
  paymentMethod: PaymentMethodId;
  onSelectPaymentMethod: (method: PaymentMethodId) => void;
  paymentSchedule: PaymentScheduleId;
  onSelectPaymentSchedule: (schedule: PaymentScheduleId) => void;
  comparePos: number;
  onComparePosChange: (pos: number) => void;
  referencePhoto: UploadedReference | null;
  onReferenceChange: (ref: UploadedReference | null) => void;
  currentPoloPhoto: UploadedReference | null;
  onCurrentPoloChange: (ref: UploadedReference | null) => void;
  onNavigate: (page: PageId) => void;
  onOpenQuoteDrawer: () => void;
  googleUser: User | null;
  hasDriveToken: boolean;
  isSigningInGoogle: boolean;
  onGoogleSignIn: () => Promise<string | null>;
  onGoogleSignOut: () => Promise<void>;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  activeBase,
  onSelectBase,
  detailColor,
  onSelectDetailColor,
  selectedMods,
  onToggleMod,
  quote,
  paymentMethod,
  onSelectPaymentMethod,
  paymentSchedule,
  onSelectPaymentSchedule,
  comparePos,
  onComparePosChange,
  referencePhoto,
  onReferenceChange,
  currentPoloPhoto,
  onCurrentPoloChange,
  onNavigate,
  onOpenQuoteDrawer,
  googleUser,
  hasDriveToken,
  isSigningInGoogle,
  onGoogleSignIn,
  onGoogleSignOut,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = async () => {
    const url = buildShareUrl('servicios', activeBase, selectedMods, detailColor);
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Restyle — Mi cotización de polo personalizado',
          text: `Total estimado S/${quote.finalTotal} (${quote.count} cambios)`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      } catch {
        // ignore clipboard denial
      }
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 md:py-16 space-y-14 md:space-y-16">
      {/* 1. SERVICIOS Y COMBOS CON TOPE */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#52525B]">Tarifas renovadas</p>
            <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#18181B] tracking-tight">
              Servicios y precios
            </h1>
            <p className="mt-2 text-sm md:text-base text-[#52525B]">
              El precio es por cambio desde S/9. Si combinas varios cambios, el total tiene
              tope automático para que diseñes con total libertad.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tutorial')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E40AF] bg-[#1E40AF]/[0.06] rounded-lg hover:bg-[#1E40AF]/12 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Ver tutorial de uso
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-[#E5E0D8] bg-white p-6">
            <h2 className="text-base font-semibold text-[#18181B]">Combos con tope</h2>
            <p className="mt-1 text-xs text-[#52525B]">
              Se aplica automáticamente al marcar cambios en tu cotización.
            </p>

            <table className="mt-4 w-full text-sm border-collapse">
              <tbody>
                <tr className="border-b border-[#E5E0D8]">
                  <td className="py-3 font-medium text-[#18181B]">2 cambios</td>
                  <td className="py-3 text-right font-mono font-bold text-[#18181B] tabular-nums">
                    máximo S/20
                  </td>
                </tr>
                <tr className="border-b border-[#E5E0D8]">
                  <td className="py-3 font-medium text-[#18181B]">3 cambios</td>
                  <td className="py-3 text-right font-mono font-bold text-[#1E40AF] tabular-nums">
                    máximo S/27
                  </td>
                </tr>
                <tr className="border-b border-[#E5E0D8]">
                  <td className="py-3 font-medium text-[#18181B]">Más de 3 cambios</td>
                  <td className="py-3 text-right font-mono font-bold text-[#B45309] tabular-nums">
                    máximo S/30
                  </td>
                </tr>
              </tbody>
            </table>

            <p className="mt-4 text-xs text-[#52525B] leading-relaxed">
              Ejemplo: corte (S/10) + parche (S/13) + estampado (S/16) suman S/39, pero
              pagas <span className="font-semibold text-[#18181B]">S/27</span>. Si agregas un
              cuarto cambio, tu máximo es <span className="font-semibold text-[#18181B]">S/30</span>.
            </p>

            <div className="mt-5 pt-4 border-t border-[#E5E0D8] flex items-start gap-2.5 text-xs text-[#3F3F46]">
              <ShieldCheck className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#18181B]">Entrega en 5 días hábiles.</strong>{' '}
                Ajuste gratuito si tu polo no queda como el boceto que aprobaste.
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#E5E0D8] bg-white p-6">
            <h2 className="text-base font-semibold text-[#18181B]">
              Catálogo de cambios individuales
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0">
              {SERVICES_CATALOG.map((srv) => (
                <div
                  key={srv.id}
                  className="py-3 border-b border-[#E5E0D8] flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#18181B]">{srv.shortLabel}</p>
                    <p className="text-xs text-[#52525B] mt-0.5">{srv.description}</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#18181B] tabular-nums shrink-0">
                    S/{srv.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. ESTUDIO INTERACTIVO */}
      <section
        id="cotizador-estudio"
        className="rounded-2xl border border-[#E5E0D8] bg-white p-6 md:p-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E0D8]">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-[#18181B] tracking-tight">
              Arma tu cotización y sube tu foto referencial
            </h2>
            <p className="mt-1.5 text-sm text-[#52525B]">
              Elige la paleta de colores, marca los cambios para ver el antes y después en
              tiempo real, adjunta tu referencia y guárdalo en tu Google Drive.
            </p>
          </div>
          <span className="font-mono text-xs text-[#1E40AF] font-semibold tabular-nums whitespace-nowrap">
            {quote.count} {quote.count === 1 ? 'cambio activo' : 'cambios activos'} · S/
            {quote.finalTotal}
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT CONTROLS */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[#18181B] mb-2.5">
                  1. Elige el tono base y la paleta de detalles
                </h3>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {(Object.keys(POLO_BASES) as PoloBaseId[]).map((id) => {
                    const base = POLO_BASES[id];
                    const selected = activeBase === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectBase(id)}
                        className={`flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 p-2.5 sm:p-3 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                          selected
                            ? 'border-[#1E40AF] bg-[#1E40AF]/[0.04]'
                            : 'border-[#E5E0D8] bg-[#FAF9F6] hover:bg-[#F2EFE9]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: base.swatchHex }}
                        />
                        <span className="text-xs font-semibold text-[#18181B] truncate">
                          {base.shortName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#52525B] mb-2">
                  Paleta de telas, tintes e hilos ({DETAIL_COLORS[detailColor].name})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(DETAIL_COLORS) as DetailColorId[]).map((cid) => {
                    const c = DETAIL_COLORS[cid];
                    const selected = detailColor === cid;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => onSelectDetailColor(cid)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#18181B] bg-[#FAF9F6]'
                            : 'border-[#E5E0D8] bg-white hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: c.primaryHex }}
                        />
                        <span className="text-xs font-medium text-[#18181B] truncate">
                          {c.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#18181B] mb-3">
                2. Marca los cambios para tu polo
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SERVICES_CATALOG.map((srv) => {
                  const checked = selectedMods.includes(srv.id);
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => onToggleMod(srv.id)}
                      aria-pressed={checked}
                      className={`flex items-start justify-between gap-2 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        checked
                          ? 'border-[#1E40AF] bg-[#1E40AF]/[0.05]'
                          : 'border-[#E5E0D8] bg-white hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`mt-0.5 flex h-4 w-4 items-center justify-center rounded border shrink-0 ${
                            checked
                              ? 'bg-[#1E40AF] border-[#1E40AF] text-white'
                              : 'border-[#D4CFC5] bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#18181B] leading-snug">
                            {srv.shortLabel}
                          </p>
                          <p className="text-[11px] text-[#52525B] mt-0.5 line-clamp-1">
                            {srv.category}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#18181B] tabular-nums shrink-0">
                        S/{srv.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 border-t border-[#E5E0D8]">
              <h3 className="text-sm font-semibold text-[#18181B] mb-3">
                3. Añade tu foto referencial
              </h3>
              <ReferenceUploader
                referencePhoto={referencePhoto}
                onReferenceChange={onReferenceChange}
                currentPoloPhoto={currentPoloPhoto}
                onCurrentPoloChange={onCurrentPoloChange}
                onRequestGoogleSignIn={onGoogleSignIn}
              />
            </div>

            <div className="pt-6 border-t border-[#E5E0D8]">
              <h3 className="text-sm font-semibold text-[#18181B] mb-3">
                4. Elige tu medio y modalidad de pago
              </h3>
              <PaymentMethodsPanel
                selectedMethod={paymentMethod}
                onSelectMethod={onSelectPaymentMethod}
                schedule={paymentSchedule}
                onSelectSchedule={onSelectPaymentSchedule}
                totalAmount={quote.finalTotal}
              />
            </div>
          </div>

          {/* RIGHT STICKY PREVIEW + GOOGLE DRIVE SAVE */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-5">
            <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#18181B]">
                  Vista previa sincronizada Antes / Después
                </span>
                <span className="text-xs text-[#52525B]">
                  {DETAIL_COLORS[detailColor].name}
                </span>
              </div>

              <SynchronizedPoloVisual
                baseId={activeBase}
                detailColor={detailColor}
                modIds={selectedMods}
                position={comparePos}
                onPositionChange={onComparePosChange}
                showQuickButtons
                altLabel="Vista previa personalizada"
              />

              {referencePhoto && (
                <div className="mt-4 pt-4 border-t border-[#E5E0D8] flex items-center gap-3">
                  <img
                    src={referencePhoto.dataUrl}
                    alt="Referencia del cliente"
                    referrerPolicy="no-referrer"
                    className="w-16 h-12 rounded-md object-cover border border-[#E5E0D8] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#1E40AF]">
                      Foto referencial vinculada al boceto
                    </p>
                    <p className="text-xs text-[#52525B] truncate">
                      {referencePhoto.note || referencePhoto.fileName}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Summary & Actions Box */}
            <div className="rounded-xl border border-[#E5E0D8] bg-[#F2EFE9] p-5 space-y-4">
              {quote.savings > 0 && (
                <div className="rounded-lg border border-[#1E40AF]/20 bg-white px-3.5 py-2.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[#52525B]">
                    <span>Precio regular sin tope ({quote.count} cambios)</span>
                    <span className="font-mono line-through tabular-nums">
                      S/{quote.rawTotal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-semibold text-[#1E40AF]">
                    <span>Descuento por combo aplicado</span>
                    <span className="font-mono tabular-nums">-S/{quote.savings}</span>
                  </div>
                </div>
              )}

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#18181B]">
                    {quote.savings > 0
                      ? 'Total final con descuento'
                      : 'Resumen de cotización'}
                  </p>
                  <p className="text-xs text-[#1E40AF] font-medium mt-0.5">
                    {quote.capMessage}
                  </p>
                  <p className="text-xs text-[#52525B] mt-1">
                    Pago seleccionado: {PAYMENT_METHODS[paymentMethod].name} ·{' '}
                    {paymentSchedule === 'mitad' ? '50% inicio / 50% entrega' : '100% al aprobar'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-3xl font-bold text-[#18181B] tabular-nums">
                    S/{quote.finalTotal}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onOpenQuoteDrawer}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Iniciar pedido
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contacto')}
                  className="px-4 py-2.5 text-sm font-semibold text-[#18181B] bg-white border border-[#E5E0D8] rounded-lg hover:bg-[#FAF9F6] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Completar datos de envío
                </button>
              </div>

              <div className="pt-2 border-t border-[#DED8CE] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadDesignBrief({
                      baseId: activeBase,
                      detailColor,
                      paymentMethod,
                      paymentSchedule,
                      quote,
                      referencePhoto,
                      currentPoloPhoto,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] hover:text-[#1E40AF] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar ficha de diseño
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] hover:text-[#1E40AF] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {copiedLink ? 'Enlace copiado al portapapeles' : 'Compartir configuración'}
                </button>
              </div>
            </div>

            {/* GOOGLE DRIVE PANEL */}
            <GoogleDrivePanel
              user={googleUser}
              hasToken={hasDriveToken}
              isSigningIn={isSigningInGoogle}
              onSignIn={onGoogleSignIn}
              onSignOut={onGoogleSignOut}
              baseId={activeBase}
              detailColor={detailColor}
              paymentMethod={paymentMethod}
              paymentSchedule={paymentSchedule}
              quote={quote}
              referencePhoto={referencePhoto}
              currentPoloPhoto={currentPoloPhoto}
            />
          </div>
        </div>
      </section>

      {/* 3. MEDIOS DE PAGO */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-[#F2EFE9] p-6 md:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#52525B]">Pagos claros y sin comisiones</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#18181B] tracking-tight">
            ¿Cómo puedes pagar tu pedido?
          </h2>
          <p className="mt-2 text-sm text-[#52525B]">
            El boceto previo no tiene costo. Solo pagas cuando apruebas el diseño final,
            eligiendo abonar el 50% para iniciar y 50% al recibir, o el 100% en un paso.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
            <QrCode className="w-5 h-5 text-[#1E40AF]" />
            <h3 className="mt-3 text-sm font-semibold text-[#18181B]">Yape</h3>
            <p className="mt-1 text-xs text-[#52525B] leading-relaxed">
              Transferencia instantánea con QR o al número del taller sin recargos.
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
            <Smartphone className="w-5 h-5 text-[#B45309]" />
            <h3 className="mt-3 text-sm font-semibold text-[#18181B]">Plin</h3>
            <p className="mt-1 text-xs text-[#52525B] leading-relaxed">
              Compatible con BBVA, Interbank, Scotiabank y cajas afiliadas al instante.
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
            <Banknote className="w-5 h-5 text-[#3F6212]" />
            <h3 className="mt-3 text-sm font-semibold text-[#18181B]">Transferencia</h3>
            <p className="mt-1 text-xs text-[#52525B] leading-relaxed">
              Cuenta directa BCP y código interbancario CCI para envíos desde cualquier banco.
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
            <CreditCard className="w-5 h-5 text-[#881337]" />
            <h3 className="mt-3 text-sm font-semibold text-[#18181B]">Tarjeta</h3>
            <p className="mt-1 text-xs text-[#52525B] leading-relaxed">
              Link seguro para débito o crédito Visa, Mastercard y Amex sin comisión extra.
            </p>
          </div>
        </div>
      </section>

      {/* 4. PREGUNTAS FRECUENTES */}
      <section className="max-w-3xl">
        <h2 className="font-display text-2xl font-bold text-[#18181B] tracking-tight">
          Preguntas frecuentes
        </h2>
        <div className="mt-6 divide-y divide-[#E5E0D8] border-y border-[#E5E0D8]">
          {FAQS.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <div key={faq.q} className="py-4">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm md:text-base font-semibold text-[#18181B]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#52525B] shrink-0 transition-transform duration-200 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 text-sm text-[#52525B] leading-relaxed pr-6">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
