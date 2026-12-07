interface SpaceFactIconProps {
  className?: string;
}

/**
 * Playful glowing ringed-planet icon with twin starlight sparks for SpotCosmos's
 * Space Science Fact of the Day header trigger.
 */
export function SpaceFactIcon({ className = 'w-5 h-5' }: SpaceFactIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back orbital ring arc */}
      <path
        d="M3.2 15.6C2.4 13.7 5.7 10.6 10.5 8.6C15.3 6.6 19.9 6.5 20.8 8.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Planet sphere */}
      <circle
        cx="12"
        cy="12"
        r="5.2"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Atmospheric highlight crescent */}
      <path
        d="M9.4 9.5C10.2 8.7 11.4 8.3 12.6 8.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Front tilted planetary ring */}
      <path
        d="M20.8 8.4C21.6 10.3 18.3 13.4 13.5 15.4C8.7 17.4 4.1 17.5 3.2 15.6"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      {/* Twin celestial sparks */}
      <path
        d="M18.5 3.3V5.7M17.3 4.5H19.7"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle cx="5.5" cy="6.2" r="0.95" fill="currentColor" opacity="0.9" />
    </svg>
  );
}
