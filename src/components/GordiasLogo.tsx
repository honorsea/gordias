import React from 'react';

/**
 * Gordias brand mark — the team's own "G" glyph, drawn in the Midas mark language
 * (round dot + slanted rounded bar, Midas indigo).
 */
const G_RING =
  'M 297.53 384.44 A 148 148 0 1 1 310.55 135.95 A 38 38 0 0 1 309.58 198.27 L 306.31 200.48 A 12 12 0 0 1 290.52 198.39 A 88 88 0 1 0 284.14 320.24 A 12 12 0 0 1 300.05 319.82 L 303.08 322.36 A 38 38 0 0 1 297.53 384.44 Z';
const G_BAR =
  'M -20 -78 L -12 -78 A 42 42 0 0 1 30 -36 L 30 68 A 10 10 0 0 1 20 78 L 12 78 A 42 42 0 0 1 -30 36 L -30 -68 A 10 10 0 0 1 -20 -78 Z';

export const GORDIAS_BLUE = '#4355F0';

interface MarkProps {
  size?: number;
  /** tile: white glyph on indigo rounded tile · glyph: glyph only in currentColor */
  variant?: 'tile' | 'glyph';
  radius?: number;
  className?: string;
}

export const GordiasMark: React.FC<MarkProps> = ({ size = 32, variant = 'tile', radius = 112, className }) => {
  const isTile = variant === 'tile';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      role="img"
      aria-label="Gordias"
      className={className}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {isTile && <rect width="512" height="512" rx={radius} fill={GORDIAS_BLUE} />}
      <g fill={isTile ? '#FFFFFF' : 'currentColor'}>
        <path d={G_RING} />
        <path transform="translate(376 336) rotate(-26)" d={G_BAR} />
        <circle cx="264" cy="256" r="30" />
      </g>
    </svg>
  );
};

interface LockupProps {
  size?: number;
  showByline?: boolean;
  className?: string;
}

/** Mark + "Gordias" wordmark with a quiet "by midas" byline. */
export const GordiasLockup: React.FC<LockupProps> = ({ size = 28, showByline = true, className }) => (
  <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.36 }}>
    <GordiasMark size={size} />
    <span style={{ display: 'inline-flex', flexDirection: 'column', lineHeight: 1.05 }}>
      <span style={{ fontWeight: 650, fontSize: size * 0.56, letterSpacing: '-0.03em' }}>Gordias</span>
      {showByline && (
        <span style={{ fontSize: size * 0.34, opacity: 0.6, fontWeight: 500, letterSpacing: '0.01em' }}>
          by midas
        </span>
      )}
    </span>
  </span>
);
