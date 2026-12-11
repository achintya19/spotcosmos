import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { writeSitemap } from './generate-sitemap.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const CATEGORIES = [
  {
    id: 'missions',
    label: 'Space Missions & Launches',
    description:
      'Explore ISRO missions—Chandrayaan 1–4, Mangalyaan, Aditya-L1, Gaganyaan—and global NASA, ESA, and JAXA voyages across deep space.',
  },
  {
    id: 'solar-system',
    label: 'Solar System',
    description:
      'Explore Cassini–Huygens, New Horizons & Pluto, Saturn’s rings, inner rocky worlds, ocean moons, and asteroids & comets.',
  },
  {
    id: 'deep-universe',
    label: 'Deep Universe',
    description:
      'Explore black holes & relativity, star-forming nebulae, exoplanet atmospheres, cosmology, dark matter, and the Euclid survey.',
  },
  {
    id: 'observatories',
    label: 'Observatories',
    description:
      'Explore the James Webb Space Telescope, Hubble Legacy Archive, Gaia Star Cartographer, Event Horizon Array, and Chandra X-Ray Observatory.',
  },
  {
    id: 'human-spaceflight',
    label: 'Human Spaceflight',
    description:
      'Explore Apollo moonwalks, Artemis crewed landers, the International Space Station, Lunar Gateway, EVA suits, and heavy launch vehicles.',
  },
];

const TOPICS = [
  { id: 'apollo-lunar-program', categoryId: 'missions', title: 'Apollo Program', desc: 'Historic Saturn V lunar landings, moonwalks, and 382 kg of lunar samples.' },
  { id: 'artemis-lunar-program', categoryId: 'missions', title: 'Artemis Program', desc: 'Sustained lunar south-pole exploration and deep-space staging.' },
  { id: 'voyager-interstellar', categoryId: 'missions', title: 'Voyager Interstellar', desc: 'Direct plasma measurements beyond the solar heliopause.' },
  { id: 'parker-solar-probe', categoryId: 'missions', title: 'Parker Solar Probe', desc: 'Flying inside the Sun’s outer corona at 692,000 km/h.' },
  { id: 'mars-sample-return', categoryId: 'missions', title: 'Mars Sample Return', desc: 'Core caching across Jezero delta sediments and orbital retrieval.' },
  { id: 'europa-clipper', categoryId: 'missions', title: 'Europa Clipper', desc: 'Ice-penetrating radar reconnaissance of Jupiter’s ocean moon.' },

  { id: 'cassini-huygens', categoryId: 'solar-system', title: 'Cassini–Huygens Mission', desc: 'Thirteen years orbiting Saturn and landing on Titan’s hazy plains.' },
  { id: 'new-horizons-kuiper', categoryId: 'solar-system', title: 'New Horizons & Pluto', desc: 'First close reconnaissance of Pluto’s nitrogen glaciers and the Kuiper Belt.' },
  { id: 'saturn-ring-dynamics', categoryId: 'solar-system', title: 'Gas & Ice Giants', desc: 'Ring resonance physics and deep atmospheric jet streams.' },
  { id: 'inner-rocky-worlds', categoryId: 'solar-system', title: 'Inner Rocky Worlds', desc: 'Volcanic resurfacing on Venus, Mercury’s core, and Martian history.' },
  { id: 'ocean-worlds', categoryId: 'solar-system', title: 'Moons & Ocean Worlds', desc: 'Subsurface liquid oceans on Europa, Enceladus, and Titan.' },
  { id: 'asteroids-comets', categoryId: 'solar-system', title: 'Asteroids & Comets', desc: 'Carbonaceous remnants and planetary defense deflection science.' },

  { id: 'black-holes-relativity', categoryId: 'deep-universe', title: 'Black Holes & Relativity', desc: 'Photon rings, event horizon shadows, and gravitational waves.' },
  { id: 'nebulae-star-formation', categoryId: 'deep-universe', title: 'Nebulae & Star Nurseries', desc: 'Molecular dust pillars sculpted by ultraviolet stellar winds.' },
  { id: 'exoplanets-habitability', categoryId: 'deep-universe', title: 'Exoplanets & Atmospheres', desc: 'Transmission spectroscopy of temperate rocky worlds.' },
  { id: 'cosmology-dark-matter', categoryId: 'deep-universe', title: 'Cosmology & Dark Matter', desc: 'Large-scale filament structure and early-universe inflation.' },
  { id: 'euclid-dark-universe', categoryId: 'deep-universe', title: 'Euclid Deep-Space Survey', desc: 'L2 wide-field mission mapping ten billion years of cosmic expansion.' },

  { id: 'webb-infrared-observatory', categoryId: 'observatories', title: 'Webb Infrared Telescope', desc: 'Cryogenic segmented optics peering into redshifted galaxies.' },
  { id: 'hubble-ultraviolet-archive', categoryId: 'observatories', title: 'Hubble Legacy Archive', desc: 'Three decades of visible and ultraviolet deep-field surveys.' },
  { id: 'gaia-astrometry-mission', categoryId: 'observatories', title: 'Gaia Star Cartographer', desc: 'Precision 3D astrometry of 1.8 billion Milky Way stars at L2.' },
  { id: 'event-horizon-array', categoryId: 'observatories', title: 'Very Long Baseline Arrays', desc: 'Earth-sized millimeter interferometry resolving galactic nuclei.' },
  { id: 'chandra-xray-universe', categoryId: 'observatories', title: 'Chandra X-Ray Observatory', desc: 'Mapping superheated cluster gas and neutron star mergers.' },

  { id: 'apollo-crewed-moonwalks', categoryId: 'human-spaceflight', title: 'Apollo Moonwalks & Saturn V', desc: 'Twelve astronauts traversing lunar highlands in three-stage heavy rockets.' },
  { id: 'artemis-crewed-landers', categoryId: 'human-spaceflight', title: 'Artemis Crewed Landings', desc: 'Orion deep-space capsules and human landing systems for the lunar south pole.' },
  { id: 'international-space-station', categoryId: 'human-spaceflight', title: 'Orbital Laboratories', desc: 'Microgravity life science and continuous orbital habitation.' },
  { id: 'lunar-gateway-habitat', categoryId: 'human-spaceflight', title: 'Lunar Gateway Habitat', desc: 'Near-rectilinear halo orbit staging for crewed surface sorties.' },
  { id: 'spacesuits-life-support', categoryId: 'human-spaceflight', title: 'Life Support & EVA Suits', desc: 'Closed-loop oxygen recovery and lunar regolith dust mitigation.' },
  { id: 'orbital-launch-vehicles', categoryId: 'human-spaceflight', title: 'Heavy Launch Vehicles', desc: 'Reusable methane-oxygen propulsion and orbital propellant transfer.' },
];

const SITE_ORIGIN = 'https://spotcosmos.com';
const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Outfit:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap';

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildHtml({ relDir, title, description, rootAttrs }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const canonicalUrl = `${SITE_ORIGIN}/${relDir.replace(/\\/g, '/')}/`;
  const attrString = Object.entries(rootAttrs)
    .map(([k, v]) => ` ${k}="${escapeHtml(v)}"`)
    .join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#05070D" />
    <style id="sc-boot">html,body{margin:0;padding:0;background-color:#05070D;color:#f1f5f9;color-scheme:dark}html.sc-js #root>[data-seo-shell]{display:none!important}</style>
    <script>document.documentElement.classList.add('sc-js');</script>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <meta property="og:site_name" content="SpotCosmos" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="preload" as="style" href="${FONT_URL}" />
    <link
      href="${FONT_URL}"
      rel="stylesheet"
      media="print"
      onload="this.media='all'"
    />
    <noscript><link href="${FONT_URL}" rel="stylesheet" /></noscript>
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-VVBBF5XTDZ"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-VVBBF5XTDZ');
    </script>
  </head>
  <body class="bg-[#06080F] text-slate-100 antialiased selection:bg-blue-500/30 selection:text-white">
    <div id="root"${attrString}></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

function writePage(relDir, opts) {
  const outDir = path.join(rootDir, relDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), buildHtml({ relDir, ...opts }), 'utf8');
}

// 1. Dedicated Explore Atlas & Live Telemetry page
writePage('explore', {
  title: 'Explore Space Atlas & Live Telemetry — SpotCosmos',
  description:
    'Explore SpotCosmos: interactive star map, live ISS tracker, lunar phases, planetary weight meter, Solar System comparator, and missions.',
  rootAttrs: { 'data-page-kind': 'explore' },
});

// 2. Dedicated 3D Interactive Solar System page
writePage('solar-system-3d', {
  title: '3D Interactive Solar System — SpotCosmos',
  description:
    'Explore an interactive 3D Solar System model with smooth orbits, Saturn’s rings, Galilean moons, asteroid belts, and planet tracking.',
  rootAttrs: { 'data-page-kind': 'solar-system-3d' },
});

// 2b. Dedicated Junior Space Club cartoon school-student page
writePage('space-club', {
  title: 'Junior Space Club — Cartoon Solar System & Space Comics — SpotCosmos',
  description:
    'Fun cartoon planet characters, 3-panel space science comics, and an interactive Space Cadet Quiz designed for school students.',
  rootAttrs: { 'data-page-kind': 'space-club' },
});

// 2c. Dedicated Origin of the Universe & Cosmological Theories page
writePage('universe-origin', {
  title: 'Origin of the Universe & Cosmic Theories — SpotCosmos',
  description:
    'Explore a 7-stage cosmic timeline from the Big Bang to dark energy, comparing six universe origin theories and observational evidence.',
  rootAttrs: { 'data-page-kind': 'universe-origin' },
});

// 2d. Dedicated Celestial Bodies Field Guide page
writePage('celestial-bodies', {
  title: 'Types of Celestial Bodies in the Universe — SpotCosmos',
  description:
    'Visual field guide to stars, planets, moons, exoplanets, comets, nebulae, pulsars, supermassive black holes, galaxies, and quasars.',
  rootAttrs: { 'data-page-kind': 'celestial-bodies' },
});

// 2d-2. Dedicated Space Myth Buster Quick Reads page
writePage('space-myths', {
  title: 'Space Myth Buster — Engaging Quick Reads — SpotCosmos',
  description:
    'Bust 18 famous space myths with 40-second quick reads, physics proof, and an interactive quiz covering planets, black holes, the ISS, and solar storms.',
  rootAttrs: { 'data-page-kind': 'space-myths' },
});

// 2d-3. Dedicated Interactive Space Knowledge Quiz page
writePage('space-quiz', {
  title: 'Space Knowledge Quiz — 10-Star Astronomy Challenge — SpotCosmos',
  description:
    'Test your space knowledge across the Solar System, ISRO & global spaceflight, and black holes with instant explanations and a 10-star rating.',
  rootAttrs: { 'data-page-kind': 'space-quiz' },
});

// 2e. Dedicated Interactive Star Map page
writePage('star-map', {
  title: 'Interactive Night Sky Star Map — SpotCosmos',
  description:
    'Interactive planetarium star map with 1,750 stars, constellations, the Milky Way, Messier deep-sky objects, and live visible planets.',
  rootAttrs: { 'data-page-kind': 'star-map' },
});

// 2f. Dedicated ISS Live Tracking page
writePage('iss-live', {
  title: 'ISS Live Tracking & Orbital Telemetry — SpotCosmos',
  description:
    'Track the International Space Station live with real-time ground track, altitude, velocity, solar terminator, and visibility windows.',
  rootAttrs: { 'data-page-kind': 'iss-live' },
});

// 2g. Dedicated Moon Phase Live page
writePage('moon-phase', {
  title: 'Moon Phase Live & Lunar Cycle Calendar — SpotCosmos',
  description:
    'Check tonight’s live Moon phase, illumination percentage, lunar age, Earth-Moon distance, and upcoming New and Full Moon dates.',
  rootAttrs: { 'data-page-kind': 'moon-phase' },
});

// 2h. Dedicated Stargazing & Sky Tonight page
writePage('sky-tonight', {
  title: 'Stargazing & Sky Tonight — Dynamic Local Sky Planner — SpotCosmos',
  description:
    'Plan tonight’s stargazing with local twilight times, visible planets, constellations, deep-sky targets, and active meteor showers.',
  rootAttrs: { 'data-page-kind': 'sky-tonight' },
});

// 2i. Dedicated Space Weather & Aurora Tracker pages
writePage('space-weather', {
  title: 'Space Weather & Aurora Tracker — Live NOAA Alerts — SpotCosmos',
  description:
    'Track live NOAA solar flares, GOES X-ray flux, planetary Kp-index geomagnetic storms, solar wind speed, and Northern & Southern Lights aurora visibility.',
  rootAttrs: { 'data-page-kind': 'space-weather' },
});

writePage('solar-flares', {
  title: 'Solar Flare Alerts & X-Ray Flux Monitor — SpotCosmos',
  description:
    'Monitor live NOAA solar flare alerts, Radio Blackout scale (R0–R5), interactive 24H/3D/7D GOES X-ray flux charts, and active sunspot probabilities.',
  rootAttrs: { 'data-page-kind': 'solar-flares' },
});

writePage('geomagnetic-storms', {
  title: 'Geomagnetic Storm Forecast (Kp-Index) — SpotCosmos',
  description:
    'Track Earth’s live planetary Kp-index gauge, NOAA G1–G5 geomagnetic storms, DSCOVR solar wind speed and IMF Bz, plus 3-day storm forecasts.',
  rootAttrs: { 'data-page-kind': 'geomagnetic-storms' },
});

writePage('aurora-map', {
  title: 'Aurora Visibility Map — Northern & Southern Lights — SpotCosmos',
  description:
    'Explore the live NOAA OVATION auroral oval map for Northern, Southern, and Global views with day/night terminator, 90-minute forecast, and city checker.',
  rootAttrs: { 'data-page-kind': 'aurora-map' },
});

// 3. Dedicated pages for each of the 5 major discipline tabs
for (const cat of CATEGORIES) {
  writePage(cat.id, {
    title: `${cat.label} — SpotCosmos`,
    description: cat.description,
    rootAttrs: { 'data-page-kind': 'category', 'data-category-id': cat.id },
  });
}

// 4. Dedicated Space Timeline page
writePage('timeline', {
  title: 'Human Advancements in Space (1957–2030s) — SpotCosmos',
  description:
    'Sequential exhibition tracing humanity’s milestones in spaceflight from Sputnik 1 and Apollo to Webb and Artemis.',
  rootAttrs: { 'data-page-kind': 'timeline' },
});

// 5. Dedicated page for every one of the 28 sub-topic posts
for (const topic of TOPICS) {
  writePage(path.join('topics', topic.id), {
    title: `${topic.title} — SpotCosmos`,
    description: topic.desc,
    rootAttrs: {
      'data-page-kind': 'topic',
      'data-category-id': topic.categoryId,
      'data-topic-id': topic.id,
    },
  });
}

// 6. Dedicated Site Information & Legal pages
writePage('about', {
  title: 'About Us — SpotCosmos',
  description:
    'Learn about SpotCosmos, an independent astronomy, planetary atlas, and spaceflight guide covering ISRO, NASA, ESA, and live sky tools.',
  rootAttrs: { 'data-page-kind': 'about' },
});

writePage('contact', {
  title: 'Contact Us — SpotCosmos',
  description:
    'Contact the SpotCosmos editorial team for scientific corrections, mission updates, educational inquiries, or privacy and legal requests.',
  rootAttrs: { 'data-page-kind': 'contact' },
});

writePage('privacy', {
  title: 'Privacy Policy — SpotCosmos',
  description:
    'Read the SpotCosmos Privacy Policy covering Google Analytics, browser storage, optional GPS location, live NOAA/ISS feeds, and your privacy rights.',
  rootAttrs: { 'data-page-kind': 'privacy' },
});

writePage('terms', {
  title: 'Terms and Conditions — SpotCosmos',
  description:
    'Review SpotCosmos Terms and Conditions for educational use, live space weather & astronomy disclaimers, agency non-affiliation, and fair use policies.',
  rootAttrs: { 'data-page-kind': 'terms' },
});

const { count: sitemapCount } = writeSitemap({ rootDir });
console.log(
  `Generated ${15 + CATEGORIES.length + 1 + TOPICS.length + 4} dedicated MPA HTML pages and updated public/sitemap.xml (${sitemapCount} URLs).`
);
