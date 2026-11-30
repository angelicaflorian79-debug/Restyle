import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Copy, Download, MapPin, Share2, ShieldCheck } from 'lucide-react';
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
  ServiceModId,
  UploadedReference,
} from '../data/restyleData';
import { ReferenceUploader } from '../components/ReferenceUploader';
import { PaymentMethodsPanel } from '../components/PaymentMethodsPanel';
import { GoogleDrivePanel } from '../components/GoogleDrivePanel';
import {
  buildShareSummaryText,
  buildShareUrl,
  downloadDesignBrief,
} from '../utils/exportQuote';

interface ContactPageProps {
  activeBase: PoloBaseId;
  detailColor: DetailColorId;
  selectedMods: ServiceModId[];
  quote: QuoteSummary;
  paymentMethod: PaymentMethodId;
  onSelectPaymentMethod: (method: PaymentMethodId) => void;
  paymentSchedule: PaymentScheduleId;
  onSelectPaymentSchedule: (schedule: PaymentScheduleId) => void;
  referencePhoto: UploadedReference | null;
  onReferenceChange: (ref: UploadedReference | null) => void;
  currentPoloPhoto: UploadedReference | null;
  onCurrentPoloChange: (ref: UploadedReference | null) => void;
  onNavigate: (page: PageId) => void;
  googleUser: User | null;
  hasDriveToken: boolean;
  isSigningInGoogle: boolean;
  onGoogleSignIn: () => Promise<string | null>;
  onGoogleSignOut: () => Promise<void>;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  activeBase,
  detailColor,
  selectedMods,
  quote,
  paymentMethod,
  onSelectPaymentMethod,
  paymentSchedule,
  onSelectPaymentSchedule,
  referencePhoto,
  onReferenceChange,
  currentPoloPhoto,
  onCurrentPoloChange,
  onNavigate,
  googleUser,
  hasDriveToken,
  isSigningInGoogle,
  onGoogleSignIn,
  onGoogleSignOut,
}) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [district, setDistrict] = useState('');
  const [inquiryType, setInquiryType] = useState('Cotización con boceto y foto referencial');
  const [message, setMessage] = useState('');
  const [step, setStep] = useState<'form' | 'confirm' | 'sent'>('form');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [orderCode] = useState(() => `RST-${Math.floor(1000 + Math.random() * 9000)}`);

  const paymentInfo = PAYMENT_METHODS[paymentMethod];

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) {
      setFormError('Por favor ingresa tu nombre y un correo o número de contacto.');
      return;
    }
    setFormError(null);
    setStep('confirm');
  };

  const handleCopySummary = async () => {
    const summary = buildShareSummaryText(
      activeBase,
      quote,
      referencePhoto,
      detailColor,
      paymentMethod,
      paymentSchedule
    );
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleCopyLink = async () => {
    const url = buildShareUrl('servicios', activeBase, selectedMods, detailColor);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 md:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#52525B]">Atención directa del taller</p>
        <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#18181B] tracking-tight">
          Contacto y pagos
        </h1>
        <p className="mt-2 text-sm md:text-base text-[#52525B]">
          Cuéntanos tu idea, adjunta tu foto referencial, elige tu medio de pago y guarda
          tu ficha directamente en Google Drive si lo deseas.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT: Interactive Form / Confirmation */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E0D8] bg-white p-4 sm:p-6 md:p-8 min-w-0">
          {step === 'sent' ? (
            <div className="py-6 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1E40AF]/10 text-[#1E40AF]">
                <Check className="w-6 h-6" />
              </div>
              <p className="font-mono text-xs text-[#52525B] tabular-nums">
                Código de seguimiento #{orderCode}
              </p>
              <h2 className="font-display text-2xl font-bold text-[#18181B]">
                Mensaje enviado
              </h2>
              <p className="text-sm text-[#52525B] max-w-md mx-auto leading-relaxed">
                Gracias, <span className="font-semibold text-[#18181B]">{name}</span>.
                Recibimos tu solicitud con{' '}
                {referencePhoto
                  ? `tu foto referencial (${referencePhoto.fileName})`
                  : 'tus indicaciones'}{' '}
                y te enviaremos el boceto previo a{' '}
                <span className="font-semibold text-[#18181B]">{contact}</span>. Cuando lo
                apruebes podrás pagar por{' '}
                <span className="font-semibold text-[#18181B]">{paymentInfo.name}</span>.
              </p>

              <div className="pt-4 flex flex-wrap justify-center gap-3">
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
                      customerName: name,
                      customerNotes: message,
                      orderCode,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Descargar comprobante (.html)
                </button>
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="px-4 py-2.5 text-sm font-semibold text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors cursor-pointer"
                >
                  Nueva consulta
                </button>
              </div>
            </div>
          ) : step === 'confirm' ? (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#18181B]">
                ¿Confirmas tu pedido y envío de boceto?
              </h2>
              <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-4 space-y-2 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#52525B]">Nombre:</span>
                  <span className="font-medium text-[#18181B] break-words">{name}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#52525B]">Contacto:</span>
                  <span className="font-medium text-[#18181B] break-all">{contact}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#52525B]">Tipo de consulta:</span>
                  <span className="font-medium text-[#18181B]">{inquiryType}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#52525B]">Paleta elegida:</span>
                  <span className="font-medium text-[#18181B]">
                    {POLO_BASES[activeBase].shortName} · {DETAIL_COLORS[detailColor].name}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#52525B]">Cotización vinculada:</span>
                  <span className="font-mono font-semibold text-[#1E40AF] tabular-nums">
                    {quote.count} cambios · S/{quote.finalTotal}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#52525B]">Medio de pago:</span>
                  <span className="font-medium text-[#18181B]">
                    {paymentInfo.name} (
                    {paymentSchedule === 'mitad' ? '50% / 50%' : '100% al aprobar'})
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#52525B]">Foto referencial:</span>
                  <span className="font-medium text-[#18181B] break-all">
                    {referencePhoto ? referencePhoto.fileName : 'No adjuntada'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setStep('sent')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors cursor-pointer"
                >
                  Confirmar y enviar
                </button>
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="px-5 py-2.5 text-sm font-semibold text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors cursor-pointer"
                >
                  Volver a editar
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleContinue} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#18181B] mb-1.5"
                  >
                    Nombre
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre completo"
                    className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#18181B] mb-1.5"
                  >
                    Correo o WhatsApp
                  </label>
                  <input
                    id="contact-email"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="nombre@correo.com o +51 999..."
                    className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-type"
                    className="block text-xs font-semibold text-[#18181B] mb-1.5"
                  >
                    Tipo de consulta
                  </label>
                  <select
                    id="contact-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                  >
                    <option>Cotización con boceto y foto referencial</option>
                    <option>Confirmación de pedido personalizado</option>
                    <option>Consulta de acabados y telas</option>
                    <option>Pedido múltiple (2 o más polos)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="contact-district"
                    className="block text-xs font-semibold text-[#18181B] mb-1.5"
                  >
                    Distrito / Ciudad (opcional)
                  </label>
                  <input
                    id="contact-district"
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Ej. Miraflores, Lima"
                    className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#E5E0D8]">
                <ReferenceUploader
                  referencePhoto={referencePhoto}
                  onReferenceChange={onReferenceChange}
                  currentPoloPhoto={currentPoloPhoto}
                  onCurrentPoloChange={onCurrentPoloChange}
                  compact
                  onRequestGoogleSignIn={onGoogleSignIn}
                />
              </div>

              <div className="pt-2 border-t border-[#E5E0D8]">
                <PaymentMethodsPanel
                  selectedMethod={paymentMethod}
                  onSelectMethod={onSelectPaymentMethod}
                  schedule={paymentSchedule}
                  onSelectSchedule={onSelectPaymentSchedule}
                  totalAmount={quote.finalTotal}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  Tu idea o mensaje
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Cuéntanos cómo es el polo que quieres transformar, talla aproximada o detalles de tu diseño..."
                  className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-xs text-[#52525B]">
                  Boceto gratis en menos de 24 h · Pagas al aprobar.
                </span>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#18181B] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
                >
                  Solicitar boceto
                </button>
              </div>
            </form>
          )}
        </div>

        {/* RIGHT: Active Quote Summary + Google Drive + Download & Share Hub */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#E5E0D8] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#18181B]">
                Tu diseño actual
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('servicios')}
                className="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
              >
                Editar cambios
              </button>
            </div>

            <p className="mt-1 text-xs text-[#52525B]">
              Polo base: {POLO_BASES[activeBase].name} · Detalles en{' '}
              {DETAIL_COLORS[detailColor].name}
            </p>

            {quote.items.length > 0 ? (
              <ul className="mt-4 divide-y divide-[#E5E0D8] border-y border-[#E5E0D8]">
                {quote.items.map((item) => (
                  <li
                    key={item.id}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <span className="font-medium text-[#18181B]">{item.shortLabel}</span>
                    <span className="font-mono text-[#52525B] tabular-nums">
                      S/{item.price}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 py-3 text-xs text-[#52525B] border-y border-[#E5E0D8]">
                Aún no seleccionaste cambios específicos en el cotizador.
              </p>
            )}

            {quote.savings > 0 && (
              <div className="mt-4 rounded-lg border border-[#1E40AF]/20 bg-[#1E40AF]/[0.04] px-3 py-2 space-y-1 text-xs">
                <div className="flex items-center justify-between text-[#52525B]">
                  <span>Precio regular</span>
                  <span className="font-mono line-through tabular-nums">
                    S/{quote.rawTotal}
                  </span>
                </div>
                <div className="flex items-center justify-between font-semibold text-[#1E40AF]">
                  <span>Descuento aplicado por combo</span>
                  <span className="font-mono tabular-nums">-S/{quote.savings}</span>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <div>
                <span className="block text-xs text-[#1E40AF] font-medium">
                  {quote.savings > 0 ? 'Total con descuento aplicado' : quote.capMessage}
                </span>
                <span className="block text-[11px] text-[#52525B] mt-0.5">
                  Pago: {paymentInfo.name} ·{' '}
                  {paymentSchedule === 'mitad' ? '50% / 50%' : '100%'}
                </span>
              </div>
              <span className="font-mono text-2xl font-bold text-[#18181B] tabular-nums shrink-0">
                S/{quote.finalTotal}
              </span>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E5E0D8] space-y-2">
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
                    customerName: name || undefined,
                    customerNotes: message || undefined,
                  })
                }
                className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Descargar ficha lista para imprimir o enviar
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {copiedLink ? 'Link copiado' : 'Compartir enlace'}
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedSummary ? 'Texto copiado' : 'Copiar resumen'}
                </button>
              </div>
            </div>
          </div>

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
            customerName={name || undefined}
            customerNotes={message || undefined}
          />

          <div className="rounded-2xl border border-[#E5E0D8] bg-[#F2EFE9] p-6 space-y-3 text-xs text-[#3F3F46]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#18181B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18181B]">Taller Restyle · Lima</p>
                <p className="mt-0.5 text-[#52525B]">
                  Recojo y entrega coordinada en Lima Metropolitana o recepción en punto taller
                  de lunes a sábado, 10:00 a 19:00.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 pt-2 border-t border-[#DED8CE]">
              <ShieldCheck className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18181B]">Pagos y garantía de boceto</p>
                <p className="mt-0.5 text-[#52525B]">
                  Aceptamos Yape, Plin, transferencia y tarjeta. Entrega en 5 días hábiles con
                  ajuste gratuito si no queda como el boceto aprobado.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
