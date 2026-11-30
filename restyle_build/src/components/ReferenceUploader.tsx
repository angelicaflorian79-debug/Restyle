import React, { useRef, useState } from 'react';
import { FolderOpen, ImagePlus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { REFERENCE_PRESETS, UploadedReference } from '../data/restyleData';
import {
  DriveFileItem,
  downloadDriveImageAsDataUrl,
  getAccessToken,
  listDriveImagesForReference,
} from '../services/googleDrive';

interface ReferenceUploaderProps {
  referencePhoto: UploadedReference | null;
  onReferenceChange: (ref: UploadedReference | null) => void;
  currentPoloPhoto: UploadedReference | null;
  onCurrentPoloChange: (ref: UploadedReference | null) => void;
  compact?: boolean;
  onRequestGoogleSignIn?: () => Promise<string | null>;
}

export const ReferenceUploader: React.FC<ReferenceUploaderProps> = ({
  referencePhoto,
  onReferenceChange,
  currentPoloPhoto,
  onCurrentPoloChange,
  compact = false,
  onRequestGoogleSignIn,
}) => {
  const refInputRef = useRef<HTMLInputElement>(null);
  const poloInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingRef, setIsDraggingRef] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [drivePickerOpen, setDrivePickerOpen] = useState(false);
  const [driveImages, setDriveImages] = useState<DriveFileItem[]>([]);
  const [loadingDrive, setLoadingDrive] = useState(false);

  const readFileAsDataUrl = (
    file: File,
    existingNote: string,
    callback: (result: UploadedReference) => void
  ) => {
    setErrorMsg(null);
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Por favor sube un archivo de imagen válido (JPG, PNG o WEBP).');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setErrorMsg('La imagen pesa más de 6 MB. Prueba con una versión más ligera.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        callback({
          dataUrl: reader.result,
          fileName: file.name,
          note: existingNote,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRefDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingRef(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      readFileAsDataUrl(file, referencePhoto?.note || '', onReferenceChange);
    }
  };

  const handleOpenDrivePicker = async () => {
    setErrorMsg(null);
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      setErrorMsg(
        'Para importar imágenes desde Google Drive abre la web desde el enlace compartido en línea (http/https).'
      );
      return;
    }
    setLoadingDrive(true);
    try {
      let token = await getAccessToken();
      if (!token && onRequestGoogleSignIn) {
        token = await onRequestGoogleSignIn();
      }
      if (!token) {
        setLoadingDrive(false);
        return;
      }
      const images = await listDriveImagesForReference(token);
      setDriveImages(images);
      setDrivePickerOpen(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar imágenes desde Google Drive.'
      );
    } finally {
      setLoadingDrive(false);
    }
  };

  const handleSelectDriveImage = async (file: DriveFileItem) => {
    setLoadingDrive(true);
    setErrorMsg(null);
    try {
      const token = await getAccessToken();
      if (!token) return;
      const dataUrl = await downloadDriveImageAsDataUrl(token, file.id);
      onReferenceChange({
        dataUrl,
        fileName: file.name,
        note: referencePhoto?.note || '',
      });
      setDrivePickerOpen(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al importar imagen de Google Drive.'
      );
    } finally {
      setLoadingDrive(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-2">
          <label className="text-sm font-semibold text-[#18181B]">
            Foto referencial del modelo deseado
          </label>
          <span className="text-xs text-[#52525B]">JPG, PNG o WEBP · Máx. 6 MB</span>
        </div>

        <input
          ref={refInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              readFileAsDataUrl(file, referencePhoto?.note || '', onReferenceChange);
            }
            e.target.value = '';
          }}
        />

        {!referencePhoto ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingRef(true);
            }}
            onDragLeave={() => setIsDraggingRef(false)}
            onDrop={handleRefDrop}
            onClick={() => refInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                refInputRef.current?.click();
              }
            }}
            className={`group rounded-xl border border-dashed transition-colors p-5 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF] ${
              isDraggingRef
                ? 'border-[#1E40AF] bg-[#1E40AF]/5'
                : 'border-[#D4CFC5] bg-white hover:border-[#18181B]/45 hover:bg-[#FAF9F6]'
            }`}
          >
            <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg bg-[#F2EFE9] text-[#18181B]">
              <Upload className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-[#18181B]">
              Arrastra tu foto referencial aquí o haz clic para subirla
            </p>
            <p className="mt-1 text-xs text-[#52525B]">
              Sube un boceto, captura de Pinterest, Instagram o foto del corte y acabados que quieres.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="w-full sm:w-32 aspect-[4/3] rounded-lg overflow-hidden bg-[#F2EFE9] border border-[#E5E0D8] shrink-0">
                <img
                  src={referencePhoto.dataUrl}
                  alt="Foto referencial subida por el cliente"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0 w-full">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#1E40AF]">Referencia adjunta</p>
                    <p className="text-sm font-semibold text-[#18181B] truncate">
                      {referencePhoto.fileName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => refInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#18181B] bg-[#F2EFE9] rounded-md hover:bg-[#E7E3DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Cambiar
                    </button>
                    <button
                      type="button"
                      onClick={() => onReferenceChange(null)}
                      aria-label="Quitar foto referencial"
                      className="inline-flex items-center justify-center p-1.5 text-[#52525B] hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <label className="block mt-3 text-xs font-medium text-[#52525B]">
                  ¿Qué detalle quieres tomar de esta foto?
                </label>
                <input
                  type="text"
                  value={referencePhoto.note}
                  onChange={(e) =>
                    onReferenceChange({
                      ...referencePhoto,
                      note: e.target.value,
                    })
                  }
                  placeholder="Ej. Quiero ese largo boxy y el bolsillo en denim oscuro"
                  className="mt-1 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E40AF] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          {!compact ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#52525B]">O prueba con un ejemplo:</span>
              {REFERENCE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onReferenceChange({
                      dataUrl: preset.dataUrl,
                      fileName: `${preset.label}.svg`,
                      note: preset.note,
                    })
                  }
                  className="text-xs font-medium text-[#1E40AF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}

          {onRequestGoogleSignIn && (
            <button
              type="button"
              onClick={handleOpenDrivePicker}
              disabled={loadingDrive}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] hover:text-[#1E40AF] cursor-pointer whitespace-nowrap"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              {loadingDrive ? 'Cargando Drive...' : 'Elegir desde Google Drive'}
            </button>
          )}
        </div>
      </div>

      {/* Drive Image Picker Modal */}
      {drivePickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Seleccionar imagen de Google Drive"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E5E0D8] bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#18181B]">
                Imágenes en tu Google Drive
              </h3>
              <button
                type="button"
                onClick={() => setDrivePickerOpen(false)}
                aria-label="Cerrar selector de Google Drive"
                className="p-1 text-[#52525B] hover:text-[#18181B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {driveImages.length === 0 ? (
              <p className="text-xs text-[#52525B]">
                No encontramos imágenes recientes en tu Google Drive.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E0D8] max-h-60 overflow-y-auto">
                {driveImages.map((img) => (
                  <li key={img.id}>
                    <button
                      type="button"
                      disabled={loadingDrive}
                      onClick={() => handleSelectDriveImage(img)}
                      className="w-full py-2.5 px-2 text-left text-xs font-medium text-[#18181B] hover:bg-[#FAF9F6] rounded flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate">{img.name}</span>
                      <span className="text-[#1E40AF] shrink-0">Importar</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Optional Secondary Slot: Foto del polo actual del cliente */}
      {!compact && (
        <div className="pt-3 border-t border-[#E5E0D8]">
          <input
            ref={poloInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                readFileAsDataUrl(file, '', onCurrentPoloChange);
              }
              e.target.value = '';
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#18181B]">
                Foto de tu polo actual (opcional)
              </p>
              <p className="text-xs text-[#52525B]">
                Ayuda al taller a evaluar tela, color y estado antes de enviarnos tu prenda.
              </p>
            </div>
            {!currentPoloPhoto ? (
              <button
                type="button"
                onClick={() => poloInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#E5E0D8] rounded-lg hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                Subir foto de mi polo
              </button>
            ) : (
              <div className="flex items-center gap-3 bg-white border border-[#E5E0D8] rounded-lg px-3 py-1.5">
                <img
                  src={currentPoloPhoto.dataUrl}
                  alt="Tu polo actual"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded object-cover"
                />
                <span className="text-xs font-medium text-[#18181B] max-w-[140px] truncate">
                  {currentPoloPhoto.fileName}
                </span>
                <button
                  type="button"
                  onClick={() => onCurrentPoloChange(null)}
                  aria-label="Quitar foto del polo actual"
                  className="p-1 text-[#52525B] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="text-xs font-medium text-red-700" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
};
