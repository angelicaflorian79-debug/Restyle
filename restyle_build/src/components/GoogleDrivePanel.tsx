import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  ExternalLink,
  FolderUp,
  LogOut,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  DetailColorId,
  PaymentMethodId,
  PaymentScheduleId,
  PoloBaseId,
  QuoteSummary,
  UploadedReference,
} from '../data/restyleData';
import {
  DriveFileItem,
  deleteDriveFile,
  getAccessToken,
  listRestyleDriveFiles,
  saveRestylePackageToDrive,
} from '../services/googleDrive';

interface GoogleDrivePanelProps {
  user: User | null;
  hasToken: boolean;
  isSigningIn: boolean;
  onSignIn: () => Promise<string | null>;
  onSignOut: () => Promise<void>;
  baseId: PoloBaseId;
  detailColor: DetailColorId;
  paymentMethod: PaymentMethodId;
  paymentSchedule: PaymentScheduleId;
  quote: QuoteSummary;
  referencePhoto: UploadedReference | null;
  currentPoloPhoto: UploadedReference | null;
  customerName?: string;
  customerNotes?: string;
  compact?: boolean;
}

export const GoogleSignInButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}> = ({ onClick, disabled = false, label = 'Sign in with Google' }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-[#747775]/40 bg-white text-[#1F1F1F] text-sm font-medium shadow-xs hover:bg-[#F8FAFD] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
  >
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="w-4 h-4 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
    <span>{disabled ? 'Conectando...' : label}</span>
  </button>
);

export const GoogleDrivePanel: React.FC<GoogleDrivePanelProps> = ({
  user,
  hasToken,
  isSigningIn,
  onSignIn,
  onSignOut,
  baseId,
  detailColor,
  paymentMethod,
  paymentSchedule,
  quote,
  referencePhoto,
  currentPoloPhoto,
  customerName,
  customerNotes,
  compact = false,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [savedBrief, setSavedBrief] = useState<DriveFileItem | null>(null);
  const [savedImagesCount, setSavedImagesCount] = useState(0);
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [filesLoaded, setFilesLoaded] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<DriveFileItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSaveToDrive = async () => {
    setErrorMsg(null);
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      setErrorMsg(
        'Para conectar con Google Drive abre la web desde el enlace compartido en línea (http/https).'
      );
      return;
    }
    setIsSaving(true);
    try {
      let token = await getAccessToken();
      if (!token) {
        token = await onSignIn();
      }
      if (!token) {
        setIsSaving(false);
        return;
      }

      const result = await saveRestylePackageToDrive({
        token,
        baseId,
        detailColor,
        paymentMethod,
        paymentSchedule,
        quote,
        referencePhoto,
        currentPoloPhoto,
        customerName,
        customerNotes,
      });

      setSavedBrief(result.briefFile);
      setSavedImagesCount(result.uploadedImages.length);

      const updated = await listRestyleDriveFiles(token);
      setDriveFiles(updated);
      setFilesLoaded(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar en Google Drive. Intenta nuevamente.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRefreshFiles = async () => {
    setErrorMsg(null);
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      setErrorMsg(
        'Para conectar con Google Drive abre la web desde el enlace compartido en línea (http/https).'
      );
      return;
    }
    setIsLoadingFiles(true);
    try {
      let token = await getAccessToken();
      if (!token) {
        token = await onSignIn();
      }
      if (!token) return;
      const files = await listRestyleDriveFiles(token);
      setDriveFiles(files);
      setFilesLoaded(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al consultar Google Drive.'
      );
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setErrorMsg(null);
    try {
      const token = await getAccessToken();
      if (!token) {
        setErrorMsg('Inicia sesión con Google para eliminar el archivo.');
        return;
      }
      await deleteDriveFile(token, pendingDelete.id);
      setDriveFiles((prev) => prev.filter((f) => f.id !== pendingDelete.id));
      if (savedBrief?.id === pendingDelete.id) {
        setSavedBrief(null);
      }
      setPendingDelete(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo eliminar el archivo.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#18181B]">
            Guardar en tu Google Drive
          </p>
          <p className="text-[11px] text-[#52525B]">
            {hasToken && user
              ? `Conectado como ${user.email || user.displayName}`
              : 'Envía tu ficha de diseño y fotos referenciales a tu carpeta en Drive.'}
          </p>
        </div>

        {hasToken && user && (
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
          >
            <LogOut className="w-3 h-3" />
            Salir
          </button>
        )}
      </div>

      {!hasToken ? (
        <div className="flex flex-wrap items-center gap-3">
          <GoogleSignInButton
            onClick={() => {
              setErrorMsg(null);
              if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
                setErrorMsg(
                  'Para conectar con Google Drive abre la web desde el enlace compartido en línea (http/https).'
                );
                return;
              }
              void onSignIn();
            }}
            disabled={isSigningIn}
            label="Sign in with Google"
          />
          <span className="text-[11px] text-[#52525B]">
            Acceso privado solo cuando tú decidas guardar o cargar imágenes.
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveToDrive}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FolderUp className="w-4 h-4" />
              {isSaving ? 'Enviando a Google Drive...' : 'Enviar diseño a mi Google Drive'}
            </button>

            {!compact && (
              <button
                type="button"
                onClick={handleRefreshFiles}
                disabled={isLoadingFiles}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                Ver carpeta
              </button>
            )}
          </div>

          {savedBrief && (
            <div className="rounded-lg border border-[#1E40AF]/25 bg-[#1E40AF]/[0.04] p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Check className="w-4 h-4 text-[#1E40AF] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#18181B] truncate">
                    Guardado en “Restyle — Mis Diseños”
                  </p>
                  <p className="text-[11px] text-[#52525B] truncate">
                    {savedBrief.name}
                    {savedImagesCount > 0
                      ? ` + ${savedImagesCount} imagen(es) adjunta(s)`
                      : ''}
                  </p>
                </div>
              </div>
              {savedBrief.webViewLink && (
                <a
                  href={savedBrief.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF] hover:underline whitespace-nowrap shrink-0"
                >
                  Abrir en Drive
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          {!compact && filesLoaded && (
            <div className="pt-2 border-t border-[#E5E0D8]">
              <p className="text-[11px] font-semibold text-[#52525B] mb-2">
                Archivos en tu carpeta “Restyle — Mis Diseños”
              </p>
              {driveFiles.length === 0 ? (
                <p className="text-xs text-[#52525B]">
                  Aún no tienes diseños guardados en esta carpeta.
                </p>
              ) : (
                <ul className="divide-y divide-[#E5E0D8] max-h-44 overflow-y-auto">
                  {driveFiles.map((file) => (
                    <li
                      key={file.id}
                      className="py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-[#18181B] truncate">{file.name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#1E40AF] hover:underline inline-flex items-center gap-1"
                          >
                            Ver
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setPendingDelete(file)}
                          aria-label={`Eliminar ${file.name} de Google Drive`}
                          className="p-1 text-[#52525B] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <p className="text-xs font-medium text-red-700" role="alert">
          {errorMsg}
        </p>
      )}

      {/* Explicit Confirmation Modal for Deleting a File from Google Drive */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar eliminación en Google Drive"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#E5E0D8] bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-[#18181B]">
              ¿Eliminar archivo de Google Drive?
            </h3>
            <p className="text-xs text-[#52525B] leading-relaxed">
              Se eliminará permanentemente{' '}
              <strong className="text-[#18181B]">{pendingDelete.name}</strong> de tu
              Google Drive. Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPendingDelete(null)}
                className="px-3.5 py-2 text-xs font-medium text-[#18181B] bg-[#F2EFE9] rounded-lg hover:bg-[#E7E3DA] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-50 cursor-pointer"
              >
                {isDeleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
