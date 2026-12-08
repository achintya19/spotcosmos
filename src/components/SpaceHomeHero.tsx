import { useEffect, useRef } from 'react';
import { ArrowRight, Compass, Globe, Rocket, Telescope } from 'lucide-react';
import { ROUTES } from '../lib/routes';
import { createSeededRng } from '../utils/math';
import { BrandLogo } from './BrandLogo';

interface CityNode {
  u: number; // Horizontal angle along curved horizon (-0.55 to +0.55)
  v: number; // Depth below horizon (0.04 to 0.92)
  radius: number;
  intensity: number;
  spokes: number;
}

/**
 * High-DPI Canvas rendering Earth's curved night-side horizon from 408 km orbit,
 * featuring atmospheric emerald-gold airglow, deep sapphire ocean curvature,
 * subtle nocturnal cloud wisps, and shimmering golden metropolitan city-light webs.
 */
function EarthNightHorizonCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rng = createSeededRng(20261205);

    // Major metropolitan light clusters scattered naturally across the night-side curve
    const clusters: CityNode[] = [
      { u: -0.44, v: 0.36, radius: 34, intensity: 0.95, spokes: 6 },
      { u: -0.34, v: 0.56, radius: 26, intensity: 0.85, spokes: 5 },
      { u: -0.25, v: 0.72, radius: 42, intensity: 1.0, spokes: 7 },
      { u: -0.18, v: 0.44, radius: 22, intensity: 0.72, spokes: 4 },
      { u: -0.1, v: 0.28, radius: 18, intensity: 0.65, spokes: 3 },
      { u: 0.08, v: 0.24, radius: 20, intensity: 0.68, spokes: 4 },
      { u: 0.21, v: 0.52, radius: 36, intensity: 0.95, spokes: 6 },
      { u: 0.31, v: 0.68, radius: 48, intensity: 1.0, spokes: 8 },
      { u: 0.39, v: 0.46, radius: 30, intensity: 0.88, spokes: 5 },
      { u: 0.47, v: 0.64, radius: 32, intensity: 0.82, spokes: 5 },
      { u: -0.39, v: 0.82, radius: 28, intensity: 0.78, spokes: 4 },
      { u: 0.14, v: 0.84, radius: 26, intensity: 0.74, spokes: 5 },
    ];

    // Fine scattered town & highway light filaments
    const lightPoints: { u: number; v: number; size: number; alpha: number; phase: number }[] = [];
    for (const c of clusters) {
      for (let i = 0; i < 42; i++) {
        const angle = rng() * Math.PI * 2;
        const dist = Math.pow(rng(), 1.65) * 0.095;
        lightPoints.push({
          u: c.u + Math.cos(angle) * dist,
          v: Math.max(0.03, Math.min(0.98, c.v + Math.sin(angle) * dist * 1.45)),
          size: 0.7 + rng() * 1.9,
          alpha: (0.35 + rng() * 0.65) * c.intensity,
          phase: rng() * Math.PI * 2,
        });
      }
      // Radiating highway arteries between cities
      for (let s = 0; s < c.spokes; s++) {
        const dir = (s / c.spokes) * Math.PI * 2 + rng() * 0.5;
        const len = 0.04 + rng() * 0.09;
        for (let step = 1; step <= 10; step++) {
          const frac = step / 10;
          const jitter = (rng() - 0.5) * 0.008;
          lightPoints.push({
            u: c.u + Math.cos(dir) * len * frac + jitter,
            v: Math.max(0.03, Math.min(0.98, c.v + Math.sin(dir) * len * frac * 1.3 + jitter)),
            size: 0.65 + (1 - frac) * 1.1,
            alpha: (1 - frac * 0.55) * 0.65 * c.intensity,
            phase: rng() * Math.PI * 2,
          });
        }
      }
    }

    // Subtle upper-sky pinpoint stars
    const skyStars: { x: number; y: number; r: number; color: string; phase: number }[] = [];
    const starColors = ['#FFFFFF', '#DCEBFF', '#93C5FD', '#FEF3C7'];
    for (let i = 0; i < 75; i++) {
      skyStars.push({
        x: rng(),
        y: rng() * 0.6,
        r: 0.6 + rng() * 1.5,
        color: starColors[Math.floor(rng() * starColors.length)],
        phase: rng() * Math.PI * 2,
      });
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (nowMs: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      const t = prefersReducedMotion ? 0 : nowMs * 0.0005;
      ctx.clearRect(0, 0, w, h);

      // Pinpoint crisp stars in upper space
      for (const s of skyStars) {
        const twinkle = 0.55 + 0.45 * Math.sin(t * 2.4 + s.phase);
        ctx.globalAlpha = twinkle * 0.85;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Geometry of Earth's curved orbital horizon along the lower ~44% of the hero
      const horizonTopY = h * 0.56;
      const earthRadius = Math.max(w * 1.28, h * 2.15);
      const earthCenterX = w * 0.5;
      const earthCenterY = horizonTopY + earthRadius;

      // 1. Upper-atmosphere green-gold airglow + sapphire Rayleigh scattering limb
      const atmoGlow = ctx.createRadialGradient(
        earthCenterX,
        earthCenterY,
        earthRadius - 6,
        earthCenterX,
        earthCenterY,
        earthRadius + 56
      );
      atmoGlow.addColorStop(0, 'rgba(72, 138, 224, 0.72)');
      atmoGlow.addColorStop(0.24, 'rgba(92, 168, 240, 0.32)');
      atmoGlow.addColorStop(0.45, 'rgba(130, 175, 135, 0.22)'); // Authentic orbital airglow band
      atmoGlow.addColorStop(0.7, 'rgba(65, 118, 175, 0.08)');
      atmoGlow.addColorStop(1, 'rgba(6, 10, 20, 0)');
      ctx.fillStyle = atmoGlow;
      ctx.fillRect(0, horizonTopY - 80, w, h - horizonTopY + 80);

      // 2. Clipped Earth Sphere Body
      ctx.save();
      ctx.beginPath();
      ctx.arc(earthCenterX, earthCenterY, earthRadius, 0, Math.PI * 2);
      ctx.clip();

      // Deep night-side oceanic & atmospheric gradient
      const surfaceGrad = ctx.createRadialGradient(
        earthCenterX,
        earthCenterY - earthRadius * 0.12,
        earthRadius * 0.62,
        earthCenterX,
        earthCenterY,
        earthRadius
      );
      surfaceGrad.addColorStop(0, '#071124');
      surfaceGrad.addColorStop(0.65, '#0F2242');
      surfaceGrad.addColorStop(0.9, '#1F3F6E');
      surfaceGrad.addColorStop(0.97, '#3E6B9E');
      surfaceGrad.addColorStop(1, '#7DB0DF');
      ctx.fillStyle = surfaceGrad;
      ctx.fillRect(0, horizonTopY - 20, w, h - horizonTopY + 40);

      // Soft nocturnal cloud swirls catching faint starlight & moonlight
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const cloudBands = [
        { x: 0.24, y: 0.67, rx: 0.26, ry: 0.055, alpha: 0.14 },
        { x: 0.72, y: 0.66, rx: 0.3, ry: 0.06, alpha: 0.15 },
        { x: 0.5, y: 0.76, rx: 0.38, ry: 0.07, alpha: 0.11 },
        { x: 0.15, y: 0.85, rx: 0.24, ry: 0.065, alpha: 0.1 },
        { x: 0.82, y: 0.82, rx: 0.25, ry: 0.07, alpha: 0.12 },
      ];
      for (const b of cloudBands) {
        const bx = b.x * w + Math.sin(t * 0.4 + b.y * 10) * 10;
        const by = b.y * h;
        const grad = ctx.createRadialGradient(bx, by, 4, bx, by, w * b.rx);
        grad.addColorStop(0, `rgba(186, 212, 245, ${b.alpha})`);
        grad.addColorStop(1, 'rgba(186, 212, 245, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bx, by, w * b.rx, h * b.ry, -0.05, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Golden Metropolitan City-Light Webs
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const driftU = Math.sin(t * 0.2) * 0.008;

      for (const c of clusters) {
        const px = earthCenterX + (c.u + driftU) * w;
        const arcY =
          earthCenterY - Math.sqrt(Math.max(0, earthRadius * earthRadius - Math.pow(px - earthCenterX, 2)));
        const py = arcY + c.v * (h - horizonTopY) * 0.95;

        const cityGlow = ctx.createRadialGradient(px, py, 1, px, py, c.radius * 1.45);
        cityGlow.addColorStop(0, `rgba(255, 236, 179, ${0.58 * c.intensity})`);
        cityGlow.addColorStop(0.35, `rgba(251, 189, 82, ${0.28 * c.intensity})`);
        cityGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = cityGlow;
        ctx.beginPath();
        ctx.ellipse(px, py, c.radius * 1.5, c.radius * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const pt of lightPoints) {
        const px = earthCenterX + (pt.u + driftU) * w;
        const dx = px - earthCenterX;
        const arcY = earthCenterY - Math.sqrt(Math.max(0, earthRadius * earthRadius - dx * dx));
        const py = arcY + pt.v * (h - horizonTopY) * 0.96;
        const shimmer = 0.78 + 0.22 * Math.sin(t * 3.1 + pt.phase);

        ctx.globalAlpha = pt.alpha * shimmer;
        ctx.fillStyle = pt.size > 1.7 ? '#FFF4CC' : '#FCD377';
        ctx.beginPath();
        ctx.arc(px, py, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Crisp luminous atmospheric horizon rim stroke
      ctx.strokeStyle = 'rgba(170, 214, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(earthCenterX, earthCenterY, earthRadius - 0.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore(); // End Earth sphere clip

      // Subtle bottom fade into the dark space portal below
      const bottomFade = ctx.createLinearGradient(0, h * 0.88, 0, h);
      bottomFade.addColorStop(0, 'rgba(5, 7, 13, 0)');
      bottomFade.addColorStop(1, 'rgba(5, 7, 13, 0.92)');
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, h * 0.88, w, h * 0.12);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    />
  );
}

export function SpaceHomeHero() {
  return (
    <div className="relative flex flex-col">
      <section
        aria-labelledby="home-hero-space-title"
        className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-between overflow-hidden"
      >
        {/* Subtle deep-indigo top vignette so live colliding galaxies shimmer softly behind */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#070A16]/72 via-[#080C1B]/50 to-[#050812]/84 pointer-events-none"
        />

        {/* Earth-at-Night Curved Orbital Horizon with Golden City Lights & Atmospheric Limb */}
        <EarthNightHorizonCanvas />

        {/* Subtle Concentric Orbital Telemetry Rings framing the center, echoing NewSpace documentary aesthetics */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 720"
          fill="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-75"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="600" cy="365" r="245" stroke="rgba(110, 146, 204, 0.22)" strokeWidth="1" />
          <circle cx="600" cy="365" r="295" stroke="rgba(110, 146, 204, 0.16)" strokeWidth="1" />
          <circle cx="600" cy="365" r="440" stroke="rgba(110, 146, 204, 0.12)" strokeWidth="1" />
          {/* Orbital node markers */}
          <circle cx="535" cy="77" r="14" stroke="rgba(110, 146, 204, 0.28)" strokeWidth="1" />
          <circle cx="535" cy="77" r="4.5" fill="rgba(110, 146, 204, 0.55)" />
          <circle cx="852" cy="296" r="14" stroke="rgba(110, 146, 204, 0.28)" strokeWidth="1" />
          <circle cx="852" cy="296" r="4" fill="rgba(110, 146, 204, 0.55)" />
        </svg>

        {/* Top spacer to vertically balance the centerpiece */}
        <div aria-hidden="true" className="h-8 sm:h-12" />

        {/* Centered Geometric Display Title, Documentary Subtitle & Architectural Steel-Blue CTA */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12 text-center flex flex-col items-center">
          <h1 id="home-hero-space-title" className="flex flex-col items-center">
            <span className="font-display text-[24px] min-[380px]:text-[30px] sm:text-5xl md:text-[56px] font-light uppercase tracking-[0.2em] sm:tracking-[0.34em] text-white pl-[0.2em] sm:pl-[0.34em] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
              SPOTCOSMOS
            </span>
            <span className="mt-4 sm:mt-5 font-display text-[11px] sm:text-xs md:text-[13px] font-medium uppercase tracking-[0.18em] sm:tracking-[0.24em] text-white/90 max-w-2xl leading-relaxed">
              Interactive Astronomy, Planetary Atlas &amp; Spaceflight Guide
            </span>
          </h1>

          <p className="max-w-xl mx-auto mt-4 text-sm sm:text-base text-slate-200/90 leading-relaxed font-light">
            Explore real-time interactive star maps, live ISS orbital telemetry, planetary gravity
            simulations, and verified deep-space mission archives across one fast astronomy guide.
          </p>

          <div className="mt-8 sm:mt-10 flex flex-col items-center gap-4 w-full sm:w-auto">
            <a
              href={ROUTES.explore}
              className="group inline-flex items-center justify-center gap-3 w-full sm:w-auto max-w-xs min-h-[46px] px-8 py-3.5 rounded-[2px] bg-[#324D7C] hover:bg-[#3E5F96] border border-[#6E92CC]/55 text-white font-display text-xs font-semibold uppercase tracking-[0.2em] shadow-[0_12px_36px_rgba(5,10,24,0.65)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7AA2E3]"
            >
              <span>Explore The Atlas</span>
              <span
                aria-hidden="true"
                className="text-[10px] leading-none text-sky-200 group-hover:translate-x-0.5 transition-transform"
              >
                ▸
              </span>
            </a>

            <a
              href={ROUTES.skyTonight}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 font-display text-xs font-medium tracking-[0.14em] text-white/90 hover:text-white transition-colors"
            >
              <span>View Sky Tonight</span>
              <span aria-hidden="true" className="text-[10px] text-[#7AA2E3]">
                ▸
              </span>
            </a>
          </div>
        </div>

        {/* Bottom spacer above editorial overview */}
        <div aria-hidden="true" className="h-6 sm:h-12" />
      </section>

      {/* Below-the-Fold Editorial Overview (Crisp White Card System) */}
      <section
        aria-labelledby="home-atlas-overview-heading"
        className="relative z-10 border-t border-white/[0.1] bg-[#060913]/94 py-12 sm:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
          {/* Glowing 4-Column Feature Strip */}
          <div className="cosmic-card-glow overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <a
                href={ROUTES.skyTonight}
                className="group p-6 text-center flex flex-col items-center hover:bg-slate-50/80 transition-colors"
              >
                <span className="w-12 h-12 rounded-full cosmic-icon-gradient flex items-center justify-center shadow-sm mb-3.5">
                  <Telescope className="w-5 h-5 text-white" />
                </span>
                <h2 className="font-display text-base sm:text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                  Sky Tonight &amp; Star Map
                </h2>
                <p className="mt-2 text-sm text-[#4B556B] leading-relaxed">
                  Check local darkness windows, visible planets, constellations, and active meteor
                  showers inside our interactive astronomy twilight planner.
                </p>
              </a>

              <a
                href={ROUTES.missions}
                className="group p-6 text-center flex flex-col items-center hover:bg-slate-50/80 transition-colors"
              >
                <span className="w-12 h-12 rounded-full cosmic-icon-gradient flex items-center justify-center shadow-sm mb-3.5">
                  <Rocket className="w-5 h-5 text-white" />
                </span>
                <h2 className="font-display text-base sm:text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                  ISRO &amp; Global Missions
                </h2>
                <p className="mt-2 text-sm text-[#4B556B] leading-relaxed">
                  Track Chandrayaan, Gaganyaan, Aditya-L1, Artemis, Voyager, and James Webb across
                  our searchable spaceflight mission catalog.
                </p>
              </a>

              <a
                href={ROUTES.solarSystem3D}
                className="group p-6 text-center flex flex-col items-center hover:bg-slate-50/80 transition-colors"
              >
                <span className="w-12 h-12 rounded-full cosmic-icon-gradient flex items-center justify-center shadow-sm mb-3.5">
                  <Globe className="w-5 h-5 text-white" />
                </span>
                <h2 className="font-display text-base sm:text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                  3D Solar System Atlas
                </h2>
                <p className="mt-2 text-sm text-[#4B556B] leading-relaxed">
                  Orbit all eight worlds in interactive WebGL 3D, compare planetary surface gravity
                  and atmospheres, and inspect moons and ring systems.
                </p>
              </a>

              <a
                href={ROUTES.universeOrigin}
                className="group p-6 text-center flex flex-col items-center hover:bg-slate-50/80 transition-colors"
              >
                <span className="w-12 h-12 rounded-full cosmic-icon-gradient flex items-center justify-center shadow-sm mb-3.5">
                  <Compass className="w-5 h-5 text-white" />
                </span>
                <h2 className="font-display text-base sm:text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                  Cosmology &amp; Field Guides
                </h2>
                <p className="mt-2 text-sm text-[#4B556B] leading-relaxed">
                  Explore the origin of the universe, black holes, exoplanets, deep-space
                  observatories, and human spaceflight milestones in depth.
                </p>
              </a>
            </div>
          </div>

          {/* Section Heading */}
          <div className="text-center max-w-3xl mx-auto">
            <h2
              id="home-atlas-overview-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-white"
            >
              Your Complete Interactive Astronomy, Planetary Atlas &amp; Spaceflight Guide
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              SpotCosmos brings together live stargazing instruments, interactive planetary science
              simulations, and verified spaceflight archives in one fast, browser-native guide for
              students, educators, amateur astronomers, and night-sky observers. Every interactive
              tool runs smoothly on phones, tablets, and desktop screens with zero downloads or
              logins.
            </p>
          </div>

          {/* Two Editorial Split White Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article className="cosmic-card p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3.5">
                <span className="cosmic-tag-rose">Live Observatory Suite</span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#141A3B]">
                  Real-Time Night Sky &amp; Orbital Tracking
                  <span aria-hidden="true" className="text-[#D91B8C] ml-1">
                    ▸
                  </span>
                </h3>
                <p className="text-sm text-[#4B556B] leading-relaxed">
                  Plan every backyard astronomy session with our local Sky Tonight darkness
                  calculator, real-time International Space Station ground-track monitor, and shaded
                  lunar phase calendar. Inspect bright navigation stars, seasonal constellations,
                  and planetary elongations for your city—or launch the interactive Star Map to pan
                  across the celestial sphere on desktop or mobile without installing extra apps.
                </p>
                <ul className="space-y-2 text-sm text-[#4B556B] list-disc pl-5">
                  <li>
                    Local civil, nautical, and astronomical twilight schedules paired with clear
                    observing ratings
                  </li>
                  <li>
                    Live ISS orbital position, altitude, groundspeed, and sunlit visibility windows
                    overhead
                  </li>
                  <li>
                    Interactive planetary weight calculator and side-by-side Solar System comparator
                  </li>
                </ul>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <a href={ROUTES.skyTonight} className="cosmic-cta-magenta min-h-[44px]">
                  <span>Open Live Sky Tonight</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </article>

            <article className="cosmic-card p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3.5">
                <span className="cosmic-tag-rose">Verified Spaceflight Archives</span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#141A3B]">
                  Indian (ISRO) &amp; International Space Exploration
                  <span aria-hidden="true" className="text-[#D91B8C] ml-1">
                    ▸
                  </span>
                </h3>
                <p className="text-sm text-[#4B556B] leading-relaxed">
                  Dive into structured spaceflight dossiers covering India’s ISRO milestones—from
                  Chandrayaan-1, Chandrayaan-2, Chandrayaan-3, and Chandrayaan-4 to Mangalyaan,
                  Aditya-L1, NISAR, and Gaganyaan—alongside flagship NASA, ESA, and JAXA voyages
                  such as Apollo, Artemis, Voyager, Cassini, Europa Clipper, Hubble, and the James
                  Webb Space Telescope. Younger explorers can also enjoy comics and quizzes inside
                  our Junior Space Club.
                </p>
                <ul className="space-y-2 text-sm text-[#4B556B] list-disc pl-5">
                  <li>
                    Filterable spaceflight mission catalog sorted by agency, planetary destination,
                    and active flight status
                  </li>
                  <li>
                    14-chapter Human Spaceflight Chronicle tracing crewed exploration from Vostok 1
                    to Lunar Gateway
                  </li>
                  <li>
                    Illustrated Celestial Bodies field guide and daily Space Science Fact dispatches
                  </li>
                </ul>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <a href={ROUTES.missions} className="cosmic-cta-magenta min-h-[44px]">
                  <span>Browse Space Missions</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </article>
          </div>

          {/* 3-Column Deep-Dive Planetary Atlas & Science Guides */}
          <div className="space-y-6">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Explore Planetary Science, Deep Universe &amp; Observatory Field Guides
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                Every chapter inside the SpotCosmos planetary atlas pairs verified telemetry and
                peer-reviewed astronomy findings with clear visual comparisons designed for rapid
                learning.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="cosmic-card p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <span className="cosmic-tag-rose">Planetary Atlas</span>
                  <h3 className="font-display text-lg font-bold text-[#141A3B]">
                    Solar System Worlds, Moons &amp; Rings
                  </h3>
                  <p className="text-sm text-[#4B556B] leading-relaxed">
                    Compare Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune in
                    both our interactive 3D Solar System simulation and detailed planetary dossiers.
                    Study surface temperatures, orbital resonance, subsurface oceans on Europa and
                    Enceladus, volcanic plumes on Io, and icy Kuiper Belt objects at the outer edge
                    of the Sun’s heliosphere.
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-3 text-xs font-semibold">
                  <a
                    href={ROUTES.solarSystem3D}
                    className="inline-flex items-center gap-1 py-1.5 text-[#D91B8C] hover:text-[#141A3B] transition-colors"
                  >
                    <span>Launch 3D Solar System</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={ROUTES.category('solar-system')}
                    className="inline-flex items-center gap-1 py-1.5 text-[#141A3B] hover:text-[#D91B8C] transition-colors"
                  >
                    <span>Solar System Guides</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>

              <article className="cosmic-card p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <span className="cosmic-tag-rose">Cosmology &amp; Astrophysics</span>
                  <h3 className="font-display text-lg font-bold text-[#141A3B]">
                    Origin of the Universe, Black Holes &amp; Exoplanets
                  </h3>
                  <p className="text-sm text-[#4B556B] leading-relaxed">
                    Follow 13.8 billion years of cosmic evolution from rapid early inflation and the
                    Cosmic Microwave Background to the first stars, colliding galaxies, and
                    accelerating dark energy expansion. Learn how gravitational-wave observatories
                    detect merging black holes and neutron stars, and how transit spectroscopy
                    reveals water vapor and atmospheres around distant exoplanets.
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-3 text-xs font-semibold">
                  <a
                    href={ROUTES.universeOrigin}
                    className="inline-flex items-center gap-1 py-1.5 text-[#D91B8C] hover:text-[#141A3B] transition-colors"
                  >
                    <span>Origin of the Universe</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={ROUTES.category('deep-universe')}
                    className="inline-flex items-center gap-1 py-1.5 text-[#141A3B] hover:text-[#D91B8C] transition-colors"
                  >
                    <span>Deep Universe Archive</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>

              <article className="cosmic-card p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <span className="cosmic-tag-rose">Observatories &amp; Youth STEM</span>
                  <h3 className="font-display text-lg font-bold text-[#141A3B]">
                    Space Telescopes, Crewed Flight &amp; Space Club
                  </h3>
                  <p className="text-sm text-[#4B556B] leading-relaxed">
                    Discover how infrared mirrors aboard the James Webb Space Telescope peer deeper
                    into early galaxies than Hubble, how solar observatories like Aditya-L1 monitor
                    coronal mass ejections from the L1 Lagrange point, and how astronauts prepare
                    for long-duration orbital and lunar missions. Teachers and families can jump
                    straight into the Junior Space Club for cartoon planet profiles and quizzes.
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-3 text-xs font-semibold">
                  <a
                    href={ROUTES.category('observatories')}
                    className="inline-flex items-center gap-1 py-1.5 text-[#D91B8C] hover:text-[#141A3B] transition-colors"
                  >
                    <span>Space Observatories</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={ROUTES.spaceClub}
                    className="inline-flex items-center gap-1 py-1.5 text-[#141A3B] hover:text-[#D91B8C] transition-colors"
                  >
                    <span>Junior Space Club</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            </div>
          </div>

          {/* Astronomy & SpotCosmos Frequently Asked Questions */}
          <div className="space-y-6">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Frequently Asked Questions About SpotCosmos &amp; Stargazing
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                Quick practical answers to help you use this interactive astronomy, planetary atlas,
                and spaceflight guide on any phone, tablet, or computer.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <article className="cosmic-card p-5 sm:p-6 space-y-2">
                <h3 className="font-display text-base font-bold text-[#141A3B]">
                  Can I plan tonight’s stargazing without owning a telescope?
                </h3>
                <p className="text-sm text-[#4B556B] leading-relaxed">
                  Yes. Open our Sky Tonight guide and Interactive Star Map to see bright planets
                  like Venus, Jupiter, Mars, and Saturn, major seasonal constellations, lunar phases,
                  and active meteor showers that are clearly visible to the unaided eye or standard
                  binoculars from your city.
                </p>
              </article>

              <article className="cosmic-card p-5 sm:p-6 space-y-2">
                <h3 className="font-display text-base font-bold text-[#141A3B]">
                  How can I spot the International Space Station passing overhead?
                </h3>
                <p className="text-sm text-[#4B556B] leading-relaxed">
                  Visit our live ISS orbital tracker to check the station’s current ground track,
                  altitude near 408 kilometers, and sunlight status. Look up during the two hours
                  after sunset or before sunrise when the ISS appears as a bright, steady white star
                  gliding smoothly across the sky without blinking.
                </p>
              </article>

              <article className="cosmic-card p-5 sm:p-6 space-y-2">
                <h3 className="font-display text-base font-bold text-[#141A3B]">
                  Which Indian (ISRO) and global spaceflight missions are covered?
                </h3>
                <p className="text-sm text-[#4B556B] leading-relaxed">
                  Our Space Missions catalog tracks Chandrayaan-1 through Chandrayaan-4, Mangalyaan,
                  Aditya-L1, Gaganyaan, and NISAR alongside NASA, ESA, and JAXA flagship missions
                  including Apollo, Artemis, Voyager, Cassini, Parker Solar Probe, Europa Clipper,
                  Hubble, and the James Webb Space Telescope.
                </p>
              </article>

              <article className="cosmic-card p-5 sm:p-6 space-y-2">
                <h3 className="font-display text-base font-bold text-[#141A3B]">
                  Does the interactive 3D Solar System work on mobile phones?
                </h3>
                <p className="text-sm text-[#4B556B] leading-relaxed">
                  Yes. Every page on SpotCosmos—including the 3D Solar System explorer, Interactive
                  Star Map, Moon Phase calendar, and Planetary Weight Meter—is engineered for mobile
                  touchscreens with pinch-to-zoom, swipe rotation, and responsive readable cards
                  without requiring app downloads or user accounts.
                </p>
              </article>

              <article className="cosmic-card p-5 sm:p-6 space-y-2">
                <h3 className="font-display text-base font-bold text-[#141A3B]">
                  Where do the astronomy figures and mission timelines come from?
                </h3>
                <p className="text-sm text-[#4B556B] leading-relaxed">
                  Orbital parameters, planetary specifications, and mission milestones across
                  SpotCosmos are compiled from primary public documentation published by ISRO, NASA,
                  ESA, JAXA, CSA, and peer-reviewed astronomy archives so students and educators can
                  rely on accurate reference data.
                </p>
              </article>

              <article className="cosmic-card p-5 sm:p-6 space-y-2">
                <h3 className="font-display text-base font-bold text-[#141A3B]">
                  Is my GPS location stored when I use the Sky Tonight planner?
                </h3>
                <p className="text-sm text-[#4B556B] leading-relaxed">
                  Never. Sharing GPS coordinates on the Sky Tonight page is completely optional, and
                  all twilight, planet altitude, and horizon calculations happen locally inside your
                  browser without sending your location to external servers.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Full-Width Architectural Bar with Hairline-Divided Info Tabs */}
      <div className="relative z-10 w-full border-t border-white/[0.11] bg-[#070A12]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 min-h-14 py-3 sm:py-0">
          <a
            href={ROUTES.home}
            aria-label="SpotCosmos Home"
            className="group inline-flex items-center min-h-[40px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-[3px]"
          >
            <BrandLogo size="sm" />
          </a>

          <nav
            aria-label="Site information and legal"
            className="flex flex-wrap items-center justify-center gap-1 sm:gap-0 sm:h-12 sm:border-x sm:border-white/[0.1] sm:divide-x sm:divide-white/[0.1]"
          >
            <a
              href={ROUTES.about}
              className="px-3.5 sm:px-4 min-h-[40px] sm:h-full inline-flex items-center font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/85 hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              About Us
            </a>
            <a
              href={ROUTES.contact}
              className="px-3.5 sm:px-4 min-h-[40px] sm:h-full inline-flex items-center font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/85 hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              Contact
            </a>
            <a
              href={ROUTES.privacy}
              className="px-3.5 sm:px-4 min-h-[40px] sm:h-full inline-flex items-center font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/85 hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href={ROUTES.terms}
              className="px-3.5 sm:px-4 min-h-[40px] sm:h-full inline-flex items-center font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/85 hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              Terms &amp; Conditions
            </a>
          </nav>

          <span className="font-display text-[11px] tracking-[0.06em] text-[#8FA8D0]">
            © {new Date().getFullYear()} SpotCosmos
          </span>
        </div>
      </div>
    </div>
  );
}
