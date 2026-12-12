import { ROUTES } from '../lib/routes';

export type MythCategoryId =
  | 'all'
  | 'moon-earth'
  | 'planets-sun'
  | 'cosmos'
  | 'spaceflight'
  | 'solar-weather';

export type MythVerdict = 'busted' | 'partial' | 'nuanced';

export interface SpaceMyth {
  id: string;
  number: string;
  category: Exclude<MythCategoryId, 'all'>;
  categoryLabel: string;
  readTimeSec: number;
  myth: string;
  verdict: MythVerdict;
  verdictHeadline: string;
  quickTruth: string;
  whyBelieved: string;
  keyMetricValue: string;
  keyMetricUnit: string;
  keyMetricContext: string;
  bonusFact: string;
  takeaway: string;
  image: string;
  imageAlt: string;
  imageCredit: string;
  relatedLabel: string;
  relatedHref: string;
}

const MYTH_IMG = {
  auroraOrbit: '/src/assets/images/quiz_aurora_earth_orbit_1797061869335.jpg',
  meteorSky: '/src/assets/images/quiz_meteor_shower_sky_1797061871065.jpg',
  solarEclipse: '/src/assets/images/quiz_total_solar_eclipse_1797061870232.jpg',
  uranusRings: '/src/assets/images/quiz_uranus_ice_giant_1797061871010.jpg',
  planetaryNebula: '/src/assets/images/quiz_planetary_nebula_ring_1797061873389.jpg',
  sun: '/src/assets/images/celestial_star_sun_1796480661926.jpg',
  dawnSatellite: '/src/assets/images/chronicle_dawn_orbit_satellite_1796463311034.jpg',
  earthrise: '/src/assets/images/cinema_apollo_earthrise_1796458272693.jpg',
  rocketLaunch: '/src/assets/images/cinema_rocket_launch_1796458273095.jpg',
  starfield: '/src/assets/images/deep_cosmic_starfield_1796461516661.jpg',
  deepNebula: '/src/assets/images/hero_deep_nebula_1796457241776.jpg',
  iss: '/src/assets/images/human_orbital_station_1796457244489.jpg',
  apolloLanding: '/src/assets/images/mission_apollo_lunar_landing_1796463308946.jpg',
  parker: '/src/assets/images/mission_parker_solar_probe_1796463310197.jpg',
  saturn: '/src/assets/images/solar_saturn_rings_1796457245926.jpg',
  lunarSouthPole: '/src/assets/images/subtopic_lunar_base_southpole_1796464253855.jpg',
  venusMercury: '/src/assets/images/subtopic_venus_mercury_surface_1796464241873.jpg',
  supernovaXray: '/src/assets/images/subtopic_xray_supernova_remnant_1796464243218.jpg',
  spacewalk: '/src/assets/images/topic_astronaut_spacewalk_1796462245801.jpg',
  cometAsteroid: '/src/assets/images/topic_comet_asteroid_1796462243080.jpg',
  europa: '/src/assets/images/topic_ocean_moon_europa_1796462242731.jpg',
  blackHole: '/src/assets/images/universe_black_hole_1796457243957.jpg',
} as const;

const CREDIT = 'SpotCosmos Original Science Art (Royalty-Free · Public Science Data)';

export const MYTH_CATEGORIES: { id: MythCategoryId; label: string }[] = [
  { id: 'all', label: 'All Myths' },
  { id: 'moon-earth', label: 'Moon & Earth' },
  { id: 'planets-sun', label: 'Planets & Sun' },
  { id: 'cosmos', label: 'Black Holes & Stars' },
  { id: 'spaceflight', label: 'Human Spaceflight' },
  { id: 'solar-weather', label: 'Solar Storms & Sky' },
];

export const SPACE_MYTHS: SpaceMyth[] = [
  {
    id: 'great-wall-from-space',
    number: '01',
    category: 'moon-earth',
    categoryLabel: 'Moon & Earth',
    readTimeSec: 35,
    myth: 'The Great Wall of China is the only human-made structure visible from space with the naked eye.',
    verdict: 'busted',
    verdictHeadline: 'Virtually invisible to the unaided eye from orbit',
    quickTruth:
      'At roughly 5 to 8 meters wide and built from local stone and soil that blend right into surrounding hills, the Great Wall is too narrow and low-contrast to spot without telephoto lenses from the ISS—and completely invisible from the Moon. Meanwhile, wide highways, airport runways, greenhouses, and lit cities at night stand out easily.',
    whyBelieved:
      'An 18th-century antiquarian guessed in 1754 that it might be visible from the Moon—more than 200 years before any human ever flew to space.',
    keyMetricValue: '6 m',
    keyMetricUnit: 'typical width',
    keyMetricContext:
      'At 408 km orbital altitude, spotting it equals seeing a human hair from 3 km away.',
    bonusFact:
      'One of the brightest daytime human-made patches easily spotted from orbit is Almería’s massive white plastic greenhouse complex in southern Spain, covering over 300 square kilometers.',
    takeaway:
      'Human city lights and open-pit mines are far easier to spot from orbit than the Great Wall.',
    image: MYTH_IMG.auroraOrbit,
    imageAlt: 'Nighttime Earth city lights glowing clearly from low Earth orbit',
    imageCredit: CREDIT,
    relatedLabel: 'Track the ISS Live',
    relatedHref: ROUTES.issLive,
  },
  {
    id: 'zero-gravity-on-iss',
    number: '02',
    category: 'moon-earth',
    categoryLabel: 'Moon & Earth',
    readTimeSec: 40,
    myth: 'Astronauts float on the International Space Station because there is zero gravity in space.',
    verdict: 'busted',
    verdictHeadline: 'Earth’s gravity is still 89% as strong at ISS altitude',
    quickTruth:
      'At 408 km above Earth, gravity is nearly as strong as it is on the ground. Astronauts float because the station races sideways at 27,600 km/h—so fast that as gravity pulls it downward, Earth curves away beneath it at the exact same rate. Both station and crew are in perpetual free fall.',
    whyBelieved:
      'Seeing astronauts drift effortlessly in weightlessness looks identical to having no gravitational pull at all.',
    keyMetricValue: '89%',
    keyMetricUnit: 'of surface gravity',
    keyMetricContext:
      'Without Earth’s gravity holding it in orbit, the ISS would fly straight into deep space.',
    bonusFact:
      'NASA prefers the term "microgravity" rather than "zero gravity" because tiny vibrations, air drag, and tidal forces still create millionths of a g aboard the station.',
    takeaway: 'Weightlessness in orbit is continuous free fall, not the absence of gravity.',
    image: MYTH_IMG.iss,
    imageAlt: 'International Space Station orbiting in continuous free fall above Earth',
    imageCredit: CREDIT,
    relatedLabel: 'Inspect Live ISS Telemetry',
    relatedHref: ROUTES.issLive,
  },
  {
    id: 'dark-side-of-moon',
    number: '03',
    category: 'moon-earth',
    categoryLabel: 'Moon & Earth',
    readTimeSec: 35,
    myth: 'The far side of the Moon is permanently dark and never receives sunlight.',
    verdict: 'busted',
    verdictHeadline: 'Both sides receive equal sunlight—about 14 Earth days each',
    quickTruth:
      'The Moon is tidally locked to Earth, meaning the same hemisphere always faces us. However, as the Moon orbits Earth every 29.5 days, the Sun lights up every side in turn. During a New Moon, the side facing us is in night while the far side is bathed in full midday sunshine.',
    whyBelieved:
      '“Dark” originally meant “unknown” or “unseen from Earth,” and pop culture—including iconic album titles—made it sound literal.',
    keyMetricValue: '14.8',
    keyMetricUnit: 'Earth days of sunlight',
    keyMetricContext:
      'Every spot on the lunar far side enjoys two straight weeks of daylight each lunar cycle.',
    bonusFact:
      'The Moon’s far side has a noticeably thicker crust and far fewer dark volcanic lava plains (maria) than the near side—a geological puzzle still studied with Chang’e 6 samples.',
    takeaway: 'Call it the “far side” of the Moon—not the dark side.',
    image: MYTH_IMG.earthrise,
    imageAlt: 'Sunlit Earth rising over the cratered lunar horizon',
    imageCredit: CREDIT,
    relatedLabel: 'Check Moon Phase Live',
    relatedHref: ROUTES.moonPhase,
  },
  {
    id: 'mercury-hottest-planet',
    number: '04',
    category: 'planets-sun',
    categoryLabel: 'Planets & Sun',
    readTimeSec: 40,
    myth: 'Mercury is the hottest planet in the Solar System because it is closest to the Sun.',
    verdict: 'busted',
    verdictHeadline: 'Venus is hotter—day and night—thanks to a runaway greenhouse',
    quickTruth:
      'Even though Mercury orbits nearly twice as close to the Sun, it has almost no atmosphere to hold heat, so its night side plunges to −180 °C. Venus is wrapped in a crushing carbon-dioxide atmosphere 92 times thicker than Earth’s, trapping thermal radiation at a steady 465 °C everywhere—hot enough to melt lead.',
    whyBelieved:
      'Intuition says sitting closest to the campfire should always make you warmest, overlooking atmospheric insulation.',
    keyMetricValue: '465 °C',
    keyMetricUnit: 'Venus surface temp',
    keyMetricContext: 'Mercury peaks near 430 °C at noon and drops to −180 °C after sunset.',
    bonusFact:
      'Because Mercury has virtually no tilt (0.03°), deep craters at Mercury’s north and south poles never see sunlight and actually harbor frozen water ice right next to the Sun!',
    takeaway: 'Atmosphere beats proximity: Venus holds the Solar System’s planetary heat record.',
    image: MYTH_IMG.venusMercury,
    imageAlt: 'Blistering volcanic surface beneath Venus’s dense greenhouse cloud layers',
    imageCredit: CREDIT,
    relatedLabel: 'Explore Planets in 3D',
    relatedHref: ROUTES.solarSystem3D,
  },
  {
    id: 'sun-is-yellow-fire',
    number: '05',
    category: 'planets-sun',
    categoryLabel: 'Planets & Sun',
    readTimeSec: 45,
    myth: 'The Sun is a yellow ball of fire burning with oxygen.',
    verdict: 'busted',
    verdictHeadline: 'It is a white plasma sphere powered by nuclear fusion',
    quickTruth:
      'Fire requires chemical combustion with oxygen, which cannot happen inside stars. Instead, the Sun crushes 600 million tons of hydrogen into helium every second through nuclear fusion. Seen from space, it shines pure white across all visible colors—Earth’s atmosphere simply scatters short blue wavelengths, tinting the Sun yellow or orange near the horizon.',
    whyBelieved:
      'Atmospheric scattering makes the Sun appear golden-yellow from Earth, and everyday heat is associated with flames.',
    keyMetricValue: '5,778 K',
    keyMetricUnit: 'photosphere temp',
    keyMetricContext:
      'Peak emission sits near green-blue light, blending all visible wavelengths into crisp white.',
    bonusFact:
      'Snow looks pure white on Earth precisely because sunlight is white; if the Sun were truly yellow, fresh snow would glow bright yellow everywhere.',
    takeaway: 'The Sun glows pure white from space and runs on fusion, never chemical fire.',
    image: MYTH_IMG.sun,
    imageAlt: 'Incandescent solar plasma and magnetic arches radiating from our Sun',
    imageCredit: CREDIT,
    relatedLabel: 'Monitor Live Solar Flares',
    relatedHref: ROUTES.solarFlares,
  },
  {
    id: 'black-holes-vacuum-cleaners',
    number: '06',
    category: 'cosmos',
    categoryLabel: 'Black Holes & Stars',
    readTimeSec: 45,
    myth: 'Black holes act like cosmic vacuum cleaners that aggressively suck in everything around them.',
    verdict: 'busted',
    verdictHeadline: 'From a distance, their gravity matches any star of equal mass',
    quickTruth:
      'A black hole does not pull with magical extra suction. If the Sun were magically compressed into a black hole of the exact same mass (just 6 km wide), Earth and every other planet would keep orbiting on the exact same paths—only in total darkness. Extreme tidal gravity only takes over once an object strays very close to the event horizon.',
    whyBelieved:
      'Sci-fi movies depict swirling whirlpools yanking starships off course from light-years away.',
    keyMetricValue: '6 km',
    keyMetricUnit: 'solar-mass horizon',
    keyMetricContext:
      'Outside the close-in Schwarzschild zone, orbital mechanics behave identically to an ordinary star.',
    bonusFact:
      'At our Milky Way’s center, dozens of massive stars safely orbit the 4-million-solar-mass black hole Sagittarius A* for millions of years without falling in.',
    takeaway: 'Black holes don’t hunt galaxies; matter has to lose orbital speed to fall in.',
    image: MYTH_IMG.blackHole,
    imageAlt: 'Supermassive black hole bending glowing accretion-disk light around its shadow',
    imageCredit: CREDIT,
    relatedLabel: 'Explore Deep Universe',
    relatedHref: ROUTES.category('deep-universe'),
  },
  {
    id: 'seasons-earth-distance',
    number: '07',
    category: 'moon-earth',
    categoryLabel: 'Moon & Earth',
    readTimeSec: 40,
    myth: 'Summer is warmer because Earth moves closer to the Sun during those months.',
    verdict: 'busted',
    verdictHeadline: 'Earth’s 23.4° axial tilt drives the seasons, not orbital distance',
    quickTruth:
      'Earth actually reaches perihelion—its closest point to the Sun—in early January, right in the middle of Northern Hemisphere winter. Seasons happen because Earth’s spin axis tilts 23.4°. When your hemisphere tilts toward the Sun, daylight lasts longer and rays strike the ground steeply instead of spreading thinly at a grazing angle.',
    whyBelieved:
      'Textbook diagrams exaggerate Earth’s slightly elliptical orbit into a dramatic oval, making distance look huge.',
    keyMetricValue: '23.4°',
    keyMetricUnit: 'axial tilt',
    keyMetricContext:
      'Distance varies by only 3.3% all year, while Northern and Southern Hemispheres have opposite seasons.',
    bonusFact:
      'Because Earth moves slightly slower at aphelion (farthest from the Sun in July), Northern Hemisphere summer is actually about 4 to 5 days longer than winter.',
    takeaway:
      'Tilt controls sunlight angle and day length—that is why July is summer in London and winter in Sydney.',
    image: MYTH_IMG.dawnSatellite,
    imageAlt: 'Sunlit curvature of Earth’s atmosphere viewed from orbital dawn',
    imageCredit: CREDIT,
    relatedLabel: 'View 3D Earth Orbit',
    relatedHref: ROUTES.solarSystem3D,
  },
  {
    id: 'asteroid-belt-crowded',
    number: '08',
    category: 'planets-sun',
    categoryLabel: 'Planets & Sun',
    readTimeSec: 40,
    myth: 'Spacecraft must dodge tumbling rocks like an obstacle course when crossing the Asteroid Belt.',
    verdict: 'busted',
    verdictHeadline: 'The Asteroid Belt is almost entirely empty space',
    quickTruth:
      'Despite holding millions of rocks between Mars and Jupiter, the region is unimaginably vast. Significant asteroids are separated on average by roughly one million kilometers—more than twice the distance from Earth to the Moon. NASA’s Pioneer, Voyager, Galileo, Cassini, and New Horizons probes all sailed straight through without a single collision.',
    whyBelieved:
      'Cinema chase scenes pack asteroids bumper-to-bumper to create high-speed visual suspense.',
    keyMetricValue: '~1M km',
    keyMetricUnit: 'average spacing',
    keyMetricContext:
      'All mass in the entire Main Asteroid Belt combined equals only about 3% of Earth’s Moon.',
    bonusFact:
      'One-third of the entire Asteroid Belt’s mass sits inside a single dwarf planet: Ceres, a spherical world 940 km wide visited by NASA’s Dawn spacecraft.',
    takeaway: 'Standing on an asteroid, you would almost never see another one with the naked eye.',
    image: MYTH_IMG.cometAsteroid,
    imageAlt: 'Solitary rocky asteroid floating across the vast emptiness of space',
    imageCredit: CREDIT,
    relatedLabel: 'Browse Celestial Bodies',
    relatedHref: ROUTES.celestialBodies,
  },
  {
    id: 'polaris-brightest-star',
    number: '09',
    category: 'cosmos',
    categoryLabel: 'Black Holes & Stars',
    readTimeSec: 35,
    myth: 'Polaris, the North Star, is the brightest star in the night sky.',
    verdict: 'busted',
    verdictHeadline: 'Polaris ranks around 48th brightest—Sirius outshines it easily',
    quickTruth:
      'Polaris is famous for its position, not its brilliance. Because it sits less than one degree from Earth’s north celestial pole, the entire northern sky appears to pivot around it while Polaris holds steady. The truly brightest night star is Sirius in Canis Major, shining roughly 25 times brighter from Earth.',
    whyBelieved:
      'Being the single most famous navigation star leads many stargazers to assume it must also be the brightest.',
    keyMetricValue: '#48',
    keyMetricUnit: 'brightness rank',
    keyMetricContext:
      'Sirius shines at magnitude −1.46, compared to Polaris at a modest magnitude +1.98.',
    bonusFact:
      'Polaris will not be Earth’s North Star forever: Earth’s slow 25,800-year axial wobble (precession) made Thuban the pole star when the Egyptian pyramids were built, and Vega will take over around AD 14,000.',
    takeaway: 'Find Polaris by following the two pointer stars at the front edge of the Big Dipper.',
    image: MYTH_IMG.starfield,
    imageAlt: 'Deep night sky starfield showing stars of widely varying brightness and color',
    imageCredit: CREDIT,
    relatedLabel: 'Open Interactive Star Map',
    relatedHref: ROUTES.starMap,
  },
  {
    id: 'astronaut-explode-vacuum',
    number: '10',
    category: 'spaceflight',
    categoryLabel: 'Human Spaceflight',
    readTimeSec: 50,
    myth: 'Without a spacesuit, a human body would instantly explode or freeze solid in space.',
    verdict: 'busted',
    verdictHeadline: 'Human skin holds pressure well—suffocation is the real danger',
    quickTruth:
      'Your skin and connective tissues are far too elastic and strong to burst at a 1-atmosphere pressure drop. You would also not freeze instantly because vacuum is an insulator—heat only leaves slowly by radiation. Instead, oxygen strips from the blood within roughly 15 seconds, causing unconsciousness, while surface moisture on eyes and tongue boils away.',
    whyBelieved:
      'Science-fiction thrillers dramatize decompression with explosive pressure effects and instant ice crystals.',
    keyMetricValue: '~15 s',
    keyMetricUnit: 'useful consciousness',
    keyMetricContext:
      'Blood stays liquid inside vessels thanks to elastic arterial pressure; oxygen loss is the acute hazard.',
    bonusFact:
      'In a 1965 NASA vacuum-chamber accident, a technician whose suit tore briefly passed out after 14 seconds—reporting the last thing he felt was saliva fizzing on his tongue—and recovered completely after rapid repressurization.',
    takeaway: 'Vacuum kills rapidly through hypoxia, not Hollywood explosions or flash-freezing.',
    image: MYTH_IMG.spacewalk,
    imageAlt: 'Astronaut performing an extravehicular spacewalk in a pressurized spacesuit',
    imageCredit: CREDIT,
    relatedLabel: 'Explore Human Spaceflight',
    relatedHref: ROUTES.category('human-spaceflight'),
  },
  {
    id: 'nasa-million-dollar-pen',
    number: '11',
    category: 'spaceflight',
    categoryLabel: 'Human Spaceflight',
    readTimeSec: 45,
    myth: 'NASA spent millions inventing a zero-gravity pen while the Soviets simply used pencils.',
    verdict: 'busted',
    verdictHeadline: 'A private company funded the pen—and both agencies adopted it',
    quickTruth:
      'Early NASA and Soviet crews both used pencils, but wooden shavings and conductive graphite tips breaking off in microgravity posed real fire and electronics hazards. Businessman Paul C. Fisher independently developed the pressurized AG7 Space Pen with his own capital, then sold pens to NASA—and soon after to the Soviet space program—for about $2.95 to $6 each.',
    whyBelieved:
      'It makes a punchy urban legend about government bureaucracy, even though the engineering facts tell a different story.',
    keyMetricValue: '$2.95',
    keyMetricUnit: 'NASA unit cost',
    keyMetricContext:
      'Fisher Pen Co. privately funded R&D; both Apollo and Soyuz crews switched away from graphite pencils.',
    bonusFact:
      'Before Fisher’s pen arrived, Soviet cosmonauts actually switched from graphite pencils to wax grease pencils on plastic slates specifically to stop broken tips floating into cabin vents.',
    takeaway:
      'Graphite dust and pure oxygen cabins don’t mix—pressurized pens solved a genuine safety risk.',
    image: MYTH_IMG.apolloLanding,
    imageAlt: 'Apollo lunar module on the Moon from humanity’s early crewed exploration era',
    imageCredit: CREDIT,
    relatedLabel: 'Read Spaceflight Timeline',
    relatedHref: ROUTES.timeline,
  },
  {
    id: 'saturn-only-ringed-planet',
    number: '12',
    category: 'planets-sun',
    categoryLabel: 'Planets & Sun',
    readTimeSec: 35,
    myth: 'Saturn is the only planet in our Solar System with rings.',
    verdict: 'busted',
    verdictHeadline: 'All four giant planets—and even some asteroids—wear rings',
    quickTruth:
      'Jupiter, Uranus, and Neptune all possess ring systems, too. Saturn’s rings simply steal the spotlight because they are vast and composed of bright, reflective water ice. The rings around Jupiter, Uranus, and Neptune are narrower and made of dark dust and organic-coated particles, making them far harder to detect without spacecraft or infrared telescopes.',
    whyBelieved:
      'Through backyard telescopes, only Saturn’s icy rings shine clearly enough to see.',
    keyMetricValue: '4 / 4',
    keyMetricUnit: 'giant planets ringed',
    keyMetricContext:
      'Even centaur asteroid Chariklo and dwarf planet Haumea have confirmed ring systems.',
    bonusFact:
      'Uranus’s faint rings were discovered completely by accident in 1977 when astronomers watched a distant star blink off and on five times just before and after passing behind the planet.',
    takeaway:
      'Planetary rings are a standard feature of giant worlds—Saturn just got the brightest icy set.',
    image: MYTH_IMG.uranusRings,
    imageAlt: 'Pale cyan ice giant Uranus surrounded by delicate vertical rings',
    imageCredit: CREDIT,
    relatedLabel: 'Inspect Saturn & Uranus in 3D',
    relatedHref: ROUTES.solarSystem3D,
  },
  {
    id: 'rockets-push-against-air',
    number: '13',
    category: 'spaceflight',
    categoryLabel: 'Human Spaceflight',
    readTimeSec: 40,
    myth: 'Rockets accelerate in space by pushing their exhaust flames against the surrounding air.',
    verdict: 'busted',
    verdictHeadline: 'Rockets actually work better in a vacuum via Newton’s Third Law',
    quickTruth:
      'A rocket engine does not need air to push against—in fact, atmospheric pressure slightly resists exhaust flow. Inside the combustion chamber, hot gas expands and rockets out the nozzle at kilometers per second. By Newton’s Third Law (conservation of momentum), throwing mass backward pushes the spacecraft forward with equal and opposite force.',
    whyBelieved:
      'Jet engines and propellers rely on air, and a famous 1920 newspaper editorial mocked Robert Goddard with this exact error.',
    keyMetricValue: '+15%',
    keyMetricUnit: 'vacuum thrust gain',
    keyMetricContext:
      'Vacuum-optimized upper-stage nozzles achieve higher specific impulse with zero air resistance.',
    bonusFact:
      'The New York Times famously printed a humorous formal retraction to Robert Goddard’s 1920 critique on July 17, 1969—the very day Apollo 11 was flying toward the Moon.',
    takeaway:
      'Rockets push against their own expelled propellant, making vacuum their ideal playground.',
    image: MYTH_IMG.rocketLaunch,
    imageAlt: 'Orbital launch rocket firing supersonic exhaust into the night sky',
    imageCredit: CREDIT,
    relatedLabel: 'Browse Space Missions',
    relatedHref: ROUTES.missions,
  },
  {
    id: 'space-is-freezing-everywhere',
    number: '14',
    category: 'cosmos',
    categoryLabel: 'Black Holes & Stars',
    readTimeSec: 45,
    myth: 'Outer space is uniformly freezing cold everywhere you go.',
    verdict: 'nuanced',
    verdictHeadline: 'Empty deep space is −270 °C, yet sunlit spacecraft bake at +120 °C',
    quickTruth:
      'Deep space far from stars sits near 2.7 K (−270.45 °C), the glow of the cosmic microwave background. Yet temperature in space depends entirely on whether you are in sunlight or shadow. Without an atmosphere to scatter rays or carry heat away, the sunlit side of the ISS reaches +121 °C while the shaded side drops to −157 °C at the exact same moment.',
    whyBelieved:
      'People equate space with deep-space background temperatures and forget fierce unfiltered solar radiation.',
    keyMetricValue: '278 °C',
    keyMetricUnit: 'ISS sun-to-shade swing',
    keyMetricContext:
      'Spacesuits and satellites use reflective gold foil and active liquid-cooling loops to prevent overheating.',
    bonusFact:
      'The James Webb Space Telescope uses a five-layer tennis-court-sized sunshield that keeps its Sun-facing side at +85 °C while its shaded mirror stays at a frigid −233 °C.',
    takeaway: 'In orbit around a star, managing overheating is often tougher than staying warm.',
    image: MYTH_IMG.parker,
    imageAlt: 'Heat-shielded spacecraft enduring intense sunlight in the Sun’s outer corona',
    imageCredit: CREDIT,
    relatedLabel: 'Explore Origin of the Universe',
    relatedHref: ROUTES.universeOrigin,
  },
  {
    id: 'stars-twinkle-on-off',
    number: '15',
    category: 'cosmos',
    categoryLabel: 'Black Holes & Stars',
    readTimeSec: 35,
    myth: 'Stars twinkle because they rapidly flicker brighter and dimmer in space.',
    verdict: 'busted',
    verdictHeadline: 'Earth’s turbulent air bends starlight—stars shine steadily above it',
    quickTruth:
      'Distant stars are so far away they appear as microscopic pinpoints of light. As that razor-thin beam passes through shifting layers of warm and cool air in Earth’s atmosphere, pockets of turbulence bend the beam slightly every millisecond—making it dance and shimmer. Planets look like tiny discs rather than pinpoints, so their light averages out and rarely twinkles.',
    whyBelieved:
      'From the ground, the shimmering looks completely intrinsic to the star itself.',
    keyMetricValue: '0',
    keyMetricUnit: 'twinkling in orbit',
    keyMetricContext:
      'Avoiding atmospheric scintillation is a primary reason Hubble and JWST operate in space.',
    bonusFact:
      'Modern giant ground telescopes fire sodium lasers into the upper sky to create an artificial guide star, flexing deformable mirrors 1,000 times per second to cancel atmospheric twinkling.',
    takeaway:
      'If a bright sky dot shines steady instead of twinkling, you are probably looking at a planet.',
    image: MYTH_IMG.meteorSky,
    imageAlt: 'Crisp Milky Way stars and night sky over a mountain observatory',
    imageCredit: CREDIT,
    relatedLabel: 'Plan Tonight’s Sky Viewing',
    relatedHref: ROUTES.skyTonight,
  },
  {
    id: 'sound-in-space-explosions',
    number: '16',
    category: 'spaceflight',
    categoryLabel: 'Human Spaceflight',
    readTimeSec: 40,
    myth: 'Space is 100% silent everywhere, so sound waves cannot exist anywhere beyond Earth.',
    verdict: 'partial',
    verdictHeadline:
      'Silent to human ears in vacuum, yet pressure waves ripple through dense gas clouds',
    quickTruth:
      'In the near-vacuum between planets, molecules are far too sparse for human ears to hear any spaceship roar or explosion. However, across giant galaxy clusters and thick nebulae—like the Perseus Cluster around a supermassive black hole—tenuous hot gas carries genuine low-frequency acoustic pressure waves pitched 57 octaves below middle C.',
    whyBelieved:
      'The famous rule “in space no one can hear you scream” is right for human hearing, though astrophysics finds cosmic pressure waves.',
    keyMetricValue: '−57',
    keyMetricUnit: 'octaves below middle C',
    keyMetricContext:
      'Chandra X-ray Observatory detected giant acoustic ripples spanning 30,000 light-years in the Perseus Cluster.',
    bonusFact:
      'Astronauts on spacewalks can actually hear muffled vibrations inside their own suits—such as drill motors or tool taps—traveling directly through solid metal and suit air to their ears.',
    takeaway:
      'You won’t hear a sci-fi laser battle in orbit, but dense cosmic gas clouds do hum at ultra-low bass.',
    image: MYTH_IMG.supernovaXray,
    imageAlt: 'Superheated cosmic gas waves expanding across a supernova remnant',
    imageCredit: CREDIT,
    relatedLabel: 'Explore Space Observatories',
    relatedHref: ROUTES.category('observatories'),
  },
  {
    id: 'solar-flare-burn-earth',
    number: '17',
    category: 'solar-weather',
    categoryLabel: 'Solar Storms & Sky',
    readTimeSec: 45,
    myth: 'A giant solar flare could physically scorch Earth’s surface or strip away our atmosphere overnight.',
    verdict: 'busted',
    verdictHeadline: 'Earth’s magnetic field and atmosphere shield life—technology takes the hit',
    quickTruth:
      'Even an extreme X-class solar flare and coronal mass ejection cannot incinerate Earth’s surface or boil away our air. Our magnetosphere and dense upper atmosphere absorb harmful X-rays and deflect charged particles safely toward the poles, igniting brilliant auroras. The real risk is to modern infrastructure: satellites, GPS timing, HF radio, and long-distance power grids.',
    whyBelieved:
      'Viral headlines confuse harmless radiation storms on the surface with real technological risks like the 1859 Carrington Event.',
    keyMetricValue: '150M km',
    keyMetricUnit: 'Sun–Earth buffer',
    keyMetricContext:
      'Earth’s magnetosphere deflects solar plasma while atmospheric ozone and nitrogen block flare X-rays.',
    bonusFact:
      'During the historic May 2024 G5 geomagnetic storm, Earth’s magnetic shield turned fierce solar plasma into vivid pink and green auroras spotted as far south as Ladakh in India, Mexico, and Florida.',
    takeaway: 'Solar storms threaten power grids and satellites—not human life on the ground.',
    image: MYTH_IMG.auroraOrbit,
    imageAlt: 'Vivid green and violet aurora curtains shielding Earth’s upper atmosphere',
    imageCredit: CREDIT,
    relatedLabel: 'Check Live Geomagnetic Storms',
    relatedHref: ROUTES.geomagneticStorms,
  },
  {
    id: 'full-moon-causes-chaos',
    number: '18',
    category: 'solar-weather',
    categoryLabel: 'Solar Storms & Sky',
    readTimeSec: 40,
    myth: 'The Full Moon’s extra gravity disrupts human sleep, mood, and emergency room visits.',
    verdict: 'partial',
    verdictHeadline: 'Gravity barely changes—only extra moonlight nudges sleep slightly',
    quickTruth:
      'Large meta-analyses of hospital admissions and crime records consistently find no spike during a Full Moon, and lunar gravity pulls on a human body less than a mosquito resting on your arm. One subtle real effect does exist: before electric lights (and even slightly today), bright full-moonlight in the evening can delay bedtime by about 15–30 minutes.',
    whyBelieved:
      'Confirmation bias makes people notice an unusual night whenever a bright Full Moon happens to hang overhead.',
    keyMetricValue: '0.0003%',
    keyMetricUnit: 'body weight tidal shift',
    keyMetricContext:
      'Oceans respond to tidal forces only because water spans thousands of kilometers across Earth.',
    bonusFact:
      'The Moon’s gravitational pull is the exact same strength during a New Moon as during a Full Moon—only the angle of sunlight hitting the lunar face changes!',
    takeaway:
      'The Full Moon lights up night skies and drives higher spring tides, not emergency room surges.',
    image: MYTH_IMG.solarEclipse,
    imageAlt: 'Lunar silhouette aligned with the Sun’s corona during a total eclipse',
    imageCredit: CREDIT,
    relatedLabel: 'Track Tonight’s Aurora & Sky',
    relatedHref: ROUTES.auroraMap,
  },
  {
    id: 'moon-is-bone-dry',
    number: '19',
    category: 'moon-earth',
    categoryLabel: 'Moon & Earth',
    readTimeSec: 40,
    myth: 'The Moon is completely bone-dry with zero water anywhere on its surface.',
    verdict: 'busted',
    verdictHeadline: 'Water molecules and polar crater ice exist across the Moon',
    quickTruth:
      'For decades after Apollo, textbooks called the Moon completely dry. That changed in 2008–2009 when ISRO’s Chandrayaan-1 and NASA’s LCROSS impact mission confirmed hydroxyl and water molecules across lunar soil—and millions of tons of frozen water ice trapped inside permanently shadowed craters near the Moon’s South Pole.',
    whyBelieved:
      'Apollo landed near the scorching sunlit lunar equator where exposed surface water quickly evaporates into space.',
    keyMetricValue: '600M+',
    keyMetricUnit: 'tons of polar ice (est.)',
    keyMetricContext:
      'Shadowed lunar polar craters stay below −200 °C for billions of years, acting as natural cosmic freezers.',
    bonusFact:
      'Future lunar bases plan to harvest polar water ice not only for drinking water and breathable oxygen, but also to split it into liquid hydrogen and liquid oxygen rocket fuel.',
    takeaway:
      'Lunar polar ice is the main reason India’s Chandrayaan-3 and NASA’s Artemis both target the Moon’s South Pole.',
    image: MYTH_IMG.lunarSouthPole,
    imageAlt: 'Sunlit ridge overlooking permanently shadowed ice-bearing craters at the lunar South Pole',
    imageCredit: CREDIT,
    relatedLabel: 'Explore Moon Missions',
    relatedHref: `${ROUTES.missions}?destination=moon`,
  },
  {
    id: 'shooting-stars-are-stars',
    number: '20',
    category: 'solar-weather',
    categoryLabel: 'Solar Storms & Sky',
    readTimeSec: 35,
    myth: 'Shooting stars are real stars falling out of the sky.',
    verdict: 'busted',
    verdictHeadline: 'They are sand-sized dust grains glowing in Earth’s upper atmosphere',
    quickTruth:
      'Actual stars are gigantic balls of plasma trillions of kilometers away and cannot fall into Earth’s sky. A "shooting star" (meteor) is usually a tiny speck of comet dust or asteroid rock—often smaller than a pea—slamming into Earth’s atmosphere 80 to 100 km overhead at up to 250,000 km/h, heating the air around it until it flashes brightly for a second.',
    whyBelieved:
      'Their brief, brilliant white streaks look exactly like a distant star suddenly detaching and zipping across the night.',
    keyMetricValue: '1 – 5 mm',
    keyMetricUnit: 'typical meteoroid size',
    keyMetricContext:
      'Annual meteor showers like the Perseids happen when Earth passes through old comet dust trails.',
    bonusFact:
      'The colors of bright meteors reveal their chemistry: green streaks come from glowing oxygen and magnesium, orange-yellow from sodium, and violet from calcium.',
    takeaway: 'When you wish on a shooting star, you are really wishing on a glowing speck of ancient comet dust.',
    image: MYTH_IMG.meteorSky,
    imageAlt: 'Bright green-white meteor streaking across a dark starry sky',
    imageCredit: CREDIT,
    relatedLabel: 'Plan Tonight’s Stargazing',
    relatedHref: ROUTES.skyTonight,
  },
  {
    id: 'comet-tail-trails-behind',
    number: '21',
    category: 'planets-sun',
    categoryLabel: 'Planets & Sun',
    readTimeSec: 40,
    myth: 'A comet’s glowing tail always streams directly behind the direction the comet is moving.',
    verdict: 'busted',
    verdictHeadline: 'Solar wind blows comet tails straight away from the Sun—even forward!',
    quickTruth:
      'Unlike smoke trailing behind a jet plane in air, space has no air drag to push a comet’s tail backward. Instead, fast-moving solar wind and sunlight radiation pressure blast gas and dust straight outward from the Sun. As a comet rounds the Sun and heads back out into deep space, its tail actually points ahead of it like a windsock.',
    whyBelieved:
      'On Earth, banners, smoke, and hair always trail behind moving vehicles, so our brains assume comets do the same.',
    keyMetricValue: '100M+ km',
    keyMetricUnit: 'max comet tail span',
    keyMetricContext:
      'Some giant comet ion tails stretch longer than the distance from Earth to Mars.',
    bonusFact:
      'A comet’s solid icy nucleus is typically just a few kilometers wide—smaller than a city—yet its glowing gas coma can swell larger than the planet Jupiter.',
    takeaway: 'A comet’s tail is a giant cosmic windsock pointing away from the Sun, not backward along its path.',
    image: MYTH_IMG.cometAsteroid,
    imageAlt: 'Icy comet with a luminous coma and tail swept away by solar wind',
    imageCredit: CREDIT,
    relatedLabel: 'Explore Asteroids & Comets',
    relatedHref: ROUTES.topic('asteroids-comets'),
  },
  {
    id: 'sun-will-explode-supernova',
    number: '22',
    category: 'cosmos',
    categoryLabel: 'Black Holes & Stars',
    readTimeSec: 45,
    myth: 'Our Sun will eventually explode in a violent supernova and turn into a black hole.',
    verdict: 'busted',
    verdictHeadline: 'Our Sun is too lightweight to go supernova—it will become a white dwarf',
    quickTruth:
      'Only massive stars weighing at least 8 times the mass of our Sun end their lives in core-collapse supernovae, and black holes typically require stars 20+ times more massive. In roughly 5 billion years, our Sun will swell peacefully into a red giant, drift off its outer gas layers as a glowing planetary nebula, and leave behind a calm, Earth-sized white dwarf.',
    whyBelieved:
      'Supernovae and black holes are the most dramatic stellar endings in documentaries, so people assume every star meets that fate.',
    keyMetricValue: '8× M☉',
    keyMetricUnit: 'minimum supernova mass',
    keyMetricContext:
      'Over 97% of all stars in the Milky Way—including our Sun—end quietly as white dwarfs.',
    bonusFact:
      'Even after the Sun becomes a white dwarf, its leftover core will be so dense that a single sugar-cube-sized scoop would weigh as much as a pickup truck.',
    takeaway: 'Our Sun’s grand finale will be a glowing cosmic ring nebula, not a violent supernova blast.',
    image: MYTH_IMG.planetaryNebula,
    imageAlt: 'Glowing planetary nebula shell expanding peacefully around a central white dwarf',
    imageCredit: CREDIT,
    relatedLabel: 'Explore Deep Universe',
    relatedHref: ROUTES.category('deep-universe'),
  },
  {
    id: 'orbits-are-perfect-circles',
    number: '23',
    category: 'planets-sun',
    categoryLabel: 'Planets & Sun',
    readTimeSec: 40,
    myth: 'Planets and moons always travel in perfectly circular orbits.',
    verdict: 'busted',
    verdictHeadline: 'Gravity produces elliptical orbits—with speeds changing along the loop',
    quickTruth:
      'Johannes Kepler proved in 1609 that planetary orbits are ellipses, not perfect circles, with the Sun offset slightly from the center. Earth’s distance to the Sun changes by about 5 million kilometers every year, Mercury’s orbit is noticeably egg-shaped, and long-period comets trace vastly stretched ovals that speed up dramatically as they whip near the Sun.',
    whyBelieved:
      'Classroom models and quick textbook sketches draw neat compass circles to keep diagrams simple.',
    keyMetricValue: '5M km',
    keyMetricUnit: 'Earth annual orbit swing',
    keyMetricContext:
      'Earth races roughly 1 km/s faster in January (perihelion) than in July (aphelion).',
    bonusFact:
      'Engineers deliberately use stretched "Molniya" elliptical orbits for high-latitude communications satellites so they linger high over Arctic regions for 8 hours at a time.',
    takeaway: 'In orbital mechanics, a perfect circle is just a rare special case of an ellipse.',
    image: MYTH_IMG.saturn,
    imageAlt: 'Ringed giant planet Saturn moving along its elliptical solar orbit',
    imageCredit: CREDIT,
    relatedLabel: 'Inspect Orbits in 3D',
    relatedHref: ROUTES.solarSystem3D,
  },
  {
    id: 'no-stars-in-moon-photos',
    number: '24',
    category: 'spaceflight',
    categoryLabel: 'Human Spaceflight',
    readTimeSec: 40,
    myth: 'Apollo Moon landing photos must be fake because you cannot see stars in the black sky.',
    verdict: 'busted',
    verdictHeadline: 'Fast daytime camera exposures cannot pick up faint stars',
    quickTruth:
      'Every Apollo moonwalk took place during bright lunar morning when unfiltered sunlight lit the white spacesuits and dusty ground as brightly as a sunny beach on Earth. To avoid blinding white-out photos, astronauts used fast shutter speeds (1/250th of a second)—far too brief for faint starlight to register on film. The exact same thing happens when you photograph a bright city street at night on your phone.',
    whyBelieved:
      'Because the Moon has no atmosphere to turn the sky blue, the black background tricks our eyes into expecting a nighttime long-exposure starfield.',
    keyMetricValue: '1/250 s',
    keyMetricUnit: 'Apollo camera shutter',
    keyMetricContext:
      'Capturing faint stars needs multi-second exposures, which would completely wash out sunlit astronauts.',
    bonusFact:
      'Astronauts actually DID photograph stars from the Moon during Apollo 16—using a dedicated ultraviolet camera pointed away from the bright ground with long exposures!',
    takeaway: 'No stars in bright orbital or lunar daylight photos is basic camera physics, not a conspiracy.',
    image: MYTH_IMG.apolloLanding,
    imageAlt: 'Sunlit lunar lander and craters photographed against a pitch-black airless sky',
    imageCredit: CREDIT,
    relatedLabel: 'Read Apollo Mission Archive',
    relatedHref: ROUTES.topic('apollo-lunar-program'),
  },
];
