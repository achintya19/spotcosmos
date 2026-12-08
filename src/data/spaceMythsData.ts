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
  takeaway: string;
  relatedLabel: string;
  relatedHref: string;
}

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
    keyMetricContext: 'At 408 km orbital altitude, spotting it equals seeing a human hair from 3 km away.',
    takeaway: 'Human city lights and open-pit mines are far easier to spot from orbit than the Great Wall.',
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
    keyMetricContext: 'Without Earth’s gravity holding it in orbit, the ISS would fly straight into deep space.',
    takeaway: 'Weightlessness in orbit is continuous free fall, not the absence of gravity.',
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
    keyMetricContext: 'Every spot on the lunar far side enjoys two straight weeks of daylight each lunar cycle.',
    takeaway: 'Call it the “far side” of the Moon—not the dark side.',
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
    takeaway: 'Atmosphere beats proximity: Venus holds the Solar System’s planetary heat record.',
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
    keyMetricContext: 'Peak emission sits near green-blue light, blending all visible wavelengths into crisp white.',
    takeaway: 'The Sun glows pure white from space and runs on fusion, never chemical fire.',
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
    keyMetricContext: 'Outside the close-in Schwarzschild zone, orbital mechanics behave identically to an ordinary star.',
    takeaway: 'Black holes don’t hunt galaxies; matter has to lose orbital speed to fall in.',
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
    keyMetricContext: 'Distance varies by only 3.3% all year, while Northern and Southern Hemispheres have opposite seasons.',
    takeaway: 'Tilt controls sunlight angle and day length—that is why July is summer in London and winter in Sydney.',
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
    keyMetricContext: 'All mass in the entire Main Asteroid Belt combined equals only about 3% of Earth’s Moon.',
    takeaway: 'Standing on an asteroid, you would almost never see another one with the naked eye.',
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
    keyMetricContext: 'Sirius shines at magnitude −1.46, compared to Polaris at a modest magnitude +1.98.',
    takeaway: 'Find Polaris by following the two pointer stars at the front edge of the Big Dipper.',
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
    keyMetricContext: 'Blood stays liquid inside vessels thanks to elastic arterial pressure; oxygen loss is the acute hazard.',
    takeaway: 'Vacuum kills rapidly through hypoxia, not Hollywood explosions or flash-freezing.',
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
    keyMetricContext: 'Fisher Pen Co. privately funded R&D; both Apollo and Soyuz crews switched away from graphite pencils.',
    takeaway: 'Graphite dust and pure oxygen cabins don’t mix—pressurized pens solved a genuine safety risk.',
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
    keyMetricContext: 'Even centaur asteroid Chariklo and dwarf planet Haumea have confirmed ring systems.',
    takeaway: 'Planetary rings are a standard feature of giant worlds—Saturn just got the brightest icy set.',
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
    keyMetricContext: 'Vacuum-optimized upper-stage nozzles achieve higher specific impulse with zero air resistance.',
    takeaway: 'Rockets push against their own expelled propellant, making vacuum their ideal playground.',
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
    keyMetricContext: 'Spacesuits and satellites use reflective gold foil and active liquid-cooling loops to prevent overheating.',
    takeaway: 'In orbit around a star, managing overheating is often tougher than staying warm.',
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
    keyMetricContext: 'Avoiding atmospheric scintillation is a primary reason Hubble and JWST operate in space.',
    takeaway: 'If a bright sky dot shines steady instead of twinkling, you are probably looking at a planet.',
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
    verdictHeadline: 'Silent to human ears in vacuum, yet pressure waves ripple through dense gas clouds',
    quickTruth:
      'In the near-vacuum between planets, molecules are far too sparse for human ears to hear any spaceship roar or explosion. However, across giant galaxy clusters and thick nebulae—like the Perseus Cluster around a supermassive black hole—tenuous hot gas carries genuine low-frequency acoustic pressure waves pitched 57 octaves below middle C.',
    whyBelieved:
      'The famous rule “in space no one can hear you scream” is right for human hearing, though astrophysics finds cosmic pressure waves.',
    keyMetricValue: '−57',
    keyMetricUnit: 'octaves below middle C',
    keyMetricContext: 'Chandra X-ray Observatory detected giant acoustic ripples spanning 30,000 light-years in the Perseus Cluster.',
    takeaway: 'You won’t hear a sci-fi laser battle in orbit, but dense cosmic gas clouds do hum at ultra-low bass.',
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
    keyMetricContext: 'Earth’s magnetosphere deflects solar plasma while atmospheric ozone and nitrogen block flare X-rays.',
    takeaway: 'Solar storms threaten power grids and satellites—not human life on the ground.',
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
    keyMetricContext: 'Oceans respond to tidal forces only because water spans thousands of kilometers across Earth.',
    takeaway: 'The Full Moon lights up night skies and drives higher spring tides, not emergency room surges.',
    relatedLabel: 'Track Tonight’s Aurora & Sky',
    relatedHref: ROUTES.auroraMap,
  },
];
