import fs from 'node:fs';
import path from 'node:path';
import { CELESTIAL_BODIES, NAV_CATEGORIES, SPACE_TOPICS } from '../src/data/spaceData';
import { SPACE_MISSIONS } from '../src/data/missionsData';
import { HUMAN_SPACE_MILESTONES } from '../src/data/humanChronicleData';
import { CELESTIAL_BODY_TYPES } from '../src/data/celestialBodiesData';
import {
  COSMIC_EPOCHS,
  EVIDENCE_PILLARS,
  ORIGIN_THEORIES,
} from '../src/data/universeOriginData';
import { CARTOON_PLANETS, COMIC_EPISODES } from '../src/data/kidsSpaceData';
import { CONSTELLATIONS, NAMED_STARS } from '../src/data/starCatalog';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const SITE_ORIGIN = 'https://spotcosmos.com';

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function walkHtmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkHtmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function wrapSemanticPage(opts: {
  title: string;
  lead: string;
  bodyHtml: string;
}): string {
  return `
      <div class="min-h-screen bg-[#06080F] text-slate-100 px-6 py-10 max-w-5xl mx-auto">
        <header class="pb-6 border-b border-white/10">
          <a href="/" class="text-sm font-semibold uppercase tracking-[0.22em] text-white">SpotCosmos</a>
          <nav aria-label="Primary navigation" class="mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
            <a href="/explore/">Explore Atlas</a>
            <a href="/missions/">Space Missions</a>
            <a href="/sky-tonight/">Sky Tonight</a>
            <a href="/star-map/">Star Map</a>
            <a href="/iss-live/">ISS Live</a>
            <a href="/moon-phase/">Moon Phase</a>
            <a href="/solar-system-3d/">3D Solar System</a>
            <a href="/celestial-bodies/">Celestial Bodies</a>
            <a href="/universe-origin/">Origin of the Universe</a>
            <a href="/space-club/">Junior Space Club</a>
            <a href="/timeline/">Human Spaceflight Timeline</a>
          </nav>
        </header>
        <main class="py-8 space-y-6">
          <h1 class="text-3xl font-bold text-white">${esc(opts.title)}</h1>
          <p class="text-base text-slate-300 leading-relaxed">${esc(opts.lead)}</p>
          ${opts.bodyHtml}
        </main>
        <footer class="pt-6 border-t border-white/10 text-xs text-slate-400 space-y-2">
          <nav aria-label="Site information and legal" class="flex flex-wrap gap-4">
            <a href="/about/">About Us</a>
            <a href="/contact/">Contact</a>
            <a href="/privacy/">Privacy Policy</a>
            <a href="/terms/">Terms &amp; Conditions</a>
          </nav>
          <p>&copy; 2026 SpotCosmos. Astronomy, planetary science, and spaceflight atlas.</p>
        </footer>
      </div>
    `;
}

function buildPageSeoBody(routePath: string): {
  title: string;
  lead: string;
  bodyHtml: string;
  schemaType: 'WebSite' | 'Article' | 'WebPage';
} {
  // 1. Home page
  if (routePath === '/') {
    return {
      schemaType: 'WebSite',
      title: 'SpotCosmos — Interactive Astronomy, Planetary Atlas & Spaceflight Portal',
      lead:
        'Explore real-time interactive star maps, live International Space Station orbital telemetry, local Sky Tonight darkness schedules, 3D Solar System simulations, and verified Indian (ISRO) and international space mission archives.',
      bodyHtml: `
        <section class="space-y-4">
          <h2 class="text-xl font-semibold text-white">Your Complete Astronomy &amp; Spaceflight Atlas</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            SpotCosmos brings together live stargazing tools, interactive planetary science simulations, and verified aerospace mission archives in one fast, browser-native guide for students, educators, amateur astronomers, and spaceflight enthusiasts worldwide. Every interactive instrument runs directly in desktop and mobile browsers without requiring accounts, subscriptions, or software downloads.
          </p>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Real-Time Night Sky &amp; Live Observatory Suite</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Plan every observing session using our local Sky Tonight darkness calculator, live International Space Station ground-track monitor, and shaded lunar phase calendar. Inspect visible planets, bright navigation stars, seasonal constellations, deep-sky Messier targets, and active meteor showers tailored to your observing location. Launch the interactive Star Map to pan across the celestial sphere, examine ecliptic coordinates, and compare planetary surface gravity and atmospheric compositions inside the Solar System Explorer.
          </p>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">
            <li><a href="/sky-tonight/">Sky Tonight Planner</a> — Civil, nautical, and astronomical twilight timetables, Bortle sky ratings, and tonight’s best visible targets.</li>
            <li><a href="/star-map/">Interactive Star Map</a> — Real-time constellation lines, named stars, planets, and deep-sky objects plotted for your local horizon.</li>
            <li><a href="/iss-live/">ISS Live Tracker</a> — Real-time orbital coordinates, altitude, velocity, and visibility tracking for the International Space Station.</li>
            <li><a href="/moon-phase/">Live Moon Phase Calendar</a> — Illumination percentage, lunar age, libration details, and upcoming new and full moon dates.</li>
            <li><a href="/solar-system-3d/">3D Solar System Model</a> — Interactive WebGL orbital model featuring all eight planets, major moons, rings, and physical readouts.</li>
          </ul>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Indian (ISRO) &amp; International Space Exploration Archives</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Browse filterable mission dossiers covering India’s landmark ISRO programs—including Chandrayaan-1, Chandrayaan-2, Chandrayaan-3, Chandrayaan-4, Mangalyaan, Aditya-L1, Gaganyaan, and NISAR—alongside historic and active NASA, ESA, JAXA, and international deep-space voyages such as Apollo, Artemis, Voyager, Cassini-Huygens, Europa Clipper, Parker Solar Probe, Hubble, and the James Webb Space Telescope. Explore our 14-chapter Human Spaceflight Chronicle, Origin of the Universe timeline, Celestial Bodies field guide, and the illustrated Junior Space Club designed for young learners and classrooms.
          </p>
        </section>
      `,
    };
  }

  // 2. Topic pages (/topics/<id>/)
  const topicMatch = routePath.match(/^\/topics\/([^/]+)\/$/);
  if (topicMatch) {
    const topic = SPACE_TOPICS.find((t) => t.id === topicMatch[1]);
    if (topic) {
      const related = SPACE_TOPICS.filter(
        (t) => t.categoryId === topic.categoryId && t.id !== topic.id
      ).slice(0, 4);

      const specsList = topic.specs
        .map(
          (m) =>
            `<li><strong>${esc(m.label)}:</strong> ${esc(m.value)}${m.unit ? ` ${esc(m.unit)}` : ''}</li>`
        )
        .join('\n');
      const findingsList = topic.keyFindings
        .map((h) => `<li>${esc(h)}</li>`)
        .join('\n');
      const bodyParas = topic.bodyParagraphs
        .map((p) => `<p class="text-sm text-slate-300 leading-relaxed">${esc(p)}</p>`)
        .join('\n');
      const relatedLinks = related
        .map(
          (r) =>
            `<li><a href="/topics/${esc(r.id)}/">${esc(r.title)}</a> — ${esc(r.subtitle)}</li>`
        )
        .join('\n');

      return {
        schemaType: 'Article',
        title: `${topic.title} — ${topic.subTopicLabel}`,
        lead: `${topic.subtitle} ${topic.leadParagraph}`,
        bodyHtml: `
          <article class="space-y-5">
            <p class="text-xs text-slate-400">Category: ${esc(topic.categoryLabel)} · ${esc(topic.readTime)} · ${esc(topic.date)} · Coordinates ${esc(topic.coordinates)}</p>
            <section class="space-y-3">
              <h2 class="text-xl font-semibold text-white">Key Scientific Measurements &amp; Specifications</h2>
              <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1">${specsList}</ul>
            </section>
            <section class="space-y-3">
              <h2 class="text-xl font-semibold text-white">Key Takeaways &amp; Scientific Findings</h2>
              <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1">${findingsList}</ul>
            </section>
            <section class="space-y-3">
              <h2 class="text-xl font-semibold text-white">In-Depth Science Overview</h2>
              ${bodyParas}
            </section>
            <section class="space-y-3">
              <h2 class="text-xl font-semibold text-white">Related Astronomy &amp; Spaceflight Guides on SpotCosmos</h2>
              <p class="text-sm text-slate-300 leading-relaxed">
                Continue exploring verified planetary science, orbital missions, and observatory findings across SpotCosmos. Pair this guide with our interactive <a href="/solar-system-3d/">3D Solar System</a>, <a href="/sky-tonight/">Sky Tonight planner</a>, and <a href="/missions/">Space Missions catalog</a>.
              </p>
              <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${relatedLinks}</ul>
            </section>
          </article>
        `,
      };
    }
  }

  // 3. Category pages (/solar-system/, /deep-universe/, /observatories/, /human-spaceflight/)
  const cat = NAV_CATEGORIES.find((c) => `/${c.id}/` === routePath);
  if (cat && cat.id !== 'missions') {
    const catTopics = SPACE_TOPICS.filter((t) => t.categoryId === cat.id);
    const itemsHtml = catTopics
      .map(
        (t) => `
          <article class="space-y-1.5">
            <h3 class="text-base font-semibold text-white"><a href="/topics/${esc(t.id)}/">${esc(t.title)}</a></h3>
            <p class="text-sm text-slate-300 leading-relaxed">${esc(t.subtitle)} ${esc(t.leadParagraph)}</p>
          </article>`
      )
      .join('\n');

    return {
      schemaType: 'WebPage',
      title: `${cat.label} — SpotCosmos Atlas`,
      lead: `${cat.shortDescription} Explore peer-reviewed astronomy essays, mission profiles, scientific measurements, and interactive reference diagrams compiled on SpotCosmos.`,
      bodyHtml: `
        <section class="space-y-5">
          <h2 class="text-xl font-semibold text-white">Featured ${esc(cat.label)} Guides (${catTopics.length} Articles)</h2>
          ${itemsHtml}
        </section>
      `,
    };
  }

  // 4. Explore page
  if (routePath === '/explore/') {
    const featuredTopics = SPACE_TOPICS.slice(0, 8)
      .map(
        (t) =>
          `<li><a href="/topics/${esc(t.id)}/"><strong>${esc(t.title)}</strong></a> — ${esc(t.subtitle)}</li>`
      )
      .join('\n');

    return {
      schemaType: 'WebPage',
      title: 'Explore the SpotCosmos Space Atlas & Live Telemetry',
      lead:
        'Search across planets, missions, constellations, stars, and cosmology guides—or jump directly into our interactive Sky Tonight planner, Star Map, ISS live tracker, 3D Solar System, and ISRO & global space mission catalog.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Interactive Sky Observatories &amp; Space Simulators</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            SpotCosmos turns complex astronomical ephemerides into fast, intuitive web tools. Inspect tonight’s darkness windows and visible planets in <a href="/sky-tonight/">Sky Tonight</a>, navigate constellations and deep-sky targets on the <a href="/star-map/">Interactive Star Map</a>, track the <a href="/iss-live/">International Space Station</a> in real time, monitor lunar illumination on the <a href="/moon-phase/">Moon Phase tracker</a>, and pilot the interactive <a href="/solar-system-3d/">3D Solar System</a>.
          </p>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Featured Astronomy &amp; Spaceflight Guides</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-2">${featuredTopics}</ul>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Special Educational Guides</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Learn how the cosmos evolved from inflation to dark energy in our <a href="/universe-origin/">Origin of the Universe</a> guide, compare twelve distinct families of worlds and stars in the <a href="/celestial-bodies/">Celestial Bodies Field Guide</a>, trace crewed orbital history in the <a href="/timeline/">Human Spaceflight Chronicle</a>, or explore illustrated space comics and quizzes in the <a href="/space-club/">Junior Space Club</a>.
          </p>
        </section>
      `,
    };
  }

  // 5. Missions page
  if (routePath === '/missions/') {
    const missionItems = SPACE_MISSIONS.slice(0, 14)
      .map(
        (m) =>
          `<li><strong>${esc(m.name)} (${esc(m.agency)} · ${esc(m.launchDate)}):</strong> ${esc(m.summary)}</li>`
      )
      .join('\n');

    return {
      schemaType: 'WebPage',
      title: 'Indian (ISRO) & International Space Missions Catalog',
      lead:
        'Filter and inspect landmark Indian Space Research Organisation (ISRO) programs—Chandrayaan 1 through 4, Mangalyaan, Aditya-L1, Gaganyaan, and NISAR—alongside flagship NASA, ESA, JAXA, and international missions across the Moon, Mars, Earth orbit, and deep space.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Featured Space Missions (${SPACE_MISSIONS.length} Tracked Programs)</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Every mission dossier on SpotCosmos compiles launch vehicle specifications, target destination, orbital trajectory milestones, scientific objectives, and current operational status from primary space agency archives.
          </p>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-2">${missionItems}</ul>
        </section>
      `,
    };
  }

  // 6. Sky Tonight
  if (routePath === '/sky-tonight/') {
    return {
      schemaType: 'WebPage',
      title: 'Stargazing & Sky Tonight — Local Darkness & Visibility Planner',
      lead:
        'Calculate tonight’s civil, nautical, and astronomical twilight times, stargazing quality score, Moon phase illumination, visible planets, seasonal constellations, bright stars, deep-sky Messier targets, and active meteor showers for your city.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Real-Time Local Stargazing Forecast</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            SpotCosmos Sky Tonight computes real-time solar altitude, lunar illumination, horizon coordinates, and astronomical darkness windows directly inside your browser. Choose from major global observing cities or optionally share your device GPS location—your coordinates stay strictly on your device and are never transmitted to any server.
          </p>
          <h2 class="text-xl font-semibold text-white">What You Can Plan Tonight</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">
            <li><strong>24-Hour Time Scrubber:</strong> Slide smoothly from sunset through astronomical dusk, midnight culmination, and pre-dawn twilight to see exactly when planets and constellations rise above your horizon.</li>
            <li><strong>Planets &amp; Moon Visibility:</strong> Track Mercury, Venus, Mars, Jupiter, Saturn, Uranus, and Neptune alongside lunar phase age and moonrise/moonset schedules.</li>
            <li><strong>Brightest Stars &amp; Deep-Sky Targets:</strong> Identify first-magnitude navigation stars, Orion, Cassiopeia, Scorpius, the Andromeda Galaxy, Orion Nebula, and Pleiades open cluster.</li>
            <li><strong>Active Meteor Showers:</strong> Check peak zenithal hourly rates and radiant elevations for Quadrantids, Lyrids, Perseids, Orionids, Leonids, and Geminids.</li>
          </ul>
          <p class="text-sm text-slate-300 leading-relaxed">
            For best night-vision adaptation, allow 20 to 30 minutes away from bright white screens, look away from artificial streetlights, and consult our <a href="/star-map/">Interactive Star Map</a> and <a href="/moon-phase/">Moon Phase tracker</a> before stepping outside.
          </p>
        </section>
      `,
    };
  }

  // 7. Star Map
  if (routePath === '/star-map/') {
    const sampleConstellations = CONSTELLATIONS.slice(0, 12)
      .map((c) => `${c.name} (${c.season})`)
      .join(', ');
    const sampleStars = NAMED_STARS.slice(0, 12)
      .map((s) => `${s.name} (mag ${s.mag.toFixed(1)})`)
      .join(', ');

    return {
      schemaType: 'WebPage',
      title: 'Interactive Star Map — Real-Time Celestial Sphere & Constellations',
      lead:
        'Explore the live night sky above your location with an interactive planetarium sky dome showing named stars, constellation stick figures, the Milky Way galactic band, ecliptic path, Moon, visible planets, and deep-sky objects.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Live Celestial Navigation &amp; Star Catalog</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            The SpotCosmos Interactive Star Map calculates local sidereal time, right ascension, declination, altitude, and azimuth in real time so you can identify overhead stars and constellations from anywhere on Earth. Toggle constellation boundaries, deep-sky Messier nebulae, horizon cardinal directions, and time-lapse playback to preview how the sky rotates over the next 24 hours.
          </p>
          <p class="text-sm text-slate-300 leading-relaxed">
            <strong>Featured Constellations Mapped:</strong> ${esc(sampleConstellations)}, and many more northern and southern hemisphere patterns.
          </p>
          <p class="text-sm text-slate-300 leading-relaxed">
            <strong>Prominent Catalog Stars:</strong> ${esc(sampleStars)}. Pair the Star Map with our <a href="/sky-tonight/">Sky Tonight planner</a> and <a href="/iss-live/">ISS Live orbital monitor</a> for complete backyard observing sessions.
          </p>
        </section>
      `,
    };
  }

  // 8. ISS Live
  if (routePath === '/iss-live/') {
    return {
      schemaType: 'WebPage',
      title: 'Live ISS Orbital Tracker — Real-Time Position & Telemetry',
      lead:
        'Monitor the International Space Station as it orbits Earth at approximately 27,600 kilometers per hour and 408 kilometers altitude, completing roughly 15.5 orbits every 24 hours.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Real-Time Low Earth Orbit Telemetry</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            The International Space Station (ISS) is humanity’s permanently crewed microgravity research laboratory in Low Earth Orbit. Orbiting at an inclination of 51.6 degrees, the station sweeps over more than 90 percent of Earth’s populated surface and experiences 16 orbital sunrises and sunsets every single day. Our live orbital monitor projects the station’s real-time sub-satellite ground track across continents and oceans, showing latitude, longitude, groundspeed, altitude, and whether the spacecraft is flying through sunlight or Earth’s shadow.
          </p>
          <h2 class="text-xl font-semibold text-white">How to Spot the Space Station Overhead</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Because of its massive solar array wings spanning over 100 meters, the ISS is frequently the third-brightest object in the night sky after the Sun and Moon. It appears to the unaided eye as a steady, fast-moving white point of light gliding smoothly across the constellations without flashing aviation lights. Best visibility occurs within two hours after sunset or before sunrise, when observers on the ground are in darkness while the station 408 kilometers overhead remains bathed in direct sunlight. Combine this tracker with our <a href="/sky-tonight/">Sky Tonight planner</a>, <a href="/star-map/">Interactive Star Map</a>, and <a href="/timeline/">Human Spaceflight Chronicle</a> to follow orbital crews and scientific expeditions.
          </p>
        </section>
      `,
    };
  }

  // 9. Moon Phase
  if (routePath === '/moon-phase/') {
    return {
      schemaType: 'WebPage',
      title: 'Live Moon Phase & Lunar Illumination Calendar — SpotCosmos',
      lead:
        'Inspect tonight’s exact lunar phase, sunlit illumination percentage, lunar cycle age in days, Earth-Moon orbital distance, and upcoming New Moon, First Quarter, Full Moon, and Last Quarter dates.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Understanding the 29.53-Day Synodic Lunar Cycle</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            As the Moon orbits Earth every 29.53 days from one New Moon to the next, the changing geometry between the Sun, Earth, and Moon reveals eight classic phases: New Moon, Waxing Crescent, First Quarter, Waxing Gibbous, Full Moon, Waning Gibbous, Last Quarter, and Waning Crescent. SpotCosmos renders a physically shaded lunar disc synchronized to the current UTC time so skywatchers, educators, and astrophotographers can plan lunar crater observations, eclipses, and dark-sky imaging sessions accurately.
          </p>
          <h2 class="text-xl font-semibold text-white">Best Phases for Telescopes &amp; Deep-Sky Stargazing</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            For viewing lunar craters such as Tycho, Copernicus, and Clavius alongside mountain ridges and mare basins through binoculars or a backyard telescope, Waxing Crescent, First Quarter, and Last Quarter phases offer the sharpest topographic contrast along the day-night terminator line where low-angle sunlight casts long shadows. Conversely, deep-sky observers hunting faint galaxies, emission nebulae, and meteor showers prefer the dark week surrounding New Moon when natural skyglow is minimal. Explore past and upcoming lunar landings—including Chandrayaan-3, Apollo, and Artemis—in our <a href="/missions/">Space Missions catalog</a> and <a href="/sky-tonight/">Sky Tonight planner</a>.
          </p>
        </section>
      `,
    };
  }

  // 10. 3D Solar System
  if (routePath === '/solar-system-3d/') {
    const planetsList = CELESTIAL_BODIES.map(
      (b) =>
        `<li><strong>${esc(b.name)} (${esc(b.classification)} · ${esc(b.orbitAu)} AU):</strong> ${esc(b.summary)} Surface gravity is ${esc(b.gravityMs2)} m/s² with an orbital period of ${esc(b.orbitalPeriodLabel)}.</li>`
    ).join('\n');

    return {
      schemaType: 'WebPage',
      title: 'Interactive 3D Solar System Explorer — SpotCosmos',
      lead:
        'Orbit the Sun and all eight planets in a real-time interactive 3D WebGL space model. Zoom smoothly to Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune to inspect moons, ring systems, orbital speeds, and planetary science readouts.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Worlds Inside Our 3D Solar System Model</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Drag to rotate the orbital camera, scroll or pinch to zoom from the scorching inner rocky worlds out to the icy outer giants, adjust simulation playback speed, and select any world to lock onto its orbit and compare atmospheric composition, radius, gravity, and temperature readouts.
          </p>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${planetsList}</ul>
        </section>
      `,
    };
  }

  // 11. Origin of the Universe
  if (routePath === '/universe-origin/') {
    const epochsHtml = COSMIC_EPOCHS.map(
      (e) =>
        `<li><strong>Stage ${e.step} — ${esc(e.title)} (${esc(e.ageLabel)}):</strong> ${esc(e.summary)}</li>`
    ).join('\n');
    const theoriesHtml = ORIGIN_THEORIES.map(
      (t) => `<li><strong>${esc(t.name)}:</strong> ${esc(t.oneLiner)} ${esc(t.howItWorks)}</li>`
    ).join('\n');
    const evidenceHtml = EVIDENCE_PILLARS.map(
      (p) => `<li><strong>${esc(p.title)}:</strong> ${esc(p.explanation)}</li>`
    ).join('\n');

    return {
      schemaType: 'Article',
      title: 'Origin of the Universe — Cosmic Timeline, Theories & Evidence',
      lead:
        'Journey through 13.8 billion years of cosmic history from the Big Bang and rapid inflation to the Cosmic Microwave Background, first stars, galaxy formation, and accelerating dark energy expansion.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">7 Major Epochs of Cosmic History</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${epochsHtml}</ul>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Cosmological Theories Compared</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${theoriesHtml}</ul>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Observational Evidence Pillars</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${evidenceHtml}</ul>
        </section>
      `,
    };
  }

  // 12. Celestial Bodies
  if (routePath === '/celestial-bodies/') {
    const bodyList = CELESTIAL_BODY_TYPES.map(
      (b) => `<li><strong>${esc(b.name)} (${esc(b.groupLabel)}):</strong> ${esc(b.brief)}</li>`
    ).join('\n');

    return {
      schemaType: 'WebPage',
      title: 'Celestial Bodies Field Guide — Stars, Planets, Black Holes & Galaxies',
      lead:
        'Explore twelve fundamental families of cosmic objects—from rocky planets, moons, asteroids, and comets to main-sequence stars, neutron stars, nebulae, supermassive black holes, and spiral galaxies.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">12 Celestial Object Families Explained</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Filter celestial objects by Solar System worlds, stellar evolution stages, or deep-universe structures, and inspect real measurements, formation physics, and notable examples observed by ground and space telescopes.
          </p>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${bodyList}</ul>
        </section>
      `,
    };
  }

  // 13. Human Spaceflight Timeline
  if (routePath === '/timeline/') {
    const chaptersHtml = HUMAN_SPACE_MILESTONES.map(
      (m) =>
        `<li><strong>${esc(m.year)} — ${esc(m.title)}:</strong> ${esc(m.subtitle)} ${esc(m.narrative)}</li>`
    ).join('\n');

    return {
      schemaType: 'Article',
      title: 'Human Spaceflight Chronicle — Complete 14-Chapter Orbital History',
      lead:
        'Trace humanity’s journey beyond Earth’s atmosphere from Sputnik and Yuri Gagarin’s Vostok 1 flight through the Apollo Moon landings, Space Shuttle, Mir, International Space Station, Gaganyaan, and Artemis lunar exploration.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Sequential Milestones of Crewed Spaceflight</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${chaptersHtml}</ul>
        </section>
      `,
    };
  }

  // 14. Junior Space Club
  if (routePath === '/space-club/') {
    const planetsHtml = CARTOON_PLANETS.map(
      (p) =>
        `<li><strong>${esc(p.name)} — ${esc(p.nickname)}:</strong> ${esc(p.superpower)}. ${esc(p.coolFact)}</li>`
    ).join('\n');
    const comicsHtml = COMIC_EPISODES.map(
      (c) => `<li><strong>${esc(c.title)}:</strong> ${esc(c.takeaway)}</li>`
    ).join('\n');

    return {
      schemaType: 'WebPage',
      title: 'Junior Space Club — Kid-Friendly Astronomy Comics, Planets & Quizzes',
      lead:
        'A safe, colorful, science-accurate space discovery corner created for school students and young explorers—featuring illustrated planet profiles, mini space comics, and an interactive Space Cadet Quiz.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Meet the Planets of Our Solar System</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${planetsHtml}</ul>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Illustrated Space Adventure Comics</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Follow Captain Nova and Astro Pup as they explore gravity, lunar footprints, Saturn’s icy rings, and Mars rovers, then test your space knowledge in our interactive multiple-choice Space Cadet Quiz.
          </p>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${comicsHtml}</ul>
        </section>
      `,
    };
  }

  // 15. About Us
  if (routePath === '/about/') {
    return {
      schemaType: 'WebPage',
      title: 'About SpotCosmos — Independent Astronomy & Spaceflight Atlas',
      lead:
        'SpotCosmos (spotcosmos.com) is an independent space exploration, astronomy, and planetary science educational portal created to make cosmic knowledge clear, visual, and scientifically accurate for students and skywatchers everywhere.',
      bodyHtml: `
        <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Our Mission</h2>
          <p>
            SpotCosmos bridges the gap between technical astrophysics papers and brief space headlines. Whether you are a student preparing a school science presentation, an amateur astronomer checking tonight’s darkness windows, or a spaceflight follower tracking Indian (ISRO) and international planetary missions, we present verified cosmic facts inside a fast, distraction-free web atlas that requires no accounts, subscriptions, or paywalls.
          </p>
          <h2 class="text-xl font-semibold text-white">What You Can Explore on SpotCosmos</h2>
          <ul class="list-disc pl-5 space-y-1.5">
            <li><strong>Indian &amp; International Space Missions:</strong> Filterable dossiers covering ISRO programs—Chandrayaan 1 through 4, Mangalyaan, Aditya-L1, and Gaganyaan—alongside NASA, ESA, and JAXA voyages.</li>
            <li><strong>Stargazing &amp; Live Sky Tools:</strong> Local Sky Tonight twilight calculator, interactive Star Map, real-time ISS orbital tracker, and shaded Moon Phase calendar.</li>
            <li><strong>3D Solar System &amp; Cosmology:</strong> Interactive WebGL Solar System model, 12-family Celestial Bodies field guide, Origin of the Universe timeline, and Junior Space Club.</li>
          </ul>
          <h2 class="text-xl font-semibold text-white">Editorial Standards &amp; Independence</h2>
          <p>
            Mission timelines, orbital elements, and scientific measurements on SpotCosmos are compiled from publicly published archives maintained by ISRO, NASA, ESA, JAXA, CSA, and peer-reviewed astronomy observatories. SpotCosmos is an independent educational publication and is not officially affiliated with or endorsed by any government or commercial space agency.
          </p>
        </section>
      `,
    };
  }

  // 16. Contact
  if (routePath === '/contact/') {
    return {
      schemaType: 'WebPage',
      title: 'Contact SpotCosmos — Editorial Feedback, Corrections & Inquiries',
      lead:
        'Reach the SpotCosmos editorial team with astronomy questions, scientific or mission data corrections, new topic suggestions, educator requests, or privacy and legal inquiries.',
      bodyHtml: `
        <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Direct Email Contact</h2>
          <p>
            You can contact SpotCosmos directly at <a href="mailto:achintya0019@gmail.com">achintya0019@gmail.com</a>. We review and respond to legitimate reader inquiries, mission schedule updates, school resource requests, and legal or privacy notices within two to five business days.
          </p>
          <h2 class="text-xl font-semibold text-white">Submitting Scientific or Mission Data Corrections</h2>
          <p>
            Because orbital launch windows, spacecraft telemetry, and astronomical discoveries evolve continuously, reader feedback helps keep SpotCosmos accurate and up to date. When suggesting a correction, please include the SpotCosmos page URL and a reference to a primary space agency release or peer-reviewed scientific source such as ISRO, NASA, ESA, or JAXA so our editorial team can verify and publish updates promptly.
          </p>
          <h2 class="text-xl font-semibold text-white">Educators, Classrooms &amp; New Topic Suggestions</h2>
          <p>
            Teachers, astronomy clubs, and students are welcome to recommend upcoming launches, deep-sky observing guides, or interactive classroom simulations they would like to see added to the SpotCosmos atlas.
          </p>
          <h2 class="text-xl font-semibold text-white">Privacy-First Inquiry Composer</h2>
          <p>
            SpotCosmos operates as a static, privacy-respecting educational site without server-side user databases. Our on-page inquiry composer prepares a formatted email directly in your own mail application or copies it to your clipboard without storing your personal input on external servers. For details on analytics or cookies, please review our <a href="/privacy/">Privacy Policy</a> and <a href="/terms/">Terms and Conditions</a>.
          </p>
        </section>
      `,
    };
  }

  // 17. Privacy Policy
  if (routePath === '/privacy/') {
    return {
      schemaType: 'WebPage',
      title: 'Privacy Policy — SpotCosmos',
      lead:
        'How SpotCosmos (spotcosmos.com) handles aggregated Google Analytics 4 traffic insights, browser local storage preferences, optional Sky Tonight GPS location access, and your privacy rights.',
      bodyHtml: `
        <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Overview &amp; Minimal Data Collection</h2>
          <p>
            SpotCosmos is operated as a static educational website designed to minimize personal data collection by default. We do not require user accounts, logins, passwords, or payment details, and we never sell personal information or build behavioral advertising profiles. If you choose to email us directly, we use your email address and message strictly to respond to your inquiry.
          </p>
          <h2 class="text-xl font-semibold text-white">Google Analytics, Browser Storage &amp; Optional Location</h2>
          <p>
            We use Google Analytics 4 (GA4) to understand aggregated readership patterns and improve our astronomy articles and interactive tools. Small interface preferences—such as your preferred starfield animation speed, Space Fact of the Day viewed date, and chosen stargazing city—are saved strictly inside your own browser’s localStorage and can be cleared anytime through browser settings. On the Sky Tonight page, GPS location access is strictly optional, never requested automatically on page load, and processed solely inside your browser to compute local twilight and horizon coordinates.
          </p>
          <h2 class="text-xl font-semibold text-white">Hosting, Children’s Privacy &amp; Your Privacy Rights</h2>
          <p>
            SpotCosmos is hosted on Cloudflare Pages and loads web typography from Google Fonts. Sections such as Junior Space Club are built safely for school students and families without public comment threads, user accounts, or profile forms. Depending on your jurisdiction—including GDPR, CCPA/CPRA, or India’s Digital Personal Data Protection Act—you may request access to or deletion of any email correspondence by contacting <a href="mailto:achintya0019@gmail.com">achintya0019@gmail.com</a>.
          </p>
        </section>
      `,
    };
  }

  // 18. Terms & Conditions
  return {
    schemaType: 'WebPage',
    title: 'Terms and Conditions — SpotCosmos',
    lead:
      'Clear, fair terms governing your educational use of SpotCosmos (spotcosmos.com), our interactive astronomy calculators, 3D orbital models, and spaceflight archives.',
    bodyHtml: `
      <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
        <h2 class="text-xl font-semibold text-white">Educational Purpose &amp; Scientific Accuracy</h2>
        <p>
          All articles, mission catalogs, launch windows, daily space science facts, interactive star maps, ISS orbital projections, lunar phase displays, 3D Solar System simulations, and Sky Tonight calculations published on SpotCosmos are provided strictly for general educational, informational, and recreational stargazing purposes. While we carefully verify scientific figures against agency documentation, launch dates change frequently and in-browser astronomical models are simplified approximations. SpotCosmos must not be relied upon for aviation, maritime navigation, safety-critical timing, or telescope solar-pointing safety; never view the Sun without certified solar-viewing filters.
        </p>
        <h2 class="text-xl font-semibold text-white">No Official Space Agency Affiliation &amp; Fair Use</h2>
        <p>
          SpotCosmos is an independent educational web publication and is not affiliated with, sponsored by, or endorsed by ISRO, NASA, ESA, JAXA, CSA, SpaceX, or any other government or commercial aerospace organization. Students, teachers, and individual learners are welcome to share links and cite brief excerpts for non-commercial educational use with attribution to spotcosmos.com. Automated scraping that degrades site availability or commercial redistribution without prior written consent is prohibited.
        </p>
        <h2 class="text-xl font-semibold text-white">Disclaimers, Limitation of Liability &amp; Contact</h2>
        <p>
          SpotCosmos is provided on an as-is and as-available basis without express or implied warranties of uninterrupted availability or completeness. For any questions regarding these Terms and Conditions, email <a href="mailto:achintya0019@gmail.com">achintya0019@gmail.com</a> or visit our <a href="/contact/">Contact page</a>.
        </p>
      </section>
    `,
  };
}

function countWords(html: string): number {
  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .trim();
  if (!plain) return 0;
  return plain.split(/\s+/).length;
}

const files = walkHtmlFiles(ROOT_DIR);
let minWords = Infinity;
let maxWords = 0;
let updatedCount = 0;

for (const filePath of files) {
  const rel = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
  const routePath = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
  const canonicalUrl = `${SITE_ORIGIN}${routePath}`;
  let html = fs.readFileSync(filePath, 'utf8');

  const seo = buildPageSeoBody(routePath);
  const innerHtml = wrapSemanticPage(seo);

  // Inject Schema.org JSON-LD into <head> if not already present
  if (!html.includes('application/ld+json')) {
    const ldJson =
      seo.schemaType === 'WebSite'
        ? {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'SpotCosmos',
            url: SITE_ORIGIN,
            description: seo.lead,
            publisher: {
              '@type': 'Organization',
              name: 'SpotCosmos',
              url: SITE_ORIGIN,
              logo: `${SITE_ORIGIN}/favicon.svg`,
            },
          }
        : {
            '@context': 'https://schema.org',
            '@type': seo.schemaType,
            name: seo.title,
            headline: seo.title,
            url: canonicalUrl,
            description: seo.lead,
            isPartOf: {
              '@type': 'WebSite',
              name: 'SpotCosmos',
              url: SITE_ORIGIN,
            },
          };

    const ldScript = `    <script type="application/ld+json">\n      ${JSON.stringify(ldJson)}\n    </script>\n  </head>`;
    html = html.replace('  </head>', ldScript);
  }

  // Populate <div id="root" ...>...</div> (preserving any data-* attributes on #root!)
  const rootPattern = /(<div id="root"[^>]*>)[\s\S]*?(<\/div>\s*<script type="module")/;
  if (!rootPattern.test(html)) {
    throw new Error(`Could not find #root mount point in ${rel}`);
  }
  html = html.replace(rootPattern, `$1${innerHtml}$2`);

  fs.writeFileSync(filePath, html, 'utf8');
  updatedCount++;

  const words = countWords(innerHtml);
  if (words < minWords) minWords = words;
  if (words > maxWords) maxWords = words;
  if (words < 250) {
    console.warn(`WARNING: ${rel} has only ${words} words!`);
  }
}

console.log(
  `Pre-rendered semantic SEO HTML + JSON-LD across ${updatedCount} pages (word count range: ${minWords}–${maxWords} words/page).`
);
