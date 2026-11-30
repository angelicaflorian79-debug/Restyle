import React, { useState } from 'react';
import { Banknote, Check, Copy, CreditCard, QrCode, Smartphone } from 'lucide-react';
import {
  PAYMENT_METHODS,
  PaymentMethodId,
  PaymentScheduleId,
} from '../data/restyleData';

interface PaymentMethodsPanelProps {
  selectedMethod: PaymentMethodId;
  onSelectMethod: (method: PaymentMethodId) => void;
  schedule: PaymentScheduleId;
  onSelectSchedule: (schedule: PaymentScheduleId) => void;
  totalAmount: number;
  compact?: boolean;
}

function getMethodIcon(id: PaymentMethodId) {
  switch (id) {
    case 'yape':
      return <QrCode className="w-4 h-4" />;
    case 'plin':
      return <Smartphone className="w-4 h-4" />;
    case 'transferencia':
      return <Banknote className="w-4 h-4" />;
    case 'tarjeta':
      return <CreditCard className="w-4 h-4" />;
  }
}

export const PaymentMethodsPanel: React.FC<PaymentMethodsPanelProps> = ({
  selectedMethod,
  onSelectMethod,
  schedule,
  onSelectSchedule,
  totalAmount,
  compact = false,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeInfo = PAYMENT_METHODS[selectedMethod];
  const dueNow = schedule === 'mitad' ? Number((totalAmount / 2).toFixed(2)) : totalAmount;
  const dueOnDelivery =
    schedule === 'mitad' ? Number((totalAmount - dueNow).toFixed(2)) : 0;

  const formatSoles = (val: number) =>
    Number.isInteger(val) ? `S/${val}` : `S/${val.toFixed(2)}`;

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      {/* Selector de método de pago */}
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-[#18181B]">
            Medio de pago preferido
          </span>
          <span className="text-[11px] text-[#52525B]">Sin recargos adicionales</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(PAYMENT_METHODS) as PaymentMethodId[]).map((id) => {
            const m = PAYMENT_METHODS[id];
            const active = selectedMethod === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectMethod(id)}
                aria-pressed={active}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#1E40AF] bg-[#1E40AF] text-white'
                    : 'border-[#E5E0D8] bg-white text-[#18181B] hover:bg-[#FAF9F6]'
                }`}
              >
                {getMethodIcon(id)}
                <span>{m.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Modalidad de pago (50/50 vs 100%) */}
      <div>
        <span className="block text-xs font-semibold text-[#18181B] mb-2">
          ¿Cómo prefieres pagar al aprobar tu boceto?
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelectSchedule('mitad')}
            aria-pressed={schedule === 'mitad'}
            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
              schedule === 'mitad'
                ? 'border-[#18181B] bg-[#FAF9F6]'
                : 'border-[#E5E0D8] bg-white hover:bg-[#FAF9F6]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#18181B]">
                50% al aprobar · 50% entrega
              </span>
              {schedule === 'mitad' && <Check className="w-3.5 h-3.5 text-[#1E40AF]" />}
            </div>
            {totalAmount > 0 && (
              <p className="mt-1 font-mono text-[11px] text-[#52525B] tabular-nums">
                Inicio {formatSoles(dueNow)} · Entrega {formatSoles(dueOnDelivery)}
              </p>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectSchedule('completo')}
            aria-pressed={schedule === 'completo'}
            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
              schedule === 'completo'
                ? 'border-[#18181B] bg-[#FAF9F6]'
                : 'border-[#E5E0D8] bg-white hover:bg-[#FAF9F6]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#18181B]">
                100% al aprobar boceto
              </span>
              {schedule === 'completo' && <Check className="w-3.5 h-3.5 text-[#1E40AF]" />}
            </div>
            {totalAmount > 0 && (
              <p className="mt-1 font-mono text-[11px] text-[#52525B] tabular-nums">
                Pago único de {formatSoles(totalAmount)}
              </p>
            )}
          </button>
        </div>
      </div>

      {/* Instrucciones dinámicas del medio elegido */}
      <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#1E40AF] font-semibold">
            {getMethodIcon(selectedMethod)}
            <span>{activeInfo.instructionTitle}</span>
          </div>
          <p className="text-xs text-[#3F3F46] leading-relaxed">
            {activeInfo.instructionDetail}
          </p>
          {!compact && (
            <p className="text-[11px] text-[#52525B]">
              {activeInfo.timing} · {activeInfo.feeNote}
            </p>
          )}
        </div>

        {activeInfo.copyValue && (
          <button
            type="button"
            onClick={() => handleCopy(activeInfo.id, activeInfo.copyValue!)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#18181B] bg-white border border-[#E5E0D8] rounded-lg hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedId === activeInfo.id ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1E40AF]" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                {activeInfo.copyLabel || 'Copiar dato'}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
