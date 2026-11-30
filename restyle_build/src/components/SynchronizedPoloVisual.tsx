import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import {
  DETAIL_COLORS,
  DetailColorId,
  POLO_BASES,
  PoloBaseId,
  ServiceModId,
} from '../data/restyleData';

interface SynchronizedPoloVisualProps {
  baseId: PoloBaseId;
  detailColor?: DetailColorId;
  modIds: ServiceModId[];
  /** Controlled slider position (0 = full Antes, 100 = full Después) */
  position?: number;
  onPositionChange?: (pos: number) => void;
  /** Optional compact mode for grid cards */
  compact?: boolean;
  showQuickButtons?: boolean;
  className?: string;
  altLabel?: string;
}

const STONE_BG_GRADIENT: Record<PoloBaseId, string> = {
  crudo: 'linear-gradient(135deg, #c6c2ba 0%, #bfbbb3 55%, #b8b4ac 100%)',
  carbon: 'linear-gradient(135deg, #d6d4cf 0%, #ceccc6 55%, #c8c5bf 100%)',
  salvia: 'linear-gradient(135deg, #c6c5c0 0%, #bfbeb9 55%, #b8b7b2 100%)',
};

export const SynchronizedPoloVisual: React.FC<SynchronizedPoloVisualProps> = ({
  baseId,
  detailColor = 'indigo',
  modIds,
  position,
  onPositionChange,
  compact = false,
  showQuickButtons = false,
  className = '',
  altLabel,
}) => {
  const [localPos, setLocalPos] = useState(50);
  const [imgError, setImgError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const activePos = position !== undefined ? position : localPos;
  const setPos = (next: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(next)));
    if (onPositionChange) {
      onPositionChange(clamped);
    } else {
      setLocalPos(clamped);
    }
  };

  const base = POLO_BASES[baseId];
  const palette = DETAIL_COLORS[detailColor] || DETAIL_COLORS.indigo;
  const has = (id: ServiceModId) => modIds.includes(id);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(pct);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging.current) {
      isDragging.current = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPos(activePos - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPos(activePos + 5);
    }
  };

  const isDark = baseId === 'carbon';
  const stitchStroke = isDark ? '#EAE6DC' : palette.primaryHex;
  const graphicColor = isDark ? '#F4F1EA' : '#18181B';
  const accentColor = palette.primaryHex;
  const pocketFill = palette.secondaryHex;

  return (
    <div className={`flex flex-col ${className}`}>
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label={`Comparador sincronizado Antes y Después: ${altLabel || base.name}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={activePos}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative w-full aspect-[4/3] overflow-hidden rounded-xl bg-[#D4D0C8] select-none touch-none cursor-ew-resize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
      >
        {/* LAYER 1: ANTES (Base Original Unmodified) */}
        <div className="absolute inset-0 pointer-events-none">
          {!imgError ? (
            <img
              src={base.image}
              alt={altLabel ? `${altLabel} - Antes` : `${base.name} - Antes`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#EAE6DD] text-[#52525B] text-xs">
              {base.name}
            </div>
          )}
        </div>

        {/* LAYER 2: DESPUÉS (100% Pixel-Aligned via clipPath — zero layout shift) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            clipPath: `inset(0 ${100 - activePos}% 0 0)`,
          }}
        >
          {!imgError && (
            <img
              src={base.image}
              alt={altLabel ? `${altLabel} - Después` : `${base.name} - Después`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              style={{
                filter: has('tenido')
                  ? baseId === 'carbon'
                    ? 'contrast(1.06) brightness(1.07) sepia(0.14)'
                    : 'contrast(1.04) saturate(1.12)'
                  : undefined,
              }}
              draggable={false}
            />
          )}

          {/* Mineral dye tonal wash overlay synced to chosen color palette */}
          {has('tenido') && (
            <div
              className="absolute inset-0 mix-blend-multiply opacity-45 transition-all duration-200"
              style={{
                background: palette.washGradient,
              }}
            />
          )}

          {/* Boxy / Crop Cut Transformation */}
          {has('corte') && (
            <>
              <div
                className="absolute left-[25%] right-[25%] top-[73%] bottom-[6%] rounded-b-sm"
                style={{
                  background: STONE_BG_GRADIENT[baseId],
                  boxShadow: 'inset 0 8px 14px -8px rgba(0,0,0,0.28)',
                }}
              />
              <svg
                viewBox="0 0 400 300"
                className="absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <path
                  d="M 111 217 Q 200 220 289 217"
                  fill="none"
                  stroke={isDark ? '#1c1d20' : '#dad5cb'}
                  strokeWidth="4"
                />
                <path
                  d="M 112 214 Q 200 217 288 214"
                  fill="none"
                  stroke={stitchStroke}
                  strokeWidth="1.2"
                  strokeDasharray="3.5 2.5"
                  opacity="0.8"
                />
              </svg>
            </>
          )}

          {/* Precision Vector Textile Craft Overlays */}
          <svg
            viewBox="0 0 400 300"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            {/* Ringer Contrast Collar & Sleeve Cuffs */}
            {has('cuello') && (
              <g>
                <path
                  d="M 167 27 Q 200 62 233 27"
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  opacity="0.92"
                />
                <path
                  d="M 164 25 Q 200 65 236 25"
                  fill="none"
                  stroke={isDark ? '#E4E4E7' : '#FFFFFF'}
                  strokeWidth="1"
                  strokeDasharray="2 2"
                  opacity="0.65"
                />
                <line
                  x1="62"
                  y1="89"
                  x2="94"
                  y2="124"
                  stroke={accentColor}
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                <line
                  x1="338"
                  y1="89"
                  x2="306"
                  y2="124"
                  stroke={accentColor}
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              </g>
            )}

            {/* Central Screenprint Graphic */}
            {has('estampado') && (
              <g transform="translate(200, 126)" opacity={isDark ? 0.92 : 0.88}>
                <circle
                  cx="0"
                  cy="-4"
                  r="27"
                  fill="none"
                  stroke={graphicColor}
                  strokeWidth="2.2"
                />
                <path
                  d="M -18 4 Q -6 -16 4 -2 T 20 -6"
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M -20 11 L 20 11"
                  stroke={graphicColor}
                  strokeWidth="1.6"
                />
                <circle cx="9" cy="-14" r="3.5" fill={accentColor} />
                <text
                  x="0"
                  y="35"
                  textAnchor="middle"
                  fontSize="6.5"
                  fontWeight="700"
                  letterSpacing="2.2"
                  fill={graphicColor}
                  fontFamily="sans-serif"
                >
                  RESTYLE · STUDIO
                </text>
              </g>
            )}

            {/* Woven Textile / Denim Chest Pocket */}
            {has('bolsillo') && (
              <g transform="translate(226, 86)">
                <path
                  d="M 1 2 L 41 2 L 41 37 L 21 47 L 1 37 Z"
                  fill="rgba(0,0,0,0.16)"
                />
                <path
                  d="M 0 0 L 40 0 L 40 35 L 20 45 L 0 35 Z"
                  fill={pocketFill}
                  stroke="rgba(24,24,27,0.45)"
                  strokeWidth="0.9"
                />
                <line
                  x1="1"
                  y1="7"
                  x2="39"
                  y2="7"
                  stroke="#F8FAFC"
                  strokeWidth="1.1"
                  strokeDasharray="2.5 2"
                  opacity="0.85"
                />
                <path
                  d="M 2.5 2.5 L 37.5 2.5 L 37.5 33.5 L 20 42.5 L 2.5 33.5 Z"
                  fill="none"
                  stroke="#F8FAFC"
                  strokeWidth="1"
                  strokeDasharray="2.8 2.2"
                  opacity="0.82"
                />
              </g>
            )}

            {/* Hand Embroidery Botanical / Monogram Detail */}
            {has('bordado') && (
              <g
                transform={
                  has('bolsillo') ? 'translate(148, 97)' : 'translate(240, 102)'
                }
              >
                <path
                  d="M 0 22 Q 4 8 10 -6"
                  fill="none"
                  stroke={isDark ? '#D9F99D' : '#365314'}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 3 12 Q -8 8 -10 1 Q -1 2 3 12 Z"
                  fill={isDark ? '#BEF264' : '#4D7C0F'}
                  opacity="0.9"
                />
                <path
                  d="M 6 4 Q 16 1 18 -7 Q 8 -5 6 4 Z"
                  fill={isDark ? '#BEF264' : '#4D7C0F'}
                  opacity="0.9"
                />
                <circle cx="11" cy="-9" r="3.4" fill={accentColor} />
                <circle cx="11" cy="-9" r="1.2" fill="#FFFFFF" />
              </g>
            )}

            {/* Embroidered / Woven Merrowed Patch */}
            {has('parche') && (
              <g
                transform={
                  has('corte') ? 'translate(146, 178)' : 'translate(146, 212)'
                }
              >
                <rect
                  x="-18"
                  y="-11"
                  width="36"
                  height="22"
                  rx="4"
                  fill="rgba(0,0,0,0.14)"
                  transform="translate(1, 1.5)"
                />
                <rect
                  x="-18"
                  y="-11"
                  width="36"
                  height="22"
                  rx="4"
                  fill="#F7F4EC"
                  stroke={accentColor}
                  strokeWidth="2"
                />
                <rect
                  x="-15"
                  y="-8"
                  width="30"
                  height="16"
                  rx="2.5"
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="0.8"
                  strokeDasharray="2 1.5"
                />
                <text
                  x="0"
                  y="2.5"
                  textAnchor="middle"
                  fontSize="6"
                  fontWeight="700"
                  letterSpacing="1"
                  fill="#18181B"
                  fontFamily="sans-serif"
                >
                  RE*01
                </text>
              </g>
            )}

            {/* Upcycled Offcut Accessory */}
            {has('retazos') && (
              <g transform="translate(334, 236)">
                <ellipse
                  cx="2"
                  cy="4"
                  rx="20"
                  ry="18"
                  fill="rgba(0,0,0,0.14)"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="18"
                  fill={base.swatchHex}
                  stroke={accentColor}
                  strokeWidth="4.2"
                  strokeDasharray="6 2.5"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="8"
                  fill="#C4C1BA"
                  stroke="rgba(0,0,0,0.12)"
                  strokeWidth="1"
                />
              </g>
            )}
          </svg>
        </div>

        {/* SYNCHRONIZED DIVIDER LINE & DRAG HANDLE */}
        <div
          className="absolute inset-y-0 w-px bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.28)] pointer-events-none"
          style={{ left: `${activePos}%` }}
        >
          <div
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full bg-white text-[#18181B] shadow-md border border-black/10 transition-transform duration-150 ${
              compact ? 'w-8 h-8' : 'w-10 h-10'
            }`}
          >
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        <div
          className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-[#18181B]/75 backdrop-blur-xs text-[11px] font-medium text-white pointer-events-none transition-opacity duration-150"
          style={{ opacity: activePos < 16 ? 0.35 : 1 }}
        >
          Después
        </div>
        <div
          className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-[#18181B]/75 backdrop-blur-xs text-[11px] font-medium text-white pointer-events-none transition-opacity duration-150"
          style={{ opacity: activePos > 84 ? 0.35 : 1 }}
        >
          Antes
        </div>
      </div>

      {showQuickButtons && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div
            className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto items-center p-1 rounded-lg bg-[#EFECE5] border border-[#E5E0D8]"
            role="group"
            aria-label="Posiciones rápidas Antes y Después"
          >
            <button
              type="button"
              onClick={() => setPos(0)}
              className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer text-center ${
                activePos <= 5
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Solo Antes
            </button>
            <button
              type="button"
              onClick={() => setPos(50)}
              className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer text-center ${
                activePos > 5 && activePos < 95
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Comparar 50%
            </button>
            <button
              type="button"
              onClick={() => setPos(100)}
              className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer text-center ${
                activePos >= 95
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Solo Después
            </button>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#52525B] ml-auto sm:ml-0">
            {activePos}% transformado
          </span>
        </div>
      )}
    </div>
  );
};
