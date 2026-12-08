import { useId } from 'react';

interface SpotCosmosMarkProps {
  className?: string;
}

/**
 * Compact geometric observatory emblem for SpotCosmos:
 * - Calibrated cosmic reticle ring (representing "Spot" / optical telescope finder)
 * - Sweeping inclined orbital path with an orbiting planetary beacon
 * - Crisp central 4-point guiding star
 */
export function SpotCosmosMark({ className = 'w-8 h-8' }: SpotCosmosMarkProps) {
  const uid = useId().replace(/:/g, '');
  const ringGradId = `sc-ring-${uid}`;
  const orbitGradId = `sc-orbit-${uid}`;
  const bgGradId = `sc-bg-${uid}`;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={bgGradId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#141F3D" />
          <stop offset="100%" stopColor="#070B16" />
        </radialGradient>
        <linearGradient id={ringGradId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="52%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#D91B8C" />
        </linearGradient>
        <linearGradient id={orbitGradId} x1="5" y1="28" x2="35" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#E2E8F0" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#D91B8C" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Deep-space lens backdrop */}
      <circle cx="20" cy="20" r="18.2" fill={`url(#${bgGradId})`} />

      {/* Precision gradient outer reticle ring */}
      <circle
        cx="20"
        cy="20"
        r="17.8"
        stroke={`url(#${ringGradId})`}
        strokeWidth="1.4"
      />

      {/* Four subtle observatory finder tick marks */}
      <line x1="20" y1="4.4" x2="20" y2="7.2" stroke="#7DD3FC" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
      <line x1="20" y1="32.8" x2="20" y2="35.6" stroke="#F472B6" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
      <line x1="4.4" y1="20" x2="7.2" y2="20" stroke="#7DD3FC" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
      <line x1="32.8" y1="20" x2="35.6" y2="20" stroke="#F472B6" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />

      {/* Sweeping inclined orbital trajectory */}
      <ellipse
        cx="20"
        cy="20"
        rx="13.8"
        ry="5.6"
        transform="rotate(-28 20 20)"
        stroke={`url(#${orbitGradId})`}
        strokeWidth="1.35"
      />

      {/* Orbiting beacon node on upper-right trajectory */}
      <circle cx="31.3" cy="13.6" r="2.2" fill="#D91B8C" />
      <circle cx="31.3" cy="13.6" r="1.05" fill="#FFFFFF" />

      {/* Crisp central 4-point guiding star */}
      <path
        d="M20 9.4 C20.45 15.1 24.9 19.55 30.6 20 C24.9 20.45 20.45 24.9 20 30.6 C19.55 24.9 15.1 20.45 9.4 20 C15.1 19.55 19.55 15.1 20 9.4 Z"
        fill="#FFFFFF"
      />
      <circle cx="20" cy="20" r="1.65" fill="#38BDF8" opacity="0.32" />
    </svg>
  );
}

interface BrandLogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
  className?: string;
}

/**
 * Compact, single-line professional SpotCosmos brand lockup for Header, Footer, and Hero bar.
 */
export function BrandLogo({
  size = 'md',
  showWordmark = true,
  className = '',
}: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7 sm:w-8 sm:h-8';
  const textSize =
    size === 'sm'
      ? 'text-[11px] sm:text-xs tracking-[0.22em]'
      : 'text-[13px] sm:text-[15px] tracking-[0.2em] sm:tracking-[0.24em]';

  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <SpotCosmosMark
        className={`${iconSize} shrink-0 transition-transform duration-200 group-hover:scale-105`}
      />
      {showWordmark && (
        <span className={`font-display uppercase leading-none select-none ${textSize}`}>
          <span className="font-semibold text-white">Spot</span>
          <span className="font-light text-white/85">Cosmos</span>
        </span>
      )}
    </span>
  );
}
