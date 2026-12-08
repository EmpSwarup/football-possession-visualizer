import React from 'react';

interface GlowBackdropProps {
  homeColor: string;
  awayColor: string;
  homePossessionPct: number;
}

export const GlowBackdrop: React.FC<GlowBackdropProps> = ({
  homeColor,
  awayColor,
  homePossessionPct,
}) => {
  // Dominance calculation
  const homeRatio = homePossessionPct / 100;
  const awayRatio = (100 - homePossessionPct) / 100;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
      {/* Deep dark gradient overlay */}
      <div className="absolute inset-0 bg-[#020308]" />

      {/* Primary Radial Glow centered behind the pitch */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[950px] h-[750px] rounded-full blur-[140px] opacity-45 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse at center, ${
            homeRatio > 0.5 ? homeColor : awayColor
          } 0%, rgba(10, 25, 60, 0.25) 50%, transparent 75%)`,
        }}
      />

      {/* Dual Accent Glow (Home left, Away right) */}
      <div
        className="absolute top-[35%] left-[28%] w-[600px] h-[500px] rounded-full blur-[160px] transition-opacity duration-700"
        style={{
          backgroundColor: homeColor,
          opacity: 0.15 + homeRatio * 0.22,
        }}
      />
      <div
        className="absolute top-[45%] right-[24%] w-[600px] h-[500px] rounded-full blur-[160px] transition-opacity duration-700"
        style={{
          backgroundColor: awayColor,
          opacity: 0.15 + awayRatio * 0.22,
        }}
      />

      {/* Subtle fine scanline / vignette texture */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)`,
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
};
