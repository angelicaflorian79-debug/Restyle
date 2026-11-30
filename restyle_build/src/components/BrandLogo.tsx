import React from 'react';
import { BRAND_SLOGAN } from '../data/restyleData';

interface BrandLogoProps {
  showSlogan?: boolean;
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  showSlogan = false,
  size = 'md',
}) => {
  const iconDim = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10';
  const titleSize = size === 'sm' ? 'text-xl' : 'text-2xl sm:text-[26px]';

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0">
      {/* Custom Tailor Stitch & Needle Monogram */}
      <div
        className={`${iconDim} relative flex items-center justify-center rounded-xl bg-[#18181B] text-white shadow-xs shrink-0 overflow-hidden`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <rect
            x="2.5"
            y="2.5"
            width="31"
            height="31"
            rx="7"
            fill="none"
            stroke="#1E40AF"
            strokeWidth="1.25"
            strokeDasharray="3.5 2.5"
            opacity="0.9"
          />
          <path
            d="M11.5 25.5 V10.5 H19.2 C22.5 10.5 24.4 12.2 24.4 14.9 C24.4 17.3 22.8 18.8 20.1 19.3 L25 25.5"
            fill="none"
            stroke="#FAF9F6"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 19.3 H19"
            fill="none"
            stroke="#FAF9F6"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="26.5" cy="9.5" r="2.2" fill="#3B82F6" />
        </svg>
      </div>

      <div className="min-w-0 leading-none">
        <span
          className={`block font-display ${titleSize} font-bold tracking-[-0.03em] text-[#18181B]`}
        >
          Re<em className="italic text-[#1E40AF] font-bold">style</em>
        </span>
        {showSlogan && (
          <span className="mt-1 block text-[11px] font-medium text-[#52525B] truncate">
            {BRAND_SLOGAN}
          </span>
        )}
      </div>
    </div>
  );
};
