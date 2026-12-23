import React from 'react';

interface EqualizerBarsProps {
  active?: boolean;
  className?: string;
}

export const EqualizerBars: React.FC<EqualizerBarsProps> = ({ active = true, className = '' }) => (
  <span className={`inline-flex h-3.5 items-end gap-[2px] ${className}`} aria-hidden="true">
    <span
      className={`w-[3px] rounded-full bg-[#C084FC] ${active ? 'dv-eq-bar' : 'h-1.5 opacity-60'}`}
      style={{ height: '100%', animationDelay: '0ms' }}
    />
    <span
      className={`w-[3px] rounded-full bg-[#A855F7] ${active ? 'dv-eq-bar' : 'h-2.5 opacity-60'}`}
      style={{ height: '100%', animationDelay: '180ms' }}
    />
    <span
      className={`w-[3px] rounded-full bg-[#F8F7FC] ${active ? 'dv-eq-bar' : 'h-1 opacity-60'}`}
      style={{ height: '100%', animationDelay: '340ms' }}
    />
  </span>
);
