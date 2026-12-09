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

        <section class="space-y-4">
          <h2 class="text-xl font-semibold text-white">Frequently Asked Questions About SpotCosmos &amp; Stargazing</h2>
          <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
            Quick practical answers to help you use this interactive astronomy, planetary atlas, and spaceflight guide on any phone, tablet, or computer.
          </p>
          <div class="space-y-4">
            <article class="space-y-1.5">
              <h3 class="text-base font-semibold text-white">Can I plan tonight’s stargazing without owning a telescope?</h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Yes. Open our Sky Tonight guide and Interactive Star Map to see bright planets like Venus, Jupiter, Mars, and Saturn, major seasonal constellations, lunar phases, and active meteor showers that are clearly visible to the unaided eye or standard binoculars from your city.
              </p>
            </article>
            <article class="space-y-1.5">
              <h3 class="text-base font-semibold text-white">How can I spot the International Space Station passing overhead?</h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Visit our live ISS orbital tracker to check the station’s current ground track, altitude near 408 kilometers, and sunlight status. Look up during the two hours after sunset or before sunrise when the ISS appears as a bright, steady white star gliding smoothly across the sky without blinking.
              </p>
            </article>
            <article class="space-y-1.5">
              <h3 class="text-base font-semibold text-white">Which Indian (ISRO) and global spaceflight missions are covered?</h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Our Space Missions catalog tracks Chandrayaan-1 through Chandrayaan-4, Mangalyaan, Aditya-L1, Gaganyaan, and NISAR alongside NASA, ESA, and JAXA flagship missions including Apollo, Artemis, Voyager, Cassini, Parker Solar Probe, Europa Clipper, Hubble, and the James Webb Space Telescope.
              </p>
            </article>
            <article class="space-y-1.5">
              <h3 class="text-base font-semibold text-white">Does the interactive 3D Solar System work on mobile phones?</h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Yes. Every page on SpotCosmos—including the 3D Solar System explorer, Interactive Star Map, Moon Phase calendar, and Planetary Weight Meter—is engineered for mobile touchscreens with pinch-to-zoom, swipe rotation, and responsive readable cards without requiring app downloads or user accounts.
              </p>
            </article>
            <article class="space-y-1.5">
              <h3 class="text-base font-semibold text-white">Where do the astronomy figures and mission timelines come from?</h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Orbital parameters, planetary specifications, and mission milestones across SpotCosmos are compiled from primary public documentation published by ISRO, NASA, ESA, JAXA, CSA, and peer-reviewed astronomy archives so students and educators can rely on accurate reference data.
              </p>
            </article>
            <article class="space-y-1.5">
              <h3 class="text-base font-semibold text-white">Is my GPS location stored when I use the Sky Tonight planner?</h3>
              <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                Never. Sharing GPS coordinates on the Sky Tonight page is completely optional, and all twilight, planet altitude, and horizon calculations happen locally inside your browser without sending your location to external servers.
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
        'This Privacy Policy explains how SpotCosmos (spotcosmos.com) handles Google Analytics 4 insights, browser local storage, optional GPS location access, live NOAA and ISS data feeds, and your privacy rights.',
      bodyHtml: `
        <section class="space-y-4 text-sm text-slate-300 leading-relaxed">
          <h2 class="text-xl font-semibold text-white">Overview &amp; Minimal Data Collection</h2>
          <p>
            SpotCosmos is operated as a static educational website designed to minimize personal data collection by default. We do not require user accounts, logins, passwords, or payment details, and we never sell personal information or build behavioral advertising profiles. If you choose to email us directly, we use your email address and message strictly to respond to your inquiry.
          </p>
          <h2 class="text-xl font-semibold text-white">Google Analytics, Browser Storage &amp; Optional Location</h2>
          <p>
            We use Google Analytics 4 (GA4) to understand aggregated readership patterns and improve our astronomy articles and interactive tools. Small interface preferences—such as your preferred starfield animation speed, Space Fact of the Day viewed date, chosen stargazing city, and short-lived space weather telemetry caches—are saved strictly inside your own browser’s localStorage and can be cleared anytime through browser settings. On our Sky Tonight, Interactive Star Map, and Aurora Visibility Map pages, GPS location access is strictly optional, never requested automatically on page load, and processed solely inside your browser to compute local twilight, horizon, or aurora viewing coordinates without ever being sent to our servers or third-party telemetry APIs.
          </p>
          <h2 class="text-xl font-semibold text-white">Hosting, Live Data APIs, Children’s Privacy &amp; Rights</h2>
          <p>
            SpotCosmos is hosted on Cloudflare Pages, loads web typography from Google Fonts, and fetches live public telemetry feeds directly in your browser from the NOAA Space Weather Prediction Center (services.swpc.noaa.gov) and WhereTheISS.at (api.wheretheiss.at). Sections such as Junior Space Club are built safely for school students and families without public comment threads, user accounts, or profile forms. Depending on your jurisdiction—including GDPR, CCPA/CPRA, or India’s Digital Personal Data Protection Act—you may request access to or deletion of any email correspondence by contacting <a href="mailto:achintya0019@gmail.com">achintya0019@gmail.com</a>.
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
        <h2 class="text-xl font-semibold text-white">Disclaimers, Limitation of Liability &amp; Contact</h2>
        <p>
          SpotCosmos is provided on an as-is and as-available basis without express or implied warranties of uninterrupted availability, third-party API uptime, or completeness. For any questions regarding these Terms and Conditions, email <a href="mailto:achintya0019@gmail.com">achintya0019@gmail.com</a> or visit our <a href="/contact/">Contact page</a>.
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

const HOME_FAQ_LD = [
  {
    q: 'Can I plan tonight’s stargazing without owning a telescope?',
    a: 'Yes. Open our Sky Tonight guide and Interactive Star Map to see bright planets like Venus, Jupiter, Mars, and Saturn, major seasonal constellations, lunar phases, and active meteor showers visible to the unaided eye or standard binoculars.',
  },
  {
    q: 'How can I spot the International Space Station passing overhead?',
    a: 'Visit our live ISS orbital tracker to check the station’s current ground track, altitude near 408 kilometers, and sunlight status. Look up during the two hours after sunset or before sunrise when the ISS glides smoothly across the sky as a bright steady white star.',
  },
  {
    q: 'Which Indian (ISRO) and global spaceflight missions are covered?',
    a: 'Our Space Missions catalog tracks Chandrayaan-1 through Chandrayaan-4, Mangalyaan, Aditya-L1, Gaganyaan, and NISAR alongside NASA, ESA, and JAXA missions including Apollo, Artemis, Voyager, Cassini, Parker Solar Probe, Europa Clipper, Hubble, and the James Webb Space Telescope.',
  },
  {
    q: 'Does the interactive 3D Solar System work on mobile phones?',
    a: 'Yes. Every page on SpotCosmos—including the 3D Solar System explorer, Interactive Star Map, Moon Phase calendar, and Planetary Weight Meter—is built for mobile touchscreens with pinch-to-zoom, swipe rotation, and responsive cards without downloads or logins.',
  },
  {
    q: 'Where do the astronomy figures and mission timelines come from?',
    a: 'Orbital parameters, planetary specifications, and mission milestones across SpotCosmos are compiled from primary public documentation published by ISRO, NASA, ESA, JAXA, CSA, and peer-reviewed astronomy archives.',
  },
  {
    q: 'Is my GPS location stored when I use the Sky Tonight planner?',
    a: 'Never. Sharing GPS coordinates on the Sky Tonight page is optional, and all twilight, planet altitude, and horizon calculations happen locally inside your browser without sending your location to external servers.',
  },
];

const files = walkHtmlFiles(ROOT_DIR);
let minWords = Infinity;
let maxWords = 0;
let homeWords = 0;
let updatedCount = 0;
let h1Issues = 0;

for (const filePath of files) {
  const rel = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
  const routePath = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
  const canonicalUrl = `${SITE_ORIGIN}${routePath}`;
  let html = fs.readFileSync(filePath, 'utf8');

  const seo = buildPageSeoBody(routePath);
  const innerHtml = wrapSemanticPage(seo);

  // Build Schema.org JSON-LD (always refresh cleanly)
  const ldJson =
    seo.schemaType === 'WebSite'
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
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
            },
            {
              '@type': 'FAQPage',
              mainEntity: HOME_FAQ_LD.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.a,
                },
              })),
            },
          ],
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

  const ldBlock = `    <script type="application/ld+json">\n      ${JSON.stringify(ldJson)}\n    </script>`;
  const existingLdPattern = /[ \t]*<script type="application\/ld\+json">[\s\S]*?<\/script>/;
  if (existingLdPattern.test(html)) {
    html = html.replace(existingLdPattern, () => ldBlock);
  } else {
    html = html.replace('  </head>', () => `${ldBlock}\n  </head>`);
  }

  // Populate <div id="root" ...>...</div> (preserving any data-* attributes on #root!)
  const rootPattern = /(<div id="root"[^>]*>)[\s\S]*?(<\/div>\s*<script type="module")/;
  if (!rootPattern.test(html)) {
    throw new Error(`Could not find #root mount point in ${rel}`);
  }
  html = html.replace(rootPattern, (_match, openTag: string, closeTag: string) => `${openTag}${innerHtml}${closeTag}`);

  fs.writeFileSync(filePath, html, 'utf8');
  updatedCount++;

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
  `Pre-rendered semantic SEO HTML + JSON-LD across ${updatedCount} pages (home: ${homeWords} words, all pages: ${minWords}–${maxWords} words, H1 mismatches: ${h1Issues}).`
);
