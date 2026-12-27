import React from 'react';

interface WoodTableProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Rich warm walnut & oak wooden tabletop wrapper with soft overhead parlor lighting.
 */
export const WoodTable: React.FC<WoodTableProps> = ({ children, className = '' }) => {
  return (
    <div className={`relative min-h-dvh w-full wood-surface overflow-hidden flex flex-col ${className}`}>
      {/* Soft warm overhead ambient lamp glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 54% at 50% 38%, rgba(255, 226, 174, 0.14) 0%, rgba(168, 108, 52, 0.05) 45%, rgba(12, 6, 3, 0.52) 100%)',
        }}
      />

      {/* Subtle brass corner accents / oak frame edges */}
      <div className="pointer-events-none fixed inset-0 z-0 border-[6px] sm:border-[10px] border-[#2f1c11]/85 shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]" />

      {/* Main tabletop content */}
      <div className="relative z-10 flex-1 flex flex-col w-full">{children}</div>
    </div>
  );
};
