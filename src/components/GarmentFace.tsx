import React from 'react';
import { CROP, SHEET_URLS, SheetView } from '../data/dresses';

interface GarmentFaceProps {
  k: number;
  view: SheetView;
  scale: number;
  colorFilter?: string;
  colorHex?: string;
  className?: string;
  style?: React.CSSProperties;
  centered?: boolean;
  sheetsFailed?: boolean;
}

/**
 * Renders a garment directly from the transparent studio product sheets at exact scale `s`
 * (px per sheet px), with an elegant hanger silhouette SVG fallback if sheets fail offline.
 */
export const GarmentFace: React.FC<GarmentFaceProps> = ({
  k,
  view,
  scale,
  colorFilter,
  colorHex = '#8A7B6A',
  className = '',
  style,
  centered = false,
  sheetsFailed = false,
}) => {
  const [y, h, hookX] = CROP[view][k] || CROP[view][0];
  const width = 340 * scale;
  const height = (h + 6) * scale;

  if (sheetsFailed) {
    return (
      <div
        className={className}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          left: centered ? '50%' : `${-170 * scale}px`,
          transform: centered ? 'translateX(-50%)' : undefined,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          ...style,
        }}
      >
        <svg
          viewBox="0 0 180 420"
          style={{ width: '100%', height: '100%' }}
          aria-hidden="true"
        >
          {/* Brass hook */}
          <path
            d="M90 6 C98 6 102 14 96 22 C92 27 90 30 90 38"
            fill="none"
            stroke="#B99B67"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Wooden hanger */}
          <path
            d="M90 38 L42 62 C36 65 38 72 45 72 L135 72 C142 72 144 65 138 62 Z"
            fill="#4B3424"
          />
          {/* Couture dress silhouette */}
          <path
            d={
              view === 'side'
                ? 'M82 68 L98 68 L108 165 L122 396 C100 404 78 404 62 396 L72 165 Z'
                : 'M62 68 L118 68 L108 158 L142 396 C112 408 68 408 38 396 L72 158 Z'
            }
            fill={colorHex}
            opacity="0.92"
          />
          <path
            d="M84 68 L96 68 L94 398 L82 398 Z"
            fill="rgba(255,255,255,0.14)"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        left: centered ? undefined : `${-170 * scale}px`,
        backgroundImage: `url("${SHEET_URLS[view]}")`,
        backgroundSize: `${1360 * scale}px auto`,
        backgroundPosition: `${-(hookX - 170) * scale}px ${-y * scale}px`,
        backgroundRepeat: 'no-repeat',
        filter: colorFilter || undefined,
        ...style,
      }}
    />
  );
};
