import React, { useId } from 'react';

interface DVLogoProps {
  size?: number;
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

export const DVLogo: React.FC<DVLogoProps> = ({
  size = 40,
  showWordmark = false,
  showTagline = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `dv-grad-${uid}`;
  const sheenId = `dv-sheen-${uid}`;

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="DV MUSIC"
        className="shrink-0 drop-shadow-[0_6px_20px_rgba(124,58,237,0.45)]"
      >
        <defs>
          <linearGradient id={gradId} x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D8B4FE" />
            <stop offset="46%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id={sheenId} x1="16" y1="8" x2="90" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#C084FC" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="28" fill="#0B0816" />
        <rect
          x="1.5"
          y="1.5"
          width="117"
          height="117"
          rx="26.5"
          stroke={`url(#${gradId})`}
          strokeOpacity="0.4"
          strokeWidth="2.2"
        />
        <path
          d="M20 27H45.5C65.2 27 77 40.6 77 60C77 79.4 65.2 93 45.5 93H20V27ZM34 40.5V79.5H44.6C56.4 79.5 62.8 71.4 62.8 60C62.8 48.6 56.4 40.5 44.6 40.5H34Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M52 38H65.5L78 73.5L90.5 38H103L84 93H71.4L52 38Z"
          fill={`url(#${gradId})`}
        />
        <path d="M41.5 51L56.5 60L41.5 69V51Z" fill="#F8F7FC" fillOpacity="0.95" />
        <path
          d="M20 27H45.5C65.2 27 77 40.6 77 60C60 51 39 48 20 50V27Z"
          fill={`url(#${sheenId})`}
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="font-display font-bold tracking-[0.06em] text-[#F8F7FC] text-lg">
            DV <span className="text-[#C084FC]">MUSIC</span>
          </span>
          {showTagline && (
            <span className="text-[11px] tracking-[0.04em] text-[#9CA3AF]">
              Your Music. Your World.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
