import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowRight, Check, Download, Share2, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  DETAIL_COLORS,
  DetailColorId,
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
import { SynchronizedPoloVisual } from './SynchronizedPoloVisual';
import { PaymentMethodsPanel } from './PaymentMethodsPanel';
import { GoogleDrivePanel } from './GoogleDrivePanel';
import { buildShareUrl, downloadDesignBrief } from '../utils/exportQuote';

interface QuoteDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  baseId: PoloBaseId;
  onSelectBase: (base: PoloBaseId) => void;
  detailColor: DetailColorId;
  onSelectDetailColor: (color: DetailColorId) => void;
  selectedMods: ServiceModId[];
  onToggleMod: (id: ServiceModId) => void;
  onClearMods: () => void;
  quote: QuoteSummary;
  paymentMethod: PaymentMethodId;
  onSelectPaymentMethod: (method: PaymentMethodId) => void;
  paymentSchedule: PaymentScheduleId;
  onSelectPaymentSchedule: (schedule: PaymentScheduleId) => void;
  referencePhoto: UploadedReference | null;
  currentPoloPhoto: UploadedReference | null;
  onNavigate: (page: PageId) => void;
  googleUser: User | null;
  hasDriveToken: boolean;
  isSigningInGoogle: boolean;
  onGoogleSignIn: () => Promise<string | null>;
  onGoogleSignOut: () => Promise<void>;
}

export const QuoteDrawer: React.FC<QuoteDrawerProps> = ({
  isOpen,
  onClose,
  baseId,
  onSelectBase,
  detailColor,
  onSelectDetailColor,
  selectedMods,
  onToggleMod,
  onClearMods,
  quote,
  paymentMethod,
  onSelectPaymentMethod,
  paymentSchedule,
  onSelectPaymentSchedule,
  referencePhoto,
  currentPoloPhoto,
  onNavigate,
  googleUser,
  hasDriveToken,
  isSigningInGoogle,
  onGoogleSignIn,
  onGoogleSignOut,
}) => {
  const [confirmStep, setConfirmStep] = useState<'review' | 'confirming' | 'sent'>('review');
  const [copiedLink, setCopiedLink] = useState(false);
  const [orderCode] = useState(() => `RST-${Math.floor(1000 + Math.random() * 9000)}`);

  if (!isOpen) return null;

  const base = POLO_BASES[baseId];
  const colorInfo = DETAIL_COLORS[detailColor];
  const paymentInfo = PAYMENT_METHODS[paymentMethod];

  const handleCopyShare = async () => {
    const shareUrl = buildShareUrl('servicios', baseId, selectedMods, detailColor);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Tu pedido Restyle"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmStep('review');
          onClose();
        }
      }}
    >
      <div className="relative flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl border-l border-[#E5E0D8]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E0D8] px-4 sm:px-6 py-4 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E40AF]/10 text-[#1E40AF] shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-[#18181B] truncate">
                Tu pedido Restyle
              </h2>
              <p className="text-xs text-[#52525B] truncate">
                Base {base.shortName} · Paleta {colorInfo.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmStep('review');
              onClose();
            }}
            aria-label="Cerrar panel de pedido"
            className="p-2 rounded-lg text-[#52525B] hover:bg-[#F2EFE9] hover:text-[#18181B] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          {confirmStep === 'sent' ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 text-center space-y-3">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#1E40AF]/10 text-[#1E40AF]">
                  <Check className="w-5 h-5" />
                </div>
                <p className="font-mono text-xs text-[#52525B] tabular-nums">
                  Solicitud #{orderCode}
                </p>
                <h3 className="text-xl font-semibold text-[#18181B]">Pedido iniciado</h3>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  Preparamos tu boceto previo sin costo. Al aprobarlo podrás pagar por{' '}
                  <strong className="text-[#18181B]">{paymentInfo.name}</strong> (
                  {paymentSchedule === 'mitad' ? '50% inicio y 50% entrega' : '100% al aprobar'}).
                </p>
                <div className="pt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadDesignBrief({
                        baseId,
                        detailColor,
                        paymentMethod,
                        paymentSchedule,
                        quote,
                        referencePhoto,
                        currentPoloPhoto,
                        orderCode,
                      })
                    }
                    className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Descargar ficha de pedido
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmStep('review');
                      onClose();
                      onNavigate('contacto');
                    }}
                    className="w-full px-4 py-2.5 text-sm font-medium text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors cursor-pointer"
                  >
                    Completar datos de envío en Contacto
                  </button>
                </div>
              </div>

              <GoogleDrivePanel
                user={googleUser}
                hasToken={hasDriveToken}
                isSigningIn={isSigningInGoogle}
                onSignIn={onGoogleSignIn}
                onSignOut={onGoogleSignOut}
                baseId={baseId}
                detailColor={detailColor}
                paymentMethod={paymentMethod}
                paymentSchedule={paymentSchedule}
                quote={quote}
                referencePhoto={referencePhoto}
                currentPoloPhoto={currentPoloPhoto}
                compact
              />
            </div>
          ) : (
            <>
              {/* Live Mini Visual Preview */}
              <div className="rounded-xl border border-[#E5E0D8] bg-white p-3 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#18181B]">
                    Vista previa en vivo
                  </span>
                  <span className="font-mono font-semibold text-[#1E40AF] tabular-nums">
                    S/{quote.finalTotal}
                  </span>
                </div>
                <SynchronizedPoloVisual
                  baseId={baseId}
                  detailColor={detailColor}
                  modIds={selectedMods}
                  compact
                  altLabel="Vista previa de tu pedido"
                />

                {/* Base + Color Palette Quick Selectors */}
                <div className="pt-2 border-t border-[#E5E0D8] space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {(Object.keys(POLO_BASES) as PoloBaseId[]).map((id) => {
                      const b = POLO_BASES[id];
                      const active = baseId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onSelectBase(id)}
                          className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1E40AF] bg-[#1E40AF]/[0.06] text-[#18181B]'
                              : 'border-[#E5E0D8] bg-[#FAF9F6] text-[#52525B] hover:text-[#18181B]'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: b.swatchHex }}
                          />
                          <span className="truncate">{b.shortName}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#52525B] truncate">
                      Detalles: {colorInfo.name}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {(Object.keys(DETAIL_COLORS) as DetailColorId[]).map((cid) => {
                        const c = DETAIL_COLORS[cid];
                        const active = detailColor === cid;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => onSelectDetailColor(cid)}
                            title={c.name}
                            aria-label={`Color ${c.name}`}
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
              </div>

              <div className="rounded-xl border border-[#E5E0D8] bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#18181B]">
                    Foto referencial del cliente
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('servicios');
                    }}
                    className="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
                  >
                    {referencePhoto ? 'Editar foto' : 'Subir foto'}
                  </button>
                </div>
                {referencePhoto ? (
                  <div className="mt-2.5 flex items-center gap-3">
                    <img
                      src={referencePhoto.dataUrl}
                      alt="Foto referencial"
                      referrerPolicy="no-referrer"
                      className="w-14 h-11 rounded object-cover border border-[#E5E0D8] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#18181B] truncate">
                        {referencePhoto.fileName}
                      </p>
                      <p className="text-xs text-[#52525B] truncate">
                        {referencePhoto.note || 'Sin nota adicional'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-[#52525B]">
                    Aún no adjuntaste una foto referencial. Puedes subirla en Servicios o Contacto.
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#18181B]">
                    Cambios seleccionados ({quote.count})
                  </span>
                  {selectedMods.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearMods}
                      className="inline-flex items-center gap-1 text-xs text-[#52525B] hover:text-[#18181B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Limpiar
                    </button>
                  )}
                </div>

                <div className="divide-y divide-[#E5E0D8] rounded-xl border border-[#E5E0D8] bg-white overflow-hidden">
                  {SERVICES_CATALOG.map((service) => {
                    const checked = selectedMods.includes(service.id);
                    return (
                      <label
                        key={service.id}
                        className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer transition-colors ${
                          checked ? 'bg-[#1E40AF]/[0.04]' : 'hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleMod(service.id)}
                            className="h-4 w-4 rounded border-[#D4CFC5] text-[#1E40AF] focus:ring-[#1E40AF]"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#18181B] truncate">
                              {service.shortLabel}
                            </p>
                            <p className="text-xs text-[#52525B] truncate">{service.category}</p>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-medium tabular-nums text-[#18181B] shrink-0">
                          S/{service.price}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E0D8] bg-white p-4">
                <PaymentMethodsPanel
                  selectedMethod={paymentMethod}
                  onSelectMethod={onSelectPaymentMethod}
                  schedule={paymentSchedule}
                  onSelectSchedule={onSelectPaymentSchedule}
                  totalAmount={quote.finalTotal}
                  compact
                />
              </div>

              <GoogleDrivePanel
                user={googleUser}
                hasToken={hasDriveToken}
                isSigningIn={isSigningInGoogle}
                onSignIn={onGoogleSignIn}
                onSignOut={onGoogleSignOut}
                baseId={baseId}
                detailColor={detailColor}
                paymentMethod={paymentMethod}
                paymentSchedule={paymentSchedule}
                quote={quote}
                referencePhoto={referencePhoto}
                currentPoloPhoto={currentPoloPhoto}
                compact
              />
            </>
          )}
        </div>

        {/* Footer Totals & Actions */}
        {confirmStep !== 'sent' && (
          <div className="border-t border-[#E5E0D8] bg-white px-4 sm:px-6 py-4 space-y-3">
            {quote.savings > 0 && (
              <div className="rounded-lg border border-[#1E40AF]/20 bg-[#1E40AF]/[0.04] px-3 py-2 space-y-1 text-xs">
                <div className="flex items-center justify-between text-[#52525B]">
                  <span>Precio regular ({quote.count} cambios)</span>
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

            <div className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-[#52525B] truncate">
                  {quote.savings > 0 ? 'Total con descuento' : 'Total estimado'} ·{' '}
                  {paymentInfo.shortName}
                </p>
                <p className="text-xs font-medium text-[#1E40AF] truncate">
                  {quote.capMessage}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-2xl font-bold text-[#18181B] tabular-nums">
                  S/{quote.finalTotal}
                </span>
              </div>
            </div>

            {confirmStep === 'confirming' ? (
              <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-3 space-y-2.5">
                <p className="text-xs font-semibold text-[#18181B]">
                  ¿Confirmas iniciar tu pedido de S/{quote.finalTotal} con pago vía {paymentInfo.name}?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmStep('sent')}
                    className="flex-1 px-3 py-2 text-xs font-medium text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors cursor-pointer"
                  >
                    Sí, iniciar pedido
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmStep('review')}
                    className="px-3 py-2 text-xs font-medium text-[#52525B] bg-white border border-[#E5E0D8] rounded-lg hover:text-[#18181B] transition-colors cursor-pointer"
                  >
                    Volver
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={quote.count === 0}
                  onClick={() => setConfirmStep('confirming')}
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Iniciar pedido y solicitar boceto
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('contacto');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Datos de envío
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {copiedLink ? 'Enlace copiado' : 'Compartir diseño'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
