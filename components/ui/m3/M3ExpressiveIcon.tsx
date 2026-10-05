import React, { ReactNode } from 'react';

export type M3ShapeKey = 
  | 'arch'        // Curved arch squircle (Row 1)
  | 'clover'      // 4-petal flower / clover (Row 2)
  | 'scallop8'    // 8-petal scalloped rosette badge (Row 3 & 7)
  | 'pebble'      // Smooth tilted oval pebble (Row 4)
  | 'sparkle'     // 4-point concave star (Row 5)
  | 'flower5'     // 5-petal flower (Row 6)
  | 'flower45'    // 4-petal rotated flower
  | 'scallop12'   // 12-lobed sunflower rosette
  | 'star6'       // 6-point star flower
  | 'diamond'     // Soft curved diamond
  | 'shield'      // Soft heraldic shield
  | 'flower3';    // 3-lobed trefoil blossom

export const SHAPE_KEYS: M3ShapeKey[] = [
  'arch',
  'clover',
  'scallop8',
  'pebble',
  'sparkle',
  'flower5',
  'scallop12',
  'star6',
  'diamond',
  'shield',
  'flower3',
  'flower45'
];

// Mathematical SVG paths normalized in a 48x48 viewport
const SVG_SHAPES: Record<M3ShapeKey, string> = {
  // 1. Arch Squircle (Organic curved waist squircle)
  arch: "M 24 3 C 32 3, 39 7, 42 12 C 43.5 17, 41 21, 41 24 C 41 27, 43.5 31, 42 36 C 39 41, 32 45, 24 45 C 16 45, 9 41, 6 36 C 4.5 31, 7 27, 7 24 C 7 21, 4.5 17, 6 12 C 9 7, 16 3, 24 3 Z",
  
  // 2. 4-Petal Clover / Cloud (Smooth 4 circular lobes)
  clover: "M 24 3 C 30.5 3, 34.5 7.5, 34.5 14 C 41 14, 45 18, 45 24 C 45 30, 41 34, 34.5 34 C 34.5 40.5, 30.5 45, 24 45 C 17.5 45, 13.5 40.5, 13.5 34 C 7 34, 3 30, 3 24 C 3 18, 7 14, 13.5 14 C 13.5 7.5, 17.5 3, 24 3 Z",
  
  // 3. 8-Petal Scallop Rosette (Sunburst flower badge)
  scallop8: "M 24.00 2.00 C 26.36 2.00, 28.49 5.83, 31.08 6.91 C 33.67 7.98, 37.89 6.77, 39.56 8.44 C 41.23 10.11, 40.02 14.33, 41.09 16.92 C 42.17 19.51, 46.00 21.64, 46.00 24.00 C 46.00 26.36, 42.17 28.49, 41.09 31.08 C 40.02 33.67, 41.23 37.89, 39.56 39.56 C 37.89 41.23, 33.67 40.02, 31.08 41.09 C 28.49 42.17, 26.36 46.00, 24.00 46.00 C 21.64 46.00, 19.51 42.17, 16.92 41.09 C 14.33 40.02, 10.11 41.23, 8.44 39.56 C 6.77 37.89, 7.98 33.67, 6.91 31.08 C 5.83 28.49, 2.00 26.36, 2.00 24.00 C 2.00 21.64, 5.83 19.51, 6.91 16.92 C 7.98 14.33, 6.77 10.11, 8.44 8.44 C 10.11 6.77, 14.33 7.98, 16.92 6.91 C 19.51 5.83, 21.64 2.00, 24.00 2.00 Z",
  
  // 4. Smooth Pebble (Soft tilted pebble)
  pebble: "M 24 3.5 C 35 3.5, 44.5 11, 44.5 24 C 44.5 37, 34 44.5, 22 44.5 C 11 44.5, 3.5 35, 3.5 24 C 3.5 12, 13 3.5, 24 3.5 Z",
  
  // 5. 4-Point Concave Sparkle Star
  sparkle: "M 24 3 C 27 3, 31 13, 35 17 C 39 21, 45 22, 45 24 C 45 26, 39 27, 35 31 C 31 35, 27 45, 24 45 C 21 45, 17 35, 13 31 C 9 27, 3 26, 3 24 C 3 22, 9 21, 13 17 C 17 13, 21 3, 24 3 Z",
  
  // 6. 5-Petal Flower
  flower5: "M 24.00 2.00 C 26.94 2.00, 29.33 9.33, 32.82 11.86 C 36.30 14.40, 44.02 14.41, 44.92 17.20 C 45.83 20.00, 39.60 24.54, 38.27 28.64 C 36.93 32.73, 39.31 40.07, 36.93 41.80 C 34.55 43.53, 28.31 39.00, 24.00 39.00 C 19.69 39.00, 13.45 43.53, 11.07 41.80 C 8.69 40.07, 11.07 32.73, 9.73 28.64 C 8.40 24.54, 2.17 20.00, 3.08 17.20 C 3.98 14.41, 11.70 14.40, 15.18 11.86 C 18.67 9.33, 21.06 2.00, 24.00 2.00 Z",
  
  // 7. 4-Petal Rotated Flower
  flower45: "M 39.56 8.44 C 42.5 11.5, 43 17, 39 21 C 44 24, 46 29, 44 34 C 41 41, 35 43, 30 40 C 26 44, 20 44, 16 41 C 10 41, 6 36, 8 30 C 4 26, 4 20, 8 16 C 8 10, 13 6, 19 8 C 23 4, 29 4, 33 7 C 36 6, 38.5 7.5, 39.56 8.44 Z",

  // 8. 12-Lobed Scallop Rosette (Sunflower)
  scallop12: "M 24.00 2.00 C 25.68 2.00, 27.21 4.67, 29.05 5.16 C 30.88 5.66, 33.54 4.11, 35.00 4.95 C 36.46 5.79, 36.45 8.87, 37.79 10.21 C 39.13 11.55, 42.21 11.54, 43.05 13.00 C 43.89 14.46, 42.34 17.12, 42.84 18.95 C 43.33 20.79, 46.00 22.32, 46.00 24.00 C 46.00 25.68, 43.33 27.21, 42.84 29.05 C 42.34 30.88, 43.89 33.54, 43.05 35.00 C 42.21 36.46, 39.13 36.45, 37.79 37.79 C 36.45 39.13, 36.46 42.21, 35.00 43.05 C 33.54 43.89, 30.88 42.34, 29.05 42.84 C 27.21 43.33, 25.68 46.00, 24.00 46.00 C 22.32 46.00, 20.79 43.33, 18.95 42.84 C 17.12 42.34, 14.46 43.89, 13.00 43.05 C 11.54 42.21, 11.55 39.13, 10.21 37.79 C 8.87 36.45, 5.79 36.46, 4.95 35.00 C 4.11 33.54, 5.66 30.88, 5.16 29.05 C 4.67 27.21, 2.00 25.68, 2.00 24.00 C 2.00 22.32, 4.67 20.79, 5.16 18.95 C 5.66 17.12, 4.11 14.46, 4.95 13.00 C 5.79 11.54, 8.87 11.55, 10.21 10.21 C 11.55 8.87, 11.54 5.79, 13.00 4.95 C 14.46 4.11, 17.12 5.66, 18.95 5.16 C 20.79 4.67, 22.32 2.00, 24.00 2.00 Z",

  // 9. 6-Point Star Flower
  star6: "M 24.00 2.00 C 26.33 2.00, 27.82 10.04, 31.00 11.88 C 34.18 13.71, 41.89 10.98, 43.05 13.00 C 44.22 15.02, 38.00 20.33, 38.00 24.00 C 38.00 27.67, 44.22 32.98, 43.05 35.00 C 41.89 37.02, 34.18 34.29, 31.00 36.12 C 27.82 37.96, 26.33 46.00, 24.00 46.00 C 21.67 46.00, 20.18 37.96, 17.00 36.12 C 13.82 34.29, 6.11 37.02, 4.95 35.00 C 3.78 32.98, 10.00 27.67, 10.00 24.00 C 10.00 20.33, 3.78 15.02, 4.95 13.00 C 6.11 10.98, 13.82 13.71, 17.00 11.88 C 20.18 10.04, 21.67 2.00, 24.00 2.00 Z",

  // 10. Soft Curved Diamond / Kite
  diamond: "M 24 3 C 33 13, 37 17, 45 24 C 37 31, 33 35, 24 45 C 15 35, 11 31, 3 24 C 11 17, 15 13, 24 3 Z",

  // 11. Soft Heraldic Shield
  shield: "M 24 3.5 C 36 3.5, 43.5 7, 43.5 18 C 43.5 32, 33.5 41.5, 24 45 C 14.5 41.5, 4.5 32, 4.5 18 C 4.5 7, 12 3.5, 24 3.5 Z",

  // 12. 3-Lobed Trefoil Blossom
  flower3: "M 24.00 2.00 C 27.75 2.00, 32.08 12.00, 35.26 17.50 C 38.43 23.00, 44.93 31.75, 43.05 35.00 C 41.18 38.25, 30.35 37.00, 24.00 37.00 C 17.65 37.00, 6.82 38.25, 4.95 35.00 C 3.07 31.75, 9.57 23.00, 12.74 17.50 C 15.92 12.00, 20.25 2.00, 24.00 2.00 Z"
};

export interface M3ExpressiveIconProps {
  icon: ReactNode;
  shape?: M3ShapeKey | number;
  size?: number; // default: 46
  fillColor?: string; // custom fill or default M3 Light Blue
  iconColor?: string; // custom icon text color or default M3 Deep Navy
  className?: string;
}

export const M3ExpressiveIcon: React.FC<M3ExpressiveIconProps> = ({
  icon,
  shape = 'arch',
  size = 46,
  fillColor,
  iconColor,
  className = ''
}) => {
  const shapeKey: M3ShapeKey = 
    typeof shape === 'number'
      ? SHAPE_KEYS[Math.abs(shape) % SHAPE_KEYS.length]
      : (shape in SVG_SHAPES ? shape : 'arch');

  const pathD = SVG_SHAPES[shapeKey];

  const isHexOrRgbFill = fillColor && (fillColor.startsWith('#') || fillColor.startsWith('rgb'));
  const isHexOrRgbIcon = iconColor && (iconColor.startsWith('#') || iconColor.startsWith('rgb'));

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 select-none transition-transform ${className}`}
      style={{ width: size, height: size }}
    >
      {/* M3 Expressive Organic Shape Background */}
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 w-full h-full filter drop-shadow-2xs"
        fill="none"
      >
        <path
          d={pathD}
          fill={isHexOrRgbFill ? fillColor : (!fillColor ? '#a8c7fa' : undefined)}
          className={!isHexOrRgbFill && fillColor ? fillColor : (!fillColor ? 'fill-[#a8c7fa] dark:fill-[#004a77] transition-colors duration-200' : 'transition-colors duration-200')}
        />
      </svg>

      {/* Crisp Icon inside Shape */}
      <div 
        className={`relative z-10 flex items-center justify-center ${!isHexOrRgbIcon && iconColor ? iconColor : ''}`}
        style={isHexOrRgbIcon ? { color: iconColor } : undefined}
      >
        <div className={!iconColor ? 'text-[#00325b] dark:text-[#c2e7ff]' : ''} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default M3ExpressiveIcon;
