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
import { SPACE_MYTHS } from '../src/data/spaceMythsData';
import { QUIZ_CATEGORIES, SPACE_QUIZ_QUESTIONS } from '../src/data/spaceQuizData';
import { SCALE_MILESTONES } from '../src/data/scaleOfSpaceData';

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
      <div data-seo-shell="" class="min-h-screen bg-[#06080F] text-slate-100 px-4 sm:px-6 py-8 sm:py-10 max-w-5xl mx-auto break-words">
        <header class="pb-6 border-b border-white/10">
          <a href="/" class="inline-block py-1 text-sm font-semibold uppercase tracking-[0.2em] text-white">SpotCosmos</a>
          <nav aria-label="Primary navigation" class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-300">
            <a href="/explore/" class="py-1">Explore Atlas</a>
            <a href="/missions/" class="py-1">Space Missions</a>
            <a href="/sky-tonight/" class="py-1">Sky Tonight</a>
            <a href="/star-map/" class="py-1">Star Map</a>
            <a href="/iss-live/" class="py-1">ISS Live</a>
            <a href="/moon-phase/" class="py-1">Moon Phase</a>
            <a href="/space-weather/" class="py-1">Space Weather &amp; Aurora</a>
            <a href="/solar-system-3d/" class="py-1">3D Solar System</a>
            <a href="/scale-of-space/" class="py-1">Scale of Space</a>
            <a href="/celestial-bodies/" class="py-1">Celestial Bodies</a>
            <a href="/space-myths/" class="py-1">Space Myth Buster</a>
            <a href="/space-quiz/" class="py-1">Space Quiz</a>
            <a href="/universe-origin/" class="py-1">Origin of the Universe</a>
            <a href="/space-club/" class="py-1">Junior Space Club</a>
            <a href="/timeline/" class="py-1">Human Spaceflight Timeline</a>
          </nav>
        </header>
        <main class="py-8 space-y-6">
          <h1 class="text-2xl sm:text-3xl font-bold text-white leading-tight">${esc(opts.title)}</h1>
          <p class="text-sm sm:text-base text-slate-300 leading-relaxed">${esc(opts.lead)}</p>
          ${opts.bodyHtml}
        </main>
        <footer class="pt-6 border-t border-white/10 text-xs sm:text-sm text-slate-400 space-y-2">
          <nav aria-label="Site information and legal" class="flex flex-wrap gap-x-4 gap-y-2">
            <a href="/about/" class="py-1">About Us</a>
            <a href="/contact/" class="py-1">Contact</a>
            <a href="/privacy/" class="py-1">Privacy Policy</a>
            <a href="/terms/" class="py-1">Terms &amp; Conditions</a>
          </nav>
          <p>&copy; 2026 SpotCosmos. Interactive astronomy, planetary atlas, and spaceflight guide.</p>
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
  // 1. Home page (~950+ words matching SpaceHomeHero.tsx 1:1 with full H1-in-body alignment)
  if (routePath === '/') {
    return {
      schemaType: 'WebSite',
      title: 'SpotCosmos — Interactive Astronomy, Planetary Atlas & Spaceflight Guide',
      lead:
        'Explore real-time interactive star maps, live International Space Station orbital telemetry, local Sky Tonight darkness schedules, 3D planetary gravity simulations, and verified Indian (ISRO) and international spaceflight mission archives across one fast astronomy guide.',
      bodyHtml: `
        <section class="space-y-4">
          <h2 class="text-xl font-semibold text-white">Your Complete Interactive Astronomy, Planetary Atlas &amp; Spaceflight Guide</h2>
          <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
            SpotCosmos brings together live stargazing instruments, interactive planetary science simulations, and verified spaceflight archives in one fast, browser-native guide for students, educators, amateur astronomers, and night-sky observers worldwide. Every interactive astronomy tool runs smoothly on mobile phones, tablets, and desktop screens without requiring accounts, subscriptions, or software downloads.
          </p>
        </section>

        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Real-Time Night Sky &amp; Live Observatory Suite</h2>
          <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
            Plan every backyard astronomy session using our local Sky Tonight darkness calculator, real-time International Space Station ground-track monitor, and shaded lunar phase calendar. Inspect visible planets, bright navigation stars, seasonal constellations, deep-sky Messier targets, and active meteor showers tailored to your observing location. Launch the interactive Star Map to pan across the celestial sphere, examine ecliptic coordinates, and compare planetary surface gravity and atmospheric compositions inside the Solar System Atlas.
          </p>
          <ul class="list-disc pl-5 text-sm sm:text-base text-slate-300 space-y-2">
            <li><a href="/sky-tonight/">Sky Tonight Planner</a> — Local civil, nautical, and astronomical twilight schedules paired with clear observing ratings, Bortle sky guidance, and tonight’s best visible planets and constellations.</li>
            <li><a href="/star-map/">Interactive Star Map</a> — Real-time constellation lines, named navigation stars, visible planets, the Milky Way band, and deep-sky objects plotted for your local horizon.</li>
            <li><a href="/iss-live/">ISS Live Tracker</a> — Real-time orbital coordinates, altitude near 408 kilometers, groundspeed, and sunlit visibility windows for the International Space Station.</li>
            <li><a href="/moon-phase/">Live Moon Phase Calendar</a> — Current illumination percentage, lunar cycle age, libration details, and upcoming New Moon, First Quarter, Full Moon, and Last Quarter dates.</li>
            <li><a href="/solar-system-3d/">3D Solar System Atlas</a> — Interactive WebGL orbital model featuring all eight planets, major moons, planetary ring systems, and side-by-side physical readouts.</li>
          </ul>
        </section>

        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Indian (ISRO) &amp; International Spaceflight Exploration Archives</h2>
          <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
            Dive into structured spaceflight dossiers covering India’s landmark ISRO milestones—from Chandrayaan-1, Chandrayaan-2, Chandrayaan-3, and Chandrayaan-4 to Mangalyaan, Aditya-L1, NISAR, and Gaganyaan—alongside historic and active NASA, ESA, and JAXA voyages such as Apollo, Artemis, Voyager, Cassini-Huygens, Europa Clipper, Parker Solar Probe, Hubble, and the James Webb Space Telescope. Filter our searchable <a href="/missions/">Space Missions catalog</a> by space agency, planetary destination, or flight status, trace crewed orbital milestones in our 14-chapter <a href="/timeline/">Human Spaceflight Chronicle</a>, and explore illustrated space comics and quizzes in the <a href="/space-club/">Junior Space Club</a>.
          </p>
        </section>

        <section class="space-y-4">
          <h2 class="text-xl font-semibold text-white">Explore Planetary Science, Deep Universe &amp; Observatory Field Guides</h2>
          <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
            Every chapter inside the SpotCosmos planetary atlas pairs verified telemetry and peer-reviewed astronomy findings with clear visual comparisons designed for rapid learning across classrooms and self-study.
          </p>
          <div class="space-y-4">
            <article class="space-y-2">
              <h3 class="text-lg font-semibold text-white"><a href="/solar-system/">Solar System Worlds, Moons &amp; Rings</a></h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Compare Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune in both our interactive 3D Solar System simulation and detailed planetary dossiers. Study surface temperatures, orbital resonance, subsurface oceans on Europa and Enceladus, volcanic plumes on Io, and icy Kuiper Belt objects at the outer edge of the Sun’s heliosphere.
              </p>
            </article>
            <article class="space-y-2">
              <h3 class="text-lg font-semibold text-white"><a href="/universe-origin/">Origin of the Universe, Black Holes &amp; Exoplanets</a></h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Follow 13.8 billion years of cosmic evolution from rapid early inflation and the Cosmic Microwave Background to the first stars, colliding galaxies, and accelerating dark energy expansion. Learn how gravitational-wave observatories detect merging black holes and neutron stars, and how transit spectroscopy reveals water vapor and atmospheres around distant exoplanets across our <a href="/deep-universe/">Deep Universe archive</a> and <a href="/celestial-bodies/">Celestial Bodies field guide</a>.
              </p>
            </article>
            <article class="space-y-2">
              <h3 class="text-lg font-semibold text-white"><a href="/observatories/">Space Telescopes, Crewed Flight &amp; Junior Space Club</a></h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Discover how infrared mirrors aboard the James Webb Space Telescope peer deeper into early galaxies than Hubble, how solar observatories like Aditya-L1 monitor coronal mass ejections from the L1 Lagrange point, and how astronauts prepare for long-duration orbital and lunar missions. Teachers and families can jump straight into the Junior Space Club for illustrated cartoon planet profiles and interactive astronomy quizzes.
              </p>
            </article>
          </div>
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
        lead: `This SpotCosmos ${topic.subTopicLabel} guide explores ${topic.title}. ${topic.subtitle} ${topic.leadParagraph}`,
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
      lead: `${cat.shortDescription} Explore peer-reviewed astronomy essays, mission profiles, scientific measurements, and interactive reference diagrams compiled inside the SpotCosmos ${cat.label} atlas.`,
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
        'Explore the SpotCosmos space atlas and live telemetry hub to search across planets, missions, constellations, stars, and cosmology guides—or jump directly into our interactive Sky Tonight planner, Star Map, ISS live tracker, 3D Solar System, and ISRO & global space mission catalog.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Interactive Sky Observatories &amp; Space Simulators</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            SpotCosmos turns complex astronomical ephemerides into fast, intuitive web tools. Inspect tonight’s darkness windows and visible planets in <a href="/sky-tonight/">Sky Tonight</a>, navigate constellations and deep-sky targets on the <a href="/star-map/">Interactive Star Map</a>, track the <a href="/iss-live/">International Space Station</a> with live orbital telemetry, monitor lunar illumination on the <a href="/moon-phase/">Moon Phase tracker</a>, and pilot the interactive <a href="/solar-system-3d/">3D Solar System</a>.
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
        'Filter and inspect our Indian (ISRO) and international space missions catalog covering Chandrayaan 1 through 4, Mangalyaan, Aditya-L1, Gaganyaan, and NISAR alongside flagship NASA, ESA, JAXA, and international missions across the Moon, Mars, Earth orbit, and deep space.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Featured Space Missions (${SPACE_MISSIONS.length} Tracked Programs)</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Every mission dossier in the SpotCosmos space missions catalog compiles launch vehicle specifications, target destination, orbital trajectory milestones, scientific objectives, and current operational status from primary space agency archives.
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
        'Use this Stargazing and Sky Tonight local darkness and visibility planner to calculate civil, nautical, and astronomical twilight times, stargazing quality scores, Moon phase illumination, visible planets, seasonal constellations, bright stars, deep-sky Messier targets, and active meteor showers for your city.',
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
        'Explore the real-time celestial sphere and constellations above your location with this interactive star map planetarium sky dome showing named stars, constellation stick figures, the Milky Way galactic band, ecliptic path, Moon, visible planets, and deep-sky objects.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Live Celestial Navigation &amp; Star Catalog</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            The SpotCosmos Interactive Star Map calculates local sidereal time, right ascension, declination, altitude, and azimuth across the celestial sphere in real time so you can identify overhead stars and constellations from anywhere on Earth. Toggle constellation boundaries, deep-sky Messier nebulae, horizon cardinal directions, and time-lapse playback to preview how the sky rotates over the next 24 hours.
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
        'Monitor the live ISS orbital tracker for real-time position and telemetry as the International Space Station orbits Earth at approximately 27,600 kilometers per hour and 408 kilometers altitude, completing roughly 15.5 orbits every 24 hours.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Real-Time Low Earth Orbit Telemetry</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            The International Space Station (ISS) is humanity’s permanently crewed microgravity research laboratory in Low Earth Orbit. Orbiting at an inclination of 51.6 degrees, the station sweeps over more than 90 percent of Earth’s populated surface and experiences 16 orbital sunrises and sunsets every single day. Our live orbital monitor projects the station’s real-time position and sub-satellite ground track across continents and oceans, showing latitude, longitude, groundspeed, altitude, and whether the spacecraft is flying through sunlight or Earth’s shadow.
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
        'Inspect our live Moon phase and lunar illumination calendar on SpotCosmos to check tonight’s sunlit illumination percentage, lunar cycle age in days, Earth-Moon orbital distance, and upcoming New Moon, First Quarter, Full Moon, and Last Quarter dates.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Understanding the 29.53-Day Synodic Lunar Cycle</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            As the Moon orbits Earth every 29.53 days from one New Moon to the next, the changing geometry between the Sun, Earth, and Moon reveals eight classic phases: New Moon, Waxing Crescent, First Quarter, Waxing Gibbous, Full Moon, Waning Gibbous, Last Quarter, and Waning Crescent. SpotCosmos renders a live physically shaded lunar disc synchronized to the current UTC time so skywatchers, educators, and astrophotographers can plan lunar crater observations, eclipses, and dark-sky imaging sessions accurately.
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
        'Launch the SpotCosmos interactive 3D Solar System explorer to orbit the Sun and all eight planets in a real-time WebGL space model. Zoom smoothly to Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune to inspect moons, ring systems, orbital speeds, and planetary science readouts.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Worlds Inside Our 3D Solar System Model</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Drag to rotate the orbital camera, scroll or pinch to zoom from the scorching inner rocky worlds out to the icy outer giants, adjust simulation playback speed, and select any world inside this interactive 3D Solar System explorer to lock onto its orbit and compare atmospheric composition, radius, gravity, and temperature readouts.
          </p>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${planetsList}</ul>
        </section>
      `,
    };
  }

  // 10b. Scale of Space
  if (routePath === '/scale-of-space/') {
    const milestoneItems = SCALE_MILESTONES.map(
      (m) =>
        `<li><strong>${esc(m.name)} (${esc(m.displayDiameter)} · ${esc(m.realmLabel)}):</strong> ${esc(m.shortDescription)} ${esc(m.comparisonFact)}</li>`
    ).join('\n');

    return {
      schemaType: 'WebPage',
      title: 'Scale of Space: Proton to Observable Universe — SpotCosmos',
      lead:
        'Explore the Scale of Space on SpotCosmos in a smooth, zero-overlap depth zoom from a subatomic Proton at 10⁻¹⁵ meters to the Observable Universe at 8.8 × 10²⁶ meters. Compare 50 procedurally illustrated real-life milestones—including animals like the Blue Whale and T-Rex, engineering landmarks like the Eiffel Tower, Burj Khalifa, and Golden Gate Bridge, plus planets, black holes, and galaxies—with live scientific meters and light travel time.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Logarithmic Journey Across 42 Orders of Magnitude</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Our interactive depth-zoom cosmic scale explorer compares micro-scale biology, iconic animals, world-famous architectural landmarks, moons, planets, stars, supermassive black holes, nebulae, galaxies, superclusters, and the Cosmic Web without visual overlap. Click any centered object to open its detailed science card, browse all 50 real-life milestones by category, jump via the Logarithmic Ruler, or enable Auto-Pilot Play Journey mode.
          </p>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">${SCALE_MILESTONES.length} Real-Life Milestones Inside Scale of Space</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${milestoneItems}</ul>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Continue Exploring on SpotCosmos</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Pair this logarithmic size comparison with our interactive <a href="/solar-system-3d/">3D Solar System Explorer</a>, <a href="/celestial-bodies/">Celestial Bodies Field Guide</a>, <a href="/universe-origin/">Origin of the Universe Timeline</a>, and <a href="/star-map/">Real-Time Star Map</a>.
          </p>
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
        'Explore the origin of the universe across a 13.8-billion-year cosmic timeline comparing scientific theories and observational evidence from the Big Bang and rapid inflation to the Cosmic Microwave Background, first stars, galaxy formation, and accelerating dark energy expansion.',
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
        'Use this Celestial Bodies field guide to explore twelve fundamental families of cosmic objects—from rocky planets, moons, asteroids, and comets to main-sequence stars, neutron stars, nebulae, supermassive black holes, and spiral galaxies.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">12 Celestial Object Families Explained</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Filter celestial bodies by Solar System worlds, stellar evolution stages, or deep-universe structures, and inspect real measurements, formation physics, and notable examples observed by ground and space telescopes.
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
        'Read this complete 14-chapter Human Spaceflight Chronicle tracing humanity’s orbital history beyond Earth’s atmosphere from Sputnik and Yuri Gagarin’s Vostok 1 flight through the Apollo Moon landings, Space Shuttle, Mir, International Space Station, Gaganyaan, and Artemis lunar exploration.',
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
        'Welcome to the Junior Space Club—a safe, colorful, kid-friendly astronomy corner featuring illustrated planets, mini space comics, and fun quizzes created for school students and young explorers.',
      bodyHtml: `
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Meet the Planets of Our Solar System</h2>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${planetsHtml}</ul>
        </section>
        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-white">Illustrated Space Adventure Comics &amp; Quizzes</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Follow Captain Nova and Astro Pup as they explore gravity, lunar footprints, Saturn’s icy rings, and Mars rovers, then test your astronomy knowledge with our interactive multiple-choice Space Cadet quizzes.
          </p>
          <ul class="list-disc pl-5 text-sm text-slate-300 space-y-1.5">${comicsHtml}</ul>
        </section>
      `,
    };
  }

  // 14b. Space Weather & Aurora Tracker
  if (routePath === '/space-weather/') {
    return {
      schemaType: 'WebPage',
      title: 'Space Weather & Aurora Tracker — Live NOAA Solar Flares & Kp Storms',
      lead:
        'Monitor real-time Space Weather and Aurora visibility with live NOAA Space Weather Prediction Center solar flare alerts, GOES X-ray flux graphs, 3-day planetary Kp-index geomagnetic storm forecasts, DSCOVR solar wind telemetry, and an interactive Northern and Southern Lights auroral oval map.',
      bodyHtml: `
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Live Solar Flare Alerts &amp; GOES X-Ray Flux Monitor</h2>
          <p>
            This live space weather and aurora tracker monitors solar flares measured by primary GOES weather satellites in the 0.1–0.8 nanometer X-ray channel across 24-hour, 3-day, and 7-day logarithmic charts. SpotCosmos displays current NOAA Radio Blackout scale alerts (R0 through R5), peak solar flux readings in watts per square meter, and active sunspot regions with their Hale magnetic classifications and 24-hour C-class, M-class, and X-class flare probabilities.
          </p>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Geomagnetic Storm Forecast (Kp-Index) &amp; Solar Wind</h2>
          <p>
            Inspect Earth’s live planetary Kp-index on a 0 to 9 radial gauge alongside NOAA G-scale geomagnetic storms (G1 Minor through G5 Extreme) and real-time DSCOVR L1 solar wind speed, proton density, and interplanetary magnetic field (IMF Bz) readings. Review color-coded 3-hour interval Kp forecasts for today, tomorrow, and day three plus real-world impact summaries for Low Earth Orbit satellites, GPS navigation, HF radio propagation, and high-latitude power grids.
          </p>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Northern &amp; Southern Lights Aurora Visibility Map</h2>
          <p>
            Explore the live NOAA OVATION auroral oval probability heatmap across Northern Hemisphere, Southern Hemisphere, and Global map projections with a real-time day and night solar terminator shadow. Scrub forward up to 90 minutes to preview auroral oval expansion, or use our Location Visibility Checker to search any city or use your current coordinates to calculate local aurora viewing probability, minimum Kp-index needed overhead versus on the horizon, sky darkness status, and tonight’s peak viewing window.
          </p>
        </section>
      `,
    };
  }

  // 14c. Solar Flare Alerts & X-Ray Monitor
  if (routePath === '/solar-flares/') {
    return {
      schemaType: 'WebPage',
      title: 'Solar Flare Alerts & X-Ray Flux Monitor — Live NOAA GOES Telemetry',
      lead:
        'Follow live NOAA solar flare alerts, GOES X-ray flux telemetry, Radio Blackout scale status (R0 through R5), and 24-hour sunspot flare probabilities across one responsive space weather monitor.',
      bodyHtml: `
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Real-Time GOES Solar X-Ray Flux &amp; Flare Alerts</h2>
          <p>
            This live solar flare alerts and X-ray flux monitor streams primary NOAA GOES telemetry in the 0.1–0.8 nanometer solar irradiance channel. Inspect logarithmic charts across 24-hour, 3-day, and 7-day timeframes with clear dashed threshold lines marking C-class, M-class, and X-class solar eruptions and instant Radio Blackout (R1–R5) status updates.
          </p>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Active Sunspot Regions &amp; Magnetic Complexity</h2>
          <p>
            Review active numbered sunspot regions across the Earth-facing solar disk, including heliographic coordinates, sunspot counts, Hale magnetic classifications such as Beta-Gamma-Delta, and NOAA 24-hour flare probability percentages for C-class, M-class, and major X-class flares. Pair this monitor with our dedicated <a href="/geomagnetic-storms/">Geomagnetic Storm Forecast</a> and <a href="/aurora-map/">Aurora Map</a>.
          </p>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">How Solar Flares Trigger Radio Blackouts</h2>
          <p>
            When twisted magnetic loops above sunspot groups snap and reconnect, intense bursts of X-ray and extreme ultraviolet radiation reach Earth in roughly eight minutes. These bursts ionize the lower D-layer of Earth’s sunlit ionosphere, absorbing high-frequency (HF) radio waves used by aviation, maritime navigation, and amateur radio operators, while alerting space weather forecasters to watch for follow-on coronal mass ejections and solar radiation storms.
          </p>
        </section>
      `,
    };
  }

  // 14d. Geomagnetic Storm Forecast
  if (routePath === '/geomagnetic-storms/') {
    return {
      schemaType: 'WebPage',
      title: 'Geomagnetic Storm Forecast (Kp-Index) — Live Solar Wind & G-Scale',
      lead:
        'Monitor Earth’s live geomagnetic storm forecast using the 0–9 planetary Kp-index radial gauge, NOAA G1–G5 storm scale, real-time DSCOVR L1 solar wind telemetry, and color-coded 3-day 3-hour forecasts.',
      bodyHtml: `
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Live Planetary Kp-Index Gauge &amp; NOAA G-Scale</h2>
          <p>
            This live geomagnetic storm forecast tracks the planetary Kp-index from 0 to 9 alongside NOAA G-scale storm classifications ranging from G0 Quiet and G1 Minor up to G5 Extreme. Inspect live solar wind speed in kilometers per second, proton density, and interplanetary magnetic field (IMF Bz) orientation measured upstream at the L1 Lagrange point.
          </p>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">3-Day Color-Coded Kp Forecast &amp; Infrastructure Impacts</h2>
          <p>
            Review 3-hour interval geomagnetic forecasts across today, tomorrow, and day three with green (quiet), amber (unsettled), and red-to-magenta (storm) severity coding. Detailed impact briefings explain how current geomagnetic conditions affect Low Earth Orbit satellites, GPS navigation accuracy, polar HF radio links, and high-latitude power grids. Continue to our <a href="/solar-flares/">Solar Flare Monitor</a> or <a href="/aurora-map/">Aurora Visibility Map</a>.
          </p>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Why Southward IMF Bz Drives Geomagnetic Storms</h2>
          <p>
            Earth’s magnetosphere normally shields the planet from incoming solar wind plasma. When a fast coronal mass ejection or coronal hole stream carries a southward magnetic field (negative IMF Bz), magnetic reconnection channels energy into the magnetotail, intensifying ring currents and fueling bright auroral displays.
          </p>
        </section>
      `,
    };
  }

  // 14e. Aurora Map
  if (routePath === '/aurora-map/') {
    return {
      schemaType: 'WebPage',
      title: 'Aurora Visibility Map — Live Northern & Southern Lights Tracker',
      lead:
        'Track live Northern and Southern Lights visibility on an interactive NOAA OVATION aurora visibility map featuring polar and global projections, real-time solar day/night terminator, 90-minute forecast scrubber, and city checker.',
      bodyHtml: `
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Interactive Northern, Southern &amp; Global Aurora Map</h2>
          <p>
            Explore our live aurora visibility map and tracker powered by the NOAA OVATION Prime auroral oval probability model. Switch seamlessly between Northern Hemisphere polar view, Southern Hemisphere polar view, and Global map projections, with a real-time day and night solar terminator shadow showing where dark skies currently overlap the active auroral oval.
          </p>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Location Visibility Checker &amp; 90-Minute Forecast Scrubber</h2>
          <p>
            Search global Northern and Southern Lights hotspots, tap directly anywhere on the map, or use browser geolocation to calculate your local aurora viewing probability percentage, minimum Kp-index needed overhead versus on the horizon, sky darkness status, and tonight’s peak magnetic-midnight viewing window. Scrub forward up to 90 minutes to preview auroral oval expansion, and cross-check live <a href="/geomagnetic-storms/">Kp Storm Forecasts</a> and <a href="/solar-flares/">Solar Flare Alerts</a>.
          </p>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Best Conditions for Seeing the Aurora Borealis &amp; Australis</h2>
          <p>
            Clear, cloud-free skies and astronomical darkness away from city lights are essential even during strong geomagnetic storms. Look low toward the magnetic pole when your local geomagnetic latitude sits near the equatorward edge of the oval, and allow twenty minutes for dark adaptation.
          </p>
        </section>
      `,
    };
  }

  // 14e. Space Myth Buster
  if (routePath === '/space-myths/') {
    const mythItemsHtml = SPACE_MYTHS.map(
      (m) => `
        <article class="p-4 rounded border border-white/10 space-y-1.5">
          <p class="text-xs text-slate-400">Myth ${esc(m.number)} · ${esc(m.categoryLabel)} · ${m.readTimeSec} sec read</p>
          <h3 class="text-base font-semibold text-white">${esc(m.myth)}</h3>
          <p class="text-xs font-semibold text-emerald-300">${esc(m.verdictHeadline)}</p>
          <p class="text-xs text-slate-300 leading-relaxed">${esc(m.quickTruth)}</p>
          <p class="text-xs text-slate-400">Key proof: ${esc(m.keyMetricValue)} ${esc(m.keyMetricUnit)} — ${esc(m.keyMetricContext)}</p>
        </article>`
    ).join('');

    return {
      schemaType: 'Article',
      title: 'Space Myth Buster: Quick Reads Separating Cosmic Fact from Fiction',
      lead:
        'Bust 18 famous space myths with fast, engaging quick reads grounded in real physics, orbital mechanics, and agency mission data—plus an interactive Test Yourself mode.',
      bodyHtml: `
        <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">18 Verified Space Myths Checked Against Real Astronomy</h2>
          <p>
            From whether the Great Wall of China is visible from orbit to why astronauts float on the International Space Station, why Venus outheats Mercury, and whether solar flares can burn away Earth’s atmosphere, our Space Myth Buster delivers quick reads designed for students, stargazers, and curious minds separating cosmic fact from fiction.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${mythItemsHtml}
          </div>
        </section>
      `,
    };
  }

  // 14f. Space Knowledge Quiz
  if (routePath === '/space-quiz/') {
    const categoriesHtml = QUIZ_CATEGORIES.map(
      (cat) => `
        <article class="p-4 rounded border border-white/10 space-y-1">
          <h3 class="text-base font-semibold text-white">${esc(cat.label)}</h3>
          <p class="text-xs text-slate-300 leading-relaxed">${esc(cat.description)}</p>
        </article>`
    ).join('');

    const sampleQuestionsHtml = SPACE_QUIZ_QUESTIONS.slice(0, 9)
      .map(
        (q) => `
        <article class="p-4 rounded border border-white/10 space-y-1.5">
          <p class="text-xs text-slate-400">${esc(q.categoryLabel)} · ${esc(q.difficulty === 'cadet' ? 'Cadet' : 'Specialist')}</p>
          <h3 class="text-sm font-semibold text-white">${esc(q.question)}</h3>
          <p class="text-xs text-slate-300 leading-relaxed">${esc(q.explanation)}</p>
        </article>`
      )
      .join('');

    return {
      schemaType: 'WebPage',
      title: 'Space Knowledge Quiz — 10-Star Interactive Astronomy Challenge',
      lead:
        'Test your space knowledge in this 10-star interactive astronomy challenge featuring Solar System physics, ISRO and global spaceflight milestones, and black holes and cosmology with instant scientific explanations.',
      bodyHtml: `
        <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Choose Your Mission Category, Difficulty &amp; Quiz Length</h2>
          <p>
            Launch a 5-question quick mission or a 10-question full astronomy challenge across Cadet, Specialist, or All Levels difficulty. Every multiple-choice question delivers instant feedback and a concise scientific explanation so students, educators, and night-sky enthusiasts learn real astrophysics with every turn.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${categoriesHtml}
          </div>
        </section>
        <section class="space-y-3 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">10-Star Rating System &amp; Cosmic Ranks</h2>
          <p>
            Complete your run to earn an exact score, percentage, and a 10-star rating paired with an encouraging cosmic rank: Commander / Astrophysicist (9–10 stars), Mission Specialist (7–8 stars), Orbital Cadet (4–6 stars), or Starlight Explorer (0–3 stars). Copy and share your 10-star rating card, review every answer, or explore the <a href="/explore/">SpotCosmos Atlas</a> and <a href="/space-myths/">Space Myth Buster</a> before replaying.
          </p>
        </section>
        <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Sample Astronomy &amp; Spaceflight Questions</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            ${sampleQuestionsHtml}
          </div>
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
        'Learn about SpotCosmos (spotcosmos.com), an independent space exploration, astronomy, and planetary science educational atlas created to make cosmic knowledge clear, visual, and scientifically accurate for students and skywatchers everywhere.',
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
        'Contact the SpotCosmos editorial team with feedback, astronomy questions, scientific or mission data corrections, new topic suggestions, educator requests, or privacy and legal inquiries.',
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
        'This Privacy Policy explains how SpotCosmos (spotcosmos.com) handles Google Analytics 4 insights, Google AdSense advertising cookies, browser local storage, optional GPS location access, live NOAA and ISS data feeds, and your privacy rights.',
      bodyHtml: `
        <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Overview &amp; Minimal First-Party Data Collection</h2>
          <p>
            SpotCosmos is operated as a free, ad-supported static educational website designed to minimize first-party data collection by default. We do not require user accounts, logins, passwords, or payment details, and we never sell personal information or maintain a server-side database of visitor profiles. If you choose to email us directly, we use your email address and message strictly to respond to your inquiry.
          </p>
          <h2 class="text-xl font-semibold text-white">Advertising &amp; Google AdSense Cookies</h2>
          <p>
            To keep our interactive astronomy tools, star maps, and spaceflight guides free, SpotCosmos uses Google AdSense, an advertising service provided by Google LLC. Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to SpotCosmos or other websites on the Internet. Google’s use of advertising cookies enables it and its partners to serve ads to visitors based on their visits to SpotCosmos and/or other sites across the web. You may opt out of personalized advertising via <a href="https://adssettings.google.com/">Google Ads Settings</a> or opt out of third-party vendor cookies at <a href="https://optout.aboutads.info/">www.aboutads.info</a>. Learn more in <a href="https://policies.google.com/technologies/partner-sites">Google’s Partner Sites Privacy Disclosures</a>.
          </p>
          <h2 class="text-xl font-semibold text-white">Google Analytics, Browser Storage &amp; Optional Location</h2>
          <p>
            We use Google Analytics 4 (GA4) to understand aggregated readership patterns and improve our astronomy articles and interactive tools. Small interface preferences—such as your preferred starfield animation speed, Space Fact of the Day viewed date, chosen stargazing city, and short-lived space weather telemetry caches—are saved strictly inside your own browser’s localStorage and can be cleared anytime through browser settings. On our Sky Tonight, Interactive Star Map, and Aurora Visibility Map pages, GPS location access is strictly optional, never requested automatically on page load, and processed solely inside your browser to compute local twilight, horizon, or aurora viewing coordinates without ever being sent to our servers or third-party telemetry APIs.
          </p>
          <h2 class="text-xl font-semibold text-white">Hosting, Live Data APIs, Children’s Privacy &amp; Rights</h2>
          <p>
            SpotCosmos is hosted on Cloudflare Pages, loads web typography from Google Fonts, displays advertising via Google AdSense, and fetches live public telemetry feeds directly in your browser from the NOAA Space Weather Prediction Center (services.swpc.noaa.gov) and WhereTheISS.at (api.wheretheiss.at). Sections such as Junior Space Club are built safely for school students and families without public comment threads, user accounts, or profile forms. Depending on your jurisdiction—including GDPR, CCPA/CPRA, or India’s Digital Personal Data Protection Act—you may manage cookie preferences or request deletion of any email correspondence by contacting <a href="mailto:achintya0019@gmail.com">achintya0019@gmail.com</a>.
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
      'Clear, fair terms and conditions governing your educational use of SpotCosmos (spotcosmos.com), our interactive space weather trackers, astronomy calculators, 3D orbital models, and spaceflight archives.',
    bodyHtml: `
      <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
        <h2 class="text-xl font-semibold text-white">Educational Purpose, Live Telemetry &amp; Scientific Accuracy</h2>
        <p>
          All articles, mission catalogs, launch windows, daily space science facts, interactive star maps, ISS orbital projections, lunar phase displays, 3D Solar System simulations, Sky Tonight calculations, and Space Weather tools (Solar Flare Alerts, Geomagnetic Storm Kp-index forecasts, and Aurora Visibility Maps) published on SpotCosmos are provided strictly for general educational, informational, and recreational stargazing purposes. Live space weather feeds are sourced from U.S. Government public-domain NOAA SWPC endpoints and ISS coordinates from WhereTheISS.at, with cached or illustrative fallback models displayed if upstream feeds are temporarily unavailable. SpotCosmos must not be relied upon for aviation routing, maritime or GPS navigation, power-grid operations, HF emergency radio, safety-critical timing, official space-weather warnings, or telescope solar-pointing safety; never view the Sun without certified solar-viewing filters.
        </p>
        <h2 class="text-xl font-semibold text-white">No Official Space Agency Affiliation &amp; Fair Use</h2>
        <p>
          SpotCosmos is an independent educational web publication and is not affiliated with, sponsored by, or endorsed by NOAA, NWS SWPC, ISRO, NASA, ESA, JAXA, CSA, SpaceX, or any other government or commercial aerospace organization. Students, teachers, and individual learners are welcome to share links and cite brief excerpts for non-commercial educational use with attribution to spotcosmos.com. Automated scraping that degrades site availability or commercial redistribution without prior written consent is prohibited.
        </p>
        <h2 class="text-xl font-semibold text-white">Third-Party Advertising, Disclaimers &amp; Contact</h2>
        <p>
          SpotCosmos displays third-party advertisements served via Google AdSense and links to external astronomy agencies and public telemetry feeds. Advertisements do not represent an endorsement by SpotCosmos, and the site is provided on an as-is and as-available basis without express or implied warranties of uninterrupted availability, third-party API uptime, or completeness. For any questions regarding these Terms and Conditions, email <a href="mailto:achintya0019@gmail.com">achintya0019@gmail.com</a> or visit our <a href="/contact/">Contact page</a>.
        </p>
      </section>
    `,
  };
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'over',
  'your',
  'our',
  'all',
  'how',
  'what',
  'that',
  'this',
  'are',
  'its',
  'you',
]);

function extractSignificantWords(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    )
  );
}

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .trim();
}

function countWords(html: string): number {
  const plain = stripTags(html);
  if (!plain) return 0;
  return plain.split(/\s+/).length;
}

const OG_IMAGE_URL = `${SITE_ORIGIN}/og-spotcosmos.jpg`;
const OG_IMAGE_WIDTH = 1280;
const OG_IMAGE_HEIGHT = 714;
const OG_IMAGE_DEFAULT_ALT = 'Deep-space nebula and starfield backdrop representing SpotCosmos interactive astronomy atlas';

const CANONICAL_ALIAS_MAP: Record<string, string> = {
  '/topics/apollo-crewed-moonwalks/': '/topics/apollo-lunar-program/',
  '/topics/artemis-crewed-landers/': '/topics/artemis-lunar-program/',
};

interface BreadcrumbStep {
  name: string;
  path: string;
}

interface HeadSeoConfig {
  metaTitle: string;
  metaDescription: string;
  ogType: 'website' | 'article';
  ogImageAlt: string;
  robots: string;
  canonicalPath: string;
  breadcrumbs: BreadcrumbStep[];
  schemaKind: 'Home' | 'WebApplication' | 'Article' | 'CollectionPage' | 'AboutPage' | 'ContactPage' | 'WebPage';
  appFeatures?: string[];
}

function fitDescription(primary: string, fallbackExtra = ''): string {
  const combined = `${primary.trim()} ${fallbackExtra.trim()}`.replace(/\s+/g, ' ').trim();
  if (combined.length >= 120 && combined.length <= 160) return combined;
  if (combined.length > 160) {
    const slice = combined.slice(0, 157);
    const lastSpace = slice.lastIndexOf(' ');
    const trimmed = (lastSpace > 115 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\-–—\s]+$/, '');
    return trimmed.endsWith('.') ? trimmed : `${trimmed}.`;
  }
  const padded = `${combined} Explore verified science, key measurements, and spaceflight context on SpotCosmos.`.replace(/\s+/g, ' ').trim();
  if (padded.length <= 160) return padded;
  const slice = padded.slice(0, 157);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = (lastSpace > 115 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\-–—\s]+$/, '');
  return trimmed.endsWith('.') ? trimmed : `${trimmed}.`;
}

function fitTitle(rawTitle: string): string {
  const clean = rawTitle.replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  const suffix = ' — SpotCosmos';
  const base = clean.endsWith(suffix) ? clean.slice(0, -suffix.length) : clean;
  const maxBase = 60 - suffix.length;
  const slice = base.slice(0, maxBase);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = (lastSpace > 18 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\-–—&\s]+$/, '');
  return `${trimmed}${suffix}`;
}

const STATIC_HEAD_SEO: Record<string, Omit<HeadSeoConfig, 'robots' | 'canonicalPath'>> = {
  '/': {
    metaTitle: 'SpotCosmos — Exploration, Astronomy & Deep Universe',
    metaDescription:
      'Explore interactive star maps, live ISS tracking, Sky Tonight planner, 3D Solar System, space weather alerts, and ISRO & global space missions.',
    ogType: 'website',
    ogImageAlt: OG_IMAGE_DEFAULT_ALT,
    breadcrumbs: [],
    schemaKind: 'Home',
  },
  '/explore/': {
    metaTitle: 'Explore SpotCosmos — Space Atlas & Live Tools',
    metaDescription:
      'Browse SpotCosmos interactive astronomy tools, live sky trackers, planetary science guides, spaceflight mission archives, and deep-space photography.',
    ogType: 'website',
    ogImageAlt: 'SpotCosmos Explore Atlas hub featuring interactive sky tools and space missions',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Explore Atlas', path: '/explore/' },
    ],
    schemaKind: 'CollectionPage',
  },
  '/missions/': {
    metaTitle: 'Space Missions & ISRO Flight Archive — SpotCosmos',
    metaDescription:
      'Explore Indian ISRO missions—Chandrayaan, Mangalyaan, Aditya-L1, Gaganyaan—alongside NASA, ESA, and JAXA voyages across the Moon, Mars, and deep space.',
    ogType: 'website',
    ogImageAlt: 'Indian ISRO and international spaceflight missions catalog on SpotCosmos',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Space Missions', path: '/missions/' },
    ],
    schemaKind: 'CollectionPage',
  },
  '/sky-tonight/': {
    metaTitle: 'Sky Tonight & Local Stargazing Guide — SpotCosmos',
    metaDescription:
      'Plan tonight’s stargazing for any city or GPS coordinates with twilight windows, visible planets, Moon phase illumination, constellations, and meteors.',
    ogType: 'website',
    ogImageAlt: 'Sky Tonight interactive stargazing planner and twilight darkness tracker',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Sky Tonight', path: '/sky-tonight/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Local astronomical twilight and darkness schedule',
      'Visible planets and seasonal constellation planner',
      '24-hour date and time sky scrubber',
    ],
  },
  '/star-map/': {
    metaTitle: 'Interactive Night Sky Star Map — SpotCosmos',
    metaDescription:
      'Interactive planetarium star map with 1,750 stars, 24 constellations, the Milky Way, Messier deep-sky objects, ecliptic path, and live visible planets.',
    ogType: 'website',
    ogImageAlt: 'Interactive real-time planetarium star map sky dome on SpotCosmos',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Interactive Star Map', path: '/star-map/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Real-time local horizon planetarium dome',
      'Constellation stick figures, named stars, and Milky Way band',
      'Live visible planets and Messier deep-sky targets',
    ],
  },
  '/iss-live/': {
    metaTitle: 'ISS Live Tracking & Orbital Telemetry — SpotCosmos',
    metaDescription:
      'Track the International Space Station live with real-time coordinates, 408 km orbital altitude, 27,600 km/h speed, daylight terminator, and ground path.',
    ogType: 'website',
    ogImageAlt: 'Live International Space Station orbital ground track and telemetry map',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'ISS Live Tracking', path: '/iss-live/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Live ISS latitude, longitude, altitude, and velocity',
      'Interactive world ground track and day-night terminator',
      'Orbital pass and sunlight visibility status',
    ],
  },
  '/moon-phase/': {
    metaTitle: 'Moon Phase Live & Lunar Cycle — SpotCosmos',
    metaDescription:
      'Check tonight’s live Moon phase, illumination percentage, lunar age, Earth–Moon distance, and upcoming New Moon and Full Moon dates on SpotCosmos.',
    ogType: 'website',
    ogImageAlt: 'Live shaded lunar phase disc and 29.5-day Moon cycle tracker',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Moon Phase Live', path: '/moon-phase/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Shaded live lunar disc with illumination percentage',
      'Lunar cycle age and Earth–Moon orbital distance',
      'Interactive 29.5-day Moon phase scrubber',
    ],
  },
  '/space-weather/': {
    metaTitle: 'Space Weather & Aurora Tracker — SpotCosmos',
    metaDescription:
      'Monitor live NOAA solar flares, GOES X-ray flux, planetary Kp-index geomagnetic storms, DSCOVR solar wind, and real-time aurora oval visibility.',
    ogType: 'website',
    ogImageAlt: 'Live NOAA space weather command center for solar flares, Kp storms, and aurora',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Space Weather', path: '/space-weather/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Live NOAA GOES X-ray solar flare alerts',
      'Planetary Kp-index geomagnetic storm forecast',
      'Real-time OVATION aurora visibility oval map',
    ],
  },
  '/solar-flares/': {
    metaTitle: 'Solar Flare Alerts & X-Ray Monitor — SpotCosmos',
    metaDescription:
      'Track live solar flare alerts, GOES 0.1–0.8 nm X-ray flux charts, NOAA R-scale radio blackouts, and active sunspot regions updated continuously.',
    ogType: 'website',
    ogImageAlt: 'Live GOES X-ray solar flare alerts and NOAA R-scale monitor',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Space Weather', path: '/space-weather/' },
      { name: 'Solar Flares', path: '/solar-flares/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Real-time GOES X-ray flux chart (24h, 3-day, 7-day)',
      'NOAA R1–R5 radio blackout status alerts',
      'Active solar sunspot flare risk summary',
    ],
  },
  '/geomagnetic-storms/': {
    metaTitle: 'Geomagnetic Storm Forecast (Kp-Index) — SpotCosmos',
    metaDescription:
      'Live planetary Kp-index gauge, NOAA G1–G5 geomagnetic storm forecast, DSCOVR L1 solar wind speed, and IMF Bz magnetic coupling telemetry.',
    ogType: 'website',
    ogImageAlt: 'Planetary Kp-index geomagnetic storm gauge and DSCOVR solar wind dashboard',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Space Weather', path: '/space-weather/' },
      { name: 'Geomagnetic Storms', path: '/geomagnetic-storms/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Live planetary Kp-index radial storm gauge',
      '3-day NOAA G1–G5 geomagnetic forecast bars',
      'DSCOVR L1 solar wind speed and IMF Bz readouts',
    ],
  },
  '/aurora-map/': {
    metaTitle: 'Live Aurora Visibility Map & Forecast — SpotCosmos',
    metaDescription:
      'Check live Northern and Southern Lights visibility with NOAA OVATION aurora oval maps, 90-minute forecasts, solar terminator, and city viewing checks.',
    ogType: 'website',
    ogImageAlt: 'Live Northern and Southern Lights NOAA OVATION aurora visibility map',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Space Weather', path: '/space-weather/' },
      { name: 'Aurora Map', path: '/aurora-map/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Live NOAA OVATION auroral oval map',
      'Northern and Southern Hemisphere viewing checker',
      '90-minute geomagnetic aurora forecast',
    ],
  },
  '/solar-system-3d/': {
    metaTitle: '3D Interactive Solar System Model — SpotCosmos',
    metaDescription:
      'Explore an interactive 3D WebGL Solar System with all eight planets, Saturn’s rings, major moons, asteroid belts, orbital controls, and planetary stats.',
    ogType: 'website',
    ogImageAlt: 'Interactive 3D WebGL Solar System with orbiting planets, moons, and rings',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: '3D Solar System', path: '/solar-system-3d/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Interactive 3D WebGL orbital mechanics simulation',
      'Click-to-focus camera fly-tos for Sun, planets, and belts',
      'Orbital speed controls, ring shadows, and planetary metrics',
    ],
  },
  '/scale-of-space/': {
    metaTitle: 'Scale of Space: Proton to Universe — SpotCosmos',
    metaDescription:
      'Compare 50 real-life scales from a Proton, Blue Whale, and Eiffel Tower to planets, black holes, and the Observable Universe across 42 orders of magnitude.',
    ogType: 'website',
    ogImageAlt: 'Interactive Scale of Space canvas comparing real-life animals, world landmarks, planets, black holes, and galaxies',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Scale of Space', path: '/scale-of-space/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      'Zero-overlap depth zoom into and from the screen spanning 10⁻¹⁵ m (Proton) to 10²⁷ m (Observable Universe)',
      '50 procedurally illustrated real-life milestones across nature, landmarks, planets, stars, black holes, and galaxies',
      'Live scientific scale HUD, light travel time readout, searchable object directory, and Auto-Pilot cruise',
    ],
  },
  '/space-club/': {
    metaTitle: 'Junior Space Club — Kids Solar System — SpotCosmos',
    metaDescription:
      'Kid-friendly cartoon Solar System guide featuring illustrated planet characters, fun space comics, and bite-sized astronomy trivia for young explorers.',
    ogType: 'website',
    ogImageAlt: 'Junior Space Club cartoon planets and space comics for young learners',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Junior Space Club', path: '/space-club/' },
    ],
    schemaKind: 'CollectionPage',
  },
  '/universe-origin/': {
    metaTitle: 'Origin of the Universe & Cosmic Theories — SpotCosmos',
    metaDescription:
      'Trace 13.8 billion years from the Big Bang and cosmic inflation to galaxy formation, dark energy, and six leading scientific cosmology theories.',
    ogType: 'article',
    ogImageAlt: 'Origin of the Universe Big Bang timeline and cosmic evolution guide',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Origin of the Universe', path: '/universe-origin/' },
    ],
    schemaKind: 'Article',
  },
  '/celestial-bodies/': {
    metaTitle: 'Types of Celestial Bodies in Space — SpotCosmos',
    metaDescription:
      'Complete illustrated guide to 12 celestial body families—from stars, planets, moons, and asteroids to nebulae, pulsars, quasars, and black holes.',
    ogType: 'website',
    ogImageAlt: 'Illustrated field guide to 12 types of celestial bodies across the universe',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Celestial Bodies', path: '/celestial-bodies/' },
    ],
    schemaKind: 'CollectionPage',
  },
  '/space-myths/': {
    metaTitle: 'Space Myth Buster — Quick Astronomy Fact Checks',
    metaDescription:
      'Debunk 18 famous space myths in 40-second quick reads backed by real orbital physics, spacecraft telemetry, and an interactive Test Yourself mode.',
    ogType: 'article',
    ogImageAlt: 'Space Myth Buster astronomy fact-checks backed by real physics and telemetry',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Space Myth Buster', path: '/space-myths/' },
    ],
    schemaKind: 'Article',
  },
  '/space-quiz/': {
    metaTitle: 'Space Knowledge Quiz — 10-Star Test — SpotCosmos',
    metaDescription:
      'Test your astronomy and spaceflight knowledge with instant feedback, verified science explanations, difficulty levels, and a 10-star cosmic rating.',
    ogType: 'website',
    ogImageAlt: 'Interactive 10-star Space Knowledge Quiz covering planets, rockets, and cosmology',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Space Knowledge Quiz', path: '/space-quiz/' },
    ],
    schemaKind: 'WebApplication',
    appFeatures: [
      '4 space quiz categories with Cadet and Specialist tiers',
      'Instant astronomy explanations after every answer',
      '10-star cosmic rating and personal best tracking',
    ],
  },
  '/timeline/': {
    metaTitle: 'Human Spaceflight Timeline (1957–2030s) — SpotCosmos',
    metaDescription:
      'Follow 14 milestones of human spaceflight from Sputnik, Vostok, and Apollo moonwalks to the ISS, ISRO Gaganyaan, and Artemis lunar exploration.',
    ogType: 'article',
    ogImageAlt: '14-chapter Human Spaceflight Chronicle from 1957 to modern lunar missions',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Human Spaceflight Timeline', path: '/timeline/' },
    ],
    schemaKind: 'Article',
  },
  '/solar-system/': {
    metaTitle: 'Solar System Planets, Moons & Rings — SpotCosmos',
    metaDescription:
      'Study rocky terrestrial planets, gas and ice giants, ocean worlds like Europa and Enceladus, planetary rings, comets, and asteroids in our Solar System.',
    ogType: 'website',
    ogImageAlt: 'Solar System planets, moons, rings, and small bodies archive on SpotCosmos',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Solar System', path: '/solar-system/' },
    ],
    schemaKind: 'CollectionPage',
  },
  '/deep-universe/': {
    metaTitle: 'Deep Universe, Black Holes & Galaxies — SpotCosmos',
    metaDescription:
      'Explore black holes, general relativity, exoplanet atmospheres, colliding galaxies, dark matter, dark energy, and stellar nurseries across deep space.',
    ogType: 'website',
    ogImageAlt: 'Deep Universe astronomy guides on black holes, galaxies, and exoplanets',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Deep Universe', path: '/deep-universe/' },
    ],
    schemaKind: 'CollectionPage',
  },
  '/observatories/': {
    metaTitle: 'Space Observatories & Telescopes — SpotCosmos',
    metaDescription:
      'Discover how Webb, Hubble, Chandra X-ray, Gaia, and Earth-spanning radio telescope arrays map exoplanets, black holes, and the early universe.',
    ogType: 'website',
    ogImageAlt: 'Space observatories and telescopes guide featuring Webb, Hubble, and radio arrays',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Space Observatories', path: '/observatories/' },
    ],
    schemaKind: 'CollectionPage',
  },
  '/human-spaceflight/': {
    metaTitle: 'Human Spaceflight, ISS & Lunar Bases — SpotCosmos',
    metaDescription:
      'Explore crewed spaceflight from the International Space Station and reusable heavy rockets to Lunar Gateway habitats and future Mars missions.',
    ogType: 'website',
    ogImageAlt: 'Human spaceflight archive covering space stations, launch vehicles, and lunar habitats',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Human Spaceflight', path: '/human-spaceflight/' },
    ],
    schemaKind: 'CollectionPage',
  },
  '/about/': {
    metaTitle: 'About SpotCosmos — Space & Astronomy Mission Guide',
    metaDescription:
      'Learn about SpotCosmos, an independent astronomy, planetary science, and spaceflight educational atlas built for students, teachers, and skywatchers.',
    ogType: 'website',
    ogImageAlt: 'About SpotCosmos independent educational space and astronomy publication',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about/' },
    ],
    schemaKind: 'AboutPage',
  },
  '/contact/': {
    metaTitle: 'Contact SpotCosmos — Editorial & Feedback Desk',
    metaDescription:
      'Reach the SpotCosmos editorial team for astronomy questions, scientific or mission data corrections, classroom requests, and site feedback.',
    ogType: 'website',
    ogImageAlt: 'Contact the SpotCosmos editorial and scientific corrections desk',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact Us', path: '/contact/' },
    ],
    schemaKind: 'ContactPage',
  },
  '/privacy/': {
    metaTitle: 'Privacy Policy & Data Practices — SpotCosmos',
    metaDescription:
      'Read the SpotCosmos Privacy Policy covering Google Analytics, Google AdSense cookies, local browser storage, optional stargazing GPS, and privacy rights.',
    ogType: 'website',
    ogImageAlt: 'SpotCosmos Privacy Policy, AdSense cookie disclosures, and data handling practices',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy/' },
    ],
    schemaKind: 'WebPage',
  },
  '/terms/': {
    metaTitle: 'Terms and Conditions — SpotCosmos',
    metaDescription:
      'Review the SpotCosmos Terms and Conditions covering educational astronomy use, live NOAA and ISS data disclaimers, and fair-use attribution rules.',
    ogType: 'website',
    ogImageAlt: 'SpotCosmos educational publication Terms and Conditions',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms & Conditions', path: '/terms/' },
    ],
    schemaKind: 'WebPage',
  },
};

const TOPIC_TITLE_OVERRIDES: Record<string, string> = {
  'apollo-lunar-program': 'Apollo Lunar Program & Moon Landings — SpotCosmos',
  'europa-clipper': 'Europa Clipper Ocean Moon Mission — SpotCosmos',
  'artemis-lunar-program': 'Artemis Lunar Program & Moon Return — SpotCosmos',
  'apollo-crewed-moonwalks': 'Apollo Lunar Program & Moon Landings — SpotCosmos',
  'artemis-crewed-landers': 'Artemis Lunar Program & Moon Return — SpotCosmos',
  'saturn-ring-dynamics': 'Gas & Ice Giants: Saturn Rings & Storms — SpotCosmos',
};

function buildHeadSeoConfig(routePath: string): HeadSeoConfig {
  const canonicalPath = CANONICAL_ALIAS_MAP[routePath] ?? routePath;
  const isAlias = canonicalPath !== routePath;
  const robots = isAlias
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const staticMeta = STATIC_HEAD_SEO[routePath];
  if (staticMeta) {
    return {
      ...staticMeta,
      metaTitle: fitTitle(staticMeta.metaTitle),
      metaDescription: fitDescription(staticMeta.metaDescription),
      robots,
      canonicalPath,
    };
  }

  const topicMatch = routePath.match(/^\/topics\/([^/]+)\/$/);
  if (topicMatch) {
    const topic = SPACE_TOPICS.find((t) => t.id === topicMatch[1]);
    if (topic) {
      const override = TOPIC_TITLE_OVERRIDES[topic.id];
      const baseTitle = override
        ? override
        : topic.subTopicLabel.length < 16
          ? `${topic.subTopicLabel} (${topic.categoryLabel}) — SpotCosmos`
          : `${topic.subTopicLabel} — SpotCosmos`;
      return {
        metaTitle: fitTitle(baseTitle),
        metaDescription: fitDescription(topic.subtitle, topic.leadParagraph),
        ogType: 'article',
        ogImageAlt: `${topic.title} — ${topic.categoryLabel} guide on SpotCosmos`,
        robots,
        canonicalPath,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: topic.categoryLabel, path: `/${topic.categoryId}/` },
          { name: topic.subTopicLabel, path: canonicalPath },
        ],
        schemaKind: 'Article',
      };
    }
  }

  return {
    metaTitle: 'SpotCosmos — Exploration, Astronomy & Deep Universe',
    metaDescription:
      'Explore interactive star maps, live ISS tracking, Sky Tonight planner, 3D Solar System, space weather alerts, and ISRO & global space missions.',
    ogType: 'website',
    ogImageAlt: OG_IMAGE_DEFAULT_ALT,
    robots,
    canonicalPath,
    breadcrumbs: [{ name: 'Home', path: '/' }],
    schemaKind: 'WebPage',
  };
}

const ADSENSE_CLIENT_ID = 'ca-pub-2104330939859817';

function buildHeadMetaBlock(cfg: HeadSeoConfig): string {
  const canonicalUrl = `${SITE_ORIGIN}${cfg.canonicalPath}`;
  return [
    `    <title>${esc(cfg.metaTitle)}</title>`,
    `    <meta name="description" content="${esc(cfg.metaDescription)}" />`,
    `    <meta name="robots" content="${esc(cfg.robots)}" />`,
    `    <meta name="google-adsense-account" content="${ADSENSE_CLIENT_ID}" />`,
    `    <link rel="canonical" href="${esc(canonicalUrl)}" />`,
    `    <meta property="og:site_name" content="SpotCosmos" />`,
    `    <meta property="og:locale" content="en_US" />`,
    `    <meta property="og:type" content="${cfg.ogType}" />`,
    `    <meta property="og:title" content="${esc(cfg.metaTitle)}" />`,
    `    <meta property="og:description" content="${esc(cfg.metaDescription)}" />`,
    `    <meta property="og:url" content="${esc(canonicalUrl)}" />`,
    `    <meta property="og:image" content="${OG_IMAGE_URL}" />`,
    `    <meta property="og:image:alt" content="${esc(cfg.ogImageAlt)}" />`,
    `    <meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `    <meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${esc(cfg.metaTitle)}" />`,
    `    <meta name="twitter:description" content="${esc(cfg.metaDescription)}" />`,
    `    <meta name="twitter:image" content="${OG_IMAGE_URL}" />`,
    `    <meta name="twitter:image:alt" content="${esc(cfg.ogImageAlt)}" />`,
  ].join('\n');
}

function buildJsonLd(cfg: HeadSeoConfig, seoBody: { title: string; lead: string }): Record<string, unknown> {
  const canonicalUrl = `${SITE_ORIGIN}${cfg.canonicalPath}`;
  const publisherObj = {
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: 'SpotCosmos',
    url: SITE_ORIGIN,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_ORIGIN}/favicon.svg`,
    },
  };

  if (cfg.schemaKind === 'Home') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        publisherObj,
        {
          '@type': 'WebSite',
          '@id': `${SITE_ORIGIN}/#website`,
          name: 'SpotCosmos',
          url: SITE_ORIGIN,
          description: cfg.metaDescription,
          publisher: { '@id': `${SITE_ORIGIN}/#organization` },
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${SITE_ORIGIN}/explore/?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@type': 'WebApplication',
          name: 'SpotCosmos Interactive Astronomy & Spaceflight Atlas',
          url: SITE_ORIGIN,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires JavaScript and WebGL for 3D Solar System',
          description: cfg.metaDescription,
          image: OG_IMAGE_URL,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        },
      ],
    };
  }

  const graph: Record<string, unknown>[] = [];

  if (cfg.schemaKind === 'WebApplication') {
    graph.push({
      '@type': 'WebApplication',
      name: seoBody.title,
      url: canonicalUrl,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any',
      description: cfg.metaDescription,
      image: OG_IMAGE_URL,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      ...(cfg.appFeatures ? { featureList: cfg.appFeatures } : {}),
      isPartOf: {
        '@type': 'WebSite',
        name: 'SpotCosmos',
        url: SITE_ORIGIN,
      },
      publisher: publisherObj,
    });
  } else if (cfg.schemaKind === 'Article') {
    graph.push({
      '@type': 'Article',
      headline: seoBody.title,
      name: seoBody.title,
      description: cfg.metaDescription,
      url: canonicalUrl,
      image: OG_IMAGE_URL,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      author: {
        '@type': 'Organization',
        name: 'SpotCosmos Editorial',
        url: SITE_ORIGIN,
      },
      publisher: publisherObj,
      isPartOf: {
        '@type': 'WebSite',
        name: 'SpotCosmos',
        url: SITE_ORIGIN,
      },
    });
  } else {
    graph.push({
      '@type': cfg.schemaKind,
      name: seoBody.title,
      url: canonicalUrl,
      description: cfg.metaDescription,
      image: OG_IMAGE_URL,
      isPartOf: {
        '@type': 'WebSite',
        name: 'SpotCosmos',
        url: SITE_ORIGIN,
      },
    });
  }

  if (cfg.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: cfg.breadcrumbs.map((step, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: step.name,
        item: `${SITE_ORIGIN}${step.path}`,
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

const files = walkHtmlFiles(ROOT_DIR);
let minWords = Infinity;
let maxWords = 0;
let homeWords = 0;
let updatedCount = 0;
let h1Issues = 0;
let metaIssues = 0;

for (const filePath of files) {
  const rel = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
  const routePath = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
  let html = fs.readFileSync(filePath, 'utf8');

  const seo = buildPageSeoBody(routePath);
  const headCfg = buildHeadSeoConfig(routePath);
  const innerHtml = wrapSemanticPage(seo);

  // 1. Update SEO head block (<title>, description, robots, canonical, OG + Twitter cards)
  const headMetaBlock = buildHeadMetaBlock(headCfg);
  const headBlockPattern = /[ \t]*<title>[\s\S]*?(?=[ \t]*<link rel="preconnect")/;
  if (!headBlockPattern.test(html)) {
    throw new Error(`Could not find SEO <head> metadata block in ${rel}`);
  }
  html = html.replace(headBlockPattern, () => `${headMetaBlock}\n`);

  // 2. Ensure official Google AdSense Auto Ads script is present in <head> (idempotent)
  const adsenseBlock = [
    `    <!-- Google AdSense -->`,
    `    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}" crossorigin="anonymous"></script>`,
  ].join('\n');
  const existingAdsensePattern =
    /[ \t]*(?:<!-- Google AdSense -->\r?\n)?[ \t]*<script[^>]*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[^>]*><\/script>/;
  if (existingAdsensePattern.test(html)) {
    html = html.replace(existingAdsensePattern, () => adsenseBlock);
  } else {
    html = html.replace(
      /([ \t]*<script type="application\/ld\+json">)/,
      () => `${adsenseBlock}\n    <script type="application/ld+json">`
    );
  }

  // 3. Refresh Schema.org JSON-LD (@graph)
  const ldJson = buildJsonLd(headCfg, seo);
  const ldBlock = `    <script type="application/ld+json">\n      ${JSON.stringify(ldJson)}\n    </script>`;
  const existingLdPattern = /[ \t]*<script type="application\/ld\+json">[\s\S]*?<\/script>/;
  if (existingLdPattern.test(html)) {
    html = html.replace(existingLdPattern, () => ldBlock);
  } else {
    html = html.replace('  </head>', () => `${ldBlock}\n  </head>`);
  }

  // 3. Populate <div id="root" ...>...</div> (preserving any data-* attributes on #root!)
  const rootPattern = /(<div id="root"[^>]*>)[\s\S]*?(<\/div>\s*<script type="module")/;
  if (!rootPattern.test(html)) {
    throw new Error(`Could not find #root mount point in ${rel}`);
  }
  html = html.replace(rootPattern, (_match, openTag: string, closeTag: string) => `${openTag}${innerHtml}${closeTag}`);

  fs.writeFileSync(filePath, html, 'utf8');
  updatedCount++;

  if (headCfg.metaTitle.length < 30 || headCfg.metaTitle.length > 60) {
    metaIssues++;
    console.warn(`TITLE LENGTH (${headCfg.metaTitle.length}) in ${rel}: ${headCfg.metaTitle}`);
  }
  if (headCfg.metaDescription.length < 120 || headCfg.metaDescription.length > 160) {
    metaIssues++;
    console.warn(`DESC LENGTH (${headCfg.metaDescription.length}) in ${rel}: ${headCfg.metaDescription}`);
  }

  const words = countWords(innerHtml);
  if (routePath === '/') homeWords = words;
  if (words < minWords) minWords = words;
  if (words > maxWords) maxWords = words;
  if (words < 250) {
    console.warn(`WARNING: ${rel} has only ${words} words!`);
  }

  // Verify every significant H1 word appears in the page body prose (lead + bodyHtml)
  const h1Words = extractSignificantWords(seo.title);
  const bodyTokens = new Set(
    stripTags(`${seo.lead} ${seo.bodyHtml}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
  );
  const missingH1Words = h1Words.filter((w) => !bodyTokens.has(w));
  if (missingH1Words.length > 0) {
    h1Issues++;
    console.warn(`H1 MISSING WORDS in ${rel}: [${missingH1Words.join(', ')}]`);
  }
}

console.log(
  `Pre-rendered semantic SEO HTML + Head Meta + JSON-LD across ${updatedCount} pages (home: ${homeWords} words, all pages: ${minWords}–${maxWords} words, H1 mismatches: ${h1Issues}, Meta issues: ${metaIssues}).`
);
