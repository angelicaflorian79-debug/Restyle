import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DetailColorId,
  PaymentMethodId,
  PaymentScheduleId,
  PoloBaseId,
  QuoteSummary,
  UploadedReference,
  DETAIL_COLORS,
  PAYMENT_METHODS,
  POLO_BASES,
} from '../data/restyleData';

export const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.activity',
  'https://www.googleapis.com/auth/drive.activity.readonly',
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.apps.readonly',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.install',
  'https://www.googleapis.com/auth/drive.meet.readonly',
  'https://www.googleapis.com/auth/drive.metadata',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
  'https://www.googleapis.com/auth/drive.photos.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.scripts',
] as const;

const isOfflineFileProtocol =
  typeof window !== 'undefined' && window.location.protocol === 'file:';

let auth: ReturnType<typeof getAuth> | null = null;
const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));

if (!isOfflineFileProtocol) {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
  } catch {
    auth = null;
  }
}

// In-memory token cache (never stored in localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  if (!auth) {
    onAuthFailure?.();
    return () => {};
  }
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  if (!auth) {
    throw new Error(
      'Para conectar con Google Drive abre la web desde el enlace compartido en línea (http/https).'
    );
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('No se pudo obtener el token de acceso de Google.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const getCurrentGoogleUser = (): User | null => {
  return auth?.currentUser ?? null;
};

export const logoutGoogle = async (): Promise<void> => {
  if (auth) {
    await auth.signOut();
  }
  cachedAccessToken = null;
};

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  modifiedTime?: string;
}

const FOLDER_NAME = 'Restyle — Mis Diseños';

async function driveFetch(url: string, token: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (res.status === 401) {
      cachedAccessToken = null;
      throw new Error('Tu sesión de Google Drive expiró. Vuelve a iniciar sesión.');
    }
    throw new Error(`Error de Google Drive (${res.status}): ${errText || res.statusText}`);
  }
  return res;
}

export async function ensureRestyleFolder(token: string): Promise<string> {
  const query = encodeURIComponent(
    `name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`
  );
  const searchRes = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)&spaces=drive`,
    token
  );
  const searchData = (await searchRes.json()) as { files?: { id: string; name: string }[] };
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  const createRes = await driveFetch(
    'https://www.googleapis.com/drive/v3/files?fields=id',
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    }
  );
  const created = (await createRes.json()) as { id: string };
  return created.id;
}

async function uploadMultipartFile(params: {
  token: string;
  fileName: string;
  mimeType: string;
  content: Blob;
  folderId: string;
}): Promise<DriveFileItem> {
  const { token, fileName, mimeType, content, folderId } = params;
  const metadata = {
    name: fileName,
    mimeType,
    parents: [folderId],
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', content);

  const res = await driveFetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,modifiedTime',
    token,
    {
      method: 'POST',
      body: form,
    }
  );
  return (await res.json()) as DriveFileItem;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildDesignBriefHtml(params: {
  baseId: PoloBaseId;
  detailColor: DetailColorId;
  paymentMethod: PaymentMethodId;
  paymentSchedule: PaymentScheduleId;
  quote: QuoteSummary;
  referencePhoto: UploadedReference | null;
  currentPoloPhoto: UploadedReference | null;
  customerName?: string;
  customerNotes?: string;
  orderCode?: string;
}): string {
  const {
    baseId,
    detailColor,
    paymentMethod,
    paymentSchedule,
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

  return `<!doctype html>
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
}

async function dataUrlToBlob(dataUrl: string): Promise<{ blob: Blob; mimeType: string }> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return { blob, mimeType: blob.type || 'image/png' };
}

export async function saveRestylePackageToDrive(params: {
  token: string;
  baseId: PoloBaseId;
  detailColor: DetailColorId;
  paymentMethod: PaymentMethodId;
  paymentSchedule: PaymentScheduleId;
  quote: QuoteSummary;
  referencePhoto: UploadedReference | null;
  currentPoloPhoto: UploadedReference | null;
  customerName?: string;
  customerNotes?: string;
  orderCode?: string;
}): Promise<{ briefFile: DriveFileItem; uploadedImages: DriveFileItem[] }> {
  const { token, referencePhoto, currentPoloPhoto, ...rest } = params;
  const folderId = await ensureRestyleFolder(token);
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

  const html = buildDesignBriefHtml({
    ...rest,
    referencePhoto,
    currentPoloPhoto,
  });

  const briefFile = await uploadMultipartFile({
    token,
    fileName: `Restyle-Ficha-${POLO_BASES[rest.baseId].shortName}-${stamp}.html`,
    mimeType: 'text/html',
    content: new Blob([html], { type: 'text/html;charset=utf-8' }),
    folderId,
  });

  const uploadedImages: DriveFileItem[] = [];

  if (referencePhoto) {
    const { blob, mimeType } = await dataUrlToBlob(referencePhoto.dataUrl);
    const imgFile = await uploadMultipartFile({
      token,
      fileName: `Referencia-${stamp}-${referencePhoto.fileName}`,
      mimeType,
      content: blob,
      folderId,
    });
    uploadedImages.push(imgFile);
  }

  if (currentPoloPhoto) {
    const { blob, mimeType } = await dataUrlToBlob(currentPoloPhoto.dataUrl);
    const imgFile = await uploadMultipartFile({
      token,
      fileName: `PoloActual-${stamp}-${currentPoloPhoto.fileName}`,
      mimeType,
      content: blob,
      folderId,
    });
    uploadedImages.push(imgFile);
  }

  return { briefFile, uploadedImages };
}

export async function listRestyleDriveFiles(token: string): Promise<DriveFileItem[]> {
  const folderId = await ensureRestyleFolder(token);
  const q = encodeURIComponent(`'${folderId}' in parents and trashed=false`);
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime desc&pageSize=12&fields=files(id,name,mimeType,webViewLink,modifiedTime)`,
    token
  );
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files || [];
}

export async function listDriveImagesForReference(
  token: string
): Promise<DriveFileItem[]> {
  const q = encodeURIComponent(`mimeType contains 'image/' and trashed=false`);
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime desc&pageSize=12&fields=files(id,name,mimeType,webViewLink,modifiedTime)`,
    token
  );
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files || [];
}

export async function downloadDriveImageAsDataUrl(
  token: string,
  fileId: string
): Promise<string> {
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    token
  );
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer la imagen de Google Drive.'));
      }
    };
    reader.onerror = () => reject(new Error('Error al convertir imagen de Drive.'));
    reader.readAsDataURL(blob);
  });
}

export async function deleteDriveFile(token: string, fileId: string): Promise<void> {
  await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    token,
    { method: 'DELETE' }
  );
}
