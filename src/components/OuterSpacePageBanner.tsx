import type { ReactNode } from 'react';

interface OuterSpacePageBannerProps {
  title: string;
  subtitle?: string;
  headingId?: string;
  children?: ReactNode;
}

/**
 * Clean SpotCosmos deep-space page header floating above the interactive 3D SpaceCanvas.
 */
export function OuterSpacePageBanner({
  title,
  subtitle,
  headingId,
  children,
}: OuterSpacePageBannerProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="relative pt-10 sm:pt-14 pb-8 sm:pb-10 px-4 sm:px-6 lg:px-8 border-b border-white/10"
    >
      <div className="max-w-6xl mx-auto text-center">
        <h1
          id={headingId}
          className="font-display font-bold tracking-tight text-white leading-[1.1] drop-shadow-[0_4px_20px_rgba(2,6,23,0.65)]"
          style={{ fontSize: 'clamp(1.9rem, 4.4vw, 3.25rem)' }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3.5 max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed">
            {subtitle}
          </p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
