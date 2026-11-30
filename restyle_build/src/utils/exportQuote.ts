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

export function buildShareUrl(
  page: PageId,
  baseId: PoloBaseId,
  modIds: ServiceModId[],
  detailColor: DetailColorId = 'indigo'
): string {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('page', page);
    url.searchParams.set('base', baseId);
    url.searchParams.set('color', detailColor);
    if (modIds.length > 0) {
      url.searchParams.set('mods', modIds.join(','));
    } else {
      url.searchParams.delete('mods');
    }
    url.hash = page;
    return url.toString();
  } catch {
    return `#${page}`;
  }
}

export function buildShareSummaryText(
  baseId: PoloBaseId,
  quote: QuoteSummary,
  referencePhoto: UploadedReference | null,
  detailColor: DetailColorId = 'indigo',
  paymentMethod: PaymentMethodId = 'yape',
  paymentSchedule: PaymentScheduleId = 'mitad'
): string {
  const base = POLO_BASES[baseId];
  const color = DETAIL_COLORS[detailColor];
  const payment = PAYMENT_METHODS[paymentMethod];
  const scheduleLabel =
    paymentSchedule === 'mitad'
      ? '50% al aprobar boceto · 50% contra entrega'
      : '100% al aprobar boceto';
  const lines = [
    'Restyle — Mi ficha de diseño personalizado',
    `Polo base: ${base.name}`,
    `Paleta de detalles: ${color.name}`,
    quote.items.length > 0
      ? `Cambios (${quote.count}): ${quote.items.map((i) => `${i.shortLabel} (S/${i.price})`).join(', ')}`
      : 'Cambios: Por definir en taller',
    `Total estimado: S/${quote.finalTotal}${quote.savings > 0 ? ` (Ahorro por tope: S/${quote.savings})` : ''}`,
    `Pago elegido: ${payment.name} (${scheduleLabel})`,
    referencePhoto
      ? `Foto referencial: ${referencePhoto.fileName}${referencePhoto.note ? ` — "${referencePhoto.note}"` : ''}`
      : 'Foto referencial: Sin adjuntar',
    'Entrega estimada: 5 días hábiles · Ajuste gratuito garantizado.',
  ];
  return lines.join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadDesignBrief(params: {
  baseId: PoloBaseId;
  detailColor?: DetailColorId;
  paymentMethod?: PaymentMethodId;
  paymentSchedule?: PaymentScheduleId;
  quote: QuoteSummary;
  referencePhoto: UploadedReference | null;
  currentPoloPhoto: UploadedReference | null;
  customerName?: string;
  customerNotes?: string;
  orderCode?: string;
}) {
  const {
    baseId,
    detailColor = 'indigo',
    paymentMethod = 'yape',
    paymentSchedule = 'mitad',
    quote,
    referencePhoto,
    currentPoloPhoto,
    customerName,
    customerNotes,
    orderCode,
  } = params;
  const base = POLO_BASES[baseId];
  const color = DETAIL_COLORS[detailColor];
  const payment = PAYMENT_METHODS[paymentMethod];
  const scheduleLabel =
    paymentSchedule === 'mitad'
      ? '50% al aprobar boceto · 50% contra entrega'
      : '100% al aprobar boceto';
  const dateStr = new Date().toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const rowsHtml =
    quote.items.length > 0
      ? quote.items
          .map(
            (item) => `
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #e5e0d8;font-weight:600;">${escapeHtml(item.name)}</td>
            <td style="padding:10px 0;border-bottom:1px solid #e5e0d8;color:#52525b;">${escapeHtml(item.category)}</td>
            <td style="padding:10px 0;border-bottom:1px solid #e5e0d8;text-align:right;font-family:monospace;">S/${item.price}</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="3" style="padding:12px 0;color:#52525b;">Sin cambios seleccionados aún.</td></tr>`;

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Restyle — Ficha de Diseño ${escapeHtml(orderCode || '')}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background:#FAF9F6; color:#18181B; margin:0; padding:32px; }
    .sheet { max-width: 780px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E0D8; border-radius:16px; padding:32px; }
    .header { display:flex; justify-content:space-between; align-items:flex-end; border-bottom:1px solid #E5E0D8; padding-bottom:18px; margin-bottom:24px; }
    .brand { font-size:28px; font-weight:700; letter-spacing:-0.02em; }
    .meta { font-size:13px; color:#52525B; text-align:right; }
    h2 { font-size:16px; margin:24px 0 10px; }
    table { width:100%; border-collapse:collapse; font-size:14px; }
    .total-box { margin-top:16px; padding:16px; background:#F2EFE9; border-radius:12px; display:flex; justify-content:space-between; align-items:center; }
    .pay-box { margin-top:12px; padding:14px 16px; border:1px solid #E5E0D8; border-radius:12px; font-size:13px; color:#3F3F46; line-height:1.5; }
    .photos { display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:16px; margin-top:12px; }
    .photo-card { border:1px solid #E5E0D8; border-radius:12px; padding:12px; background:#FAF9F6; }
    .photo-card img { width:100%; max-height:240px; object-fit:cover; border-radius:8px; display:block; }
    .note { margin-top:8px; font-size:13px; color:#3F3F46; }
    .footer { margin-top:28px; padding-top:16px; border-top:1px solid #E5E0D8; font-size:12px; color:#52525B; display:flex; justify-content:space-between; }
    @media print { body { background:#fff; padding:0; } .sheet { border:none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">Re<em>style</em></div>
        <div style="font-size:13px;color:#52525B;margin-top:4px;">Ficha de Diseño & Cotización a Medida</div>
      </div>
      <div class="meta">
        ${orderCode ? `<div><strong>Código:</strong> ${escapeHtml(orderCode)}</div>` : ''}
        <div><strong>Fecha:</strong> ${escapeHtml(dateStr)}</div>
        ${customerName ? `<div><strong>Cliente:</strong> ${escapeHtml(customerName)}</div>` : ''}
      </div>
    </div>

    <div style="font-size:14px;color:#3F3F46;line-height:1.6;">
      <div><strong>Polo base:</strong> ${escapeHtml(base.name)} (${escapeHtml(base.fabricNote)})</div>
      <div><strong>Paleta de detalles e hilos:</strong> ${escapeHtml(color.name)}</div>
    </div>

    <h2>Detalle de cambios seleccionados</h2>
    <table>
      <thead>
        <tr style="text-align:left;font-size:12px;color:#52525B;border-bottom:1px solid #E5E0D8;">
          <th style="padding-bottom:8px;">Servicio</th>
          <th style="padding-bottom:8px;">Tipo</th>
          <th style="padding-bottom:8px;text-align:right;">Tarifa</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="total-box">
      <div>
        <div style="font-weight:600;font-size:15px;">Total final con política de tope</div>
        <div style="font-size:13px;color:#52525B;">${escapeHtml(quote.capMessage)}</div>
      </div>
      <div style="text-align:right;">
        ${
          quote.savings > 0
            ? `<div style="font-size:12px;color:#52525B;text-decoration:line-through;">S/${quote.rawTotal}</div>`
            : ''
        }
        <div style="font-size:24px;font-weight:700;font-family:monospace;color:#1E40AF;">S/${quote.finalTotal}</div>
      </div>
    </div>

    <div class="pay-box">
      <div><strong>Medio de pago seleccionado:</strong> ${escapeHtml(payment.name)} · ${escapeHtml(scheduleLabel)}</div>
      <div style="color:#52525B;margin-top:4px;">${escapeHtml(payment.instructionDetail)}</div>
    </div>

    ${
      referencePhoto || currentPoloPhoto
        ? `<h2>Material visual adjunto</h2>
           <div class="photos">
             ${
               referencePhoto
                 ? `<div class="photo-card">
                      <div style="font-size:12px;font-weight:600;margin-bottom:8px;">Foto referencial del modelo deseado</div>
                      <img src="${referencePhoto.dataUrl}" alt="Foto referencial" />
                      <div class="note">${escapeHtml(referencePhoto.fileName)}${referencePhoto.note ? ` — "${escapeHtml(referencePhoto.note)}"` : ''}</div>
                    </div>`
                 : ''
             }
             ${
               currentPoloPhoto
                 ? `<div class="photo-card">
                      <div style="font-size:12px;font-weight:600;margin-bottom:8px;">Foto del polo actual</div>
                      <img src="${currentPoloPhoto.dataUrl}" alt="Polo actual" />
                      <div class="note">${escapeHtml(currentPoloPhoto.fileName)}</div>
                    </div>`
                 : ''
             }
           </div>`
        : ''
    }

    ${
      customerNotes
        ? `<h2>Notas adicionales</h2><p style="font-size:14px;color:#3F3F46;line-height:1.5;">${escapeHtml(customerNotes)}</p>`
        : ''
    }

    <div class="footer">
      <span>Entrega estimada: 5 días hábiles desde aprobación de boceto.</span>
      <span>Ajuste gratuito garantizado · Restyle Estudio</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `restyle-ficha-${orderCode ? orderCode.toLowerCase() : 'diseno'}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

