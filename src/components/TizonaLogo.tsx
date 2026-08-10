import React from 'react';

interface TizonaLogoProps {
  className?: string;
  size?: number;
  swordColor?: string;
  shieldColor?: string;
}

export const TizonaLogo: React.FC<TizonaLogoProps> = ({
  className = "w-9 h-9",
  size = 36,
  swordColor = "currentColor",
  shieldColor = "currentColor"
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Shield Left Wing */}
      <path
        d="M 42 32 C 28 42, 18 52, 18 68 C 18 80, 32 90, 43 92 L 43 82 C 34 80, 24 72, 24 65 C 24 53, 32 45, 42 38 Z"
        fill={shieldColor}
      />
      {/* Shield Right Wing */}
      <path
        d="M 58 32 C 72 42, 82 52, 82 68 C 82 80, 68 90, 57 92 L 57 82 C 66 80, 76 72, 76 65 C 76 53, 68 45, 58 38 Z"
        fill={shieldColor}
      />

      {/* Sword Pommel */}
      <circle cx="50" cy="8" r="4.5" fill={swordColor} />

      {/* Sword Grip / Handle */}
      <rect x="48" y="12" width="4" height="13" rx="1" fill={swordColor} />

      {/* Sword Guard */}
      <path
        d="M 34 25 C 34 23.5, 35 23, 37 23.5 L 50 26.5 L 63 23.5 C 65 23, 66 23.5, 66 25 L 63 28.5 L 50 28.5 L 37 28.5 Z"
        fill={swordColor}
      />

      {/* Sword Blade */}
      <path
        d="M 47.5 28.5 L 52.5 28.5 L 52 92 L 50 98 L 48 92 Z"
        fill={swordColor}
      />

      {/* Sword Blade Center Fuller / Ridge Line for crisp detail */}
      <line x1="50" y1="28.5" x2="50" y2="92" stroke="#000000" strokeWidth="0.8" opacity="0.3" />
    </svg>
  );
};
