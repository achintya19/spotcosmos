export type QuizCategoryId =
  | 'mixed'
  | 'solar-system'
  | 'spaceflight'
  | 'cosmology';

export type QuizDifficulty = 'all' | 'cadet' | 'specialist';

export interface QuizQuestion {
  id: string;
  category: Exclude<QuizCategoryId, 'mixed'>;
  categoryLabel: string;
  difficulty: Exclude<QuizDifficulty, 'all'>;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  funFact: string;
  image: string;
  imageAlt: string;
  imageCredit: string;
}

export interface QuizVisualFact {
  id: string;
  category: string;
  metric: string;
  title: string;
  fact: string;
  image: string;
  imageAlt: string;
  credit: string;
}

export interface QuizCategoryMeta {
  id: QuizCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

const IMG = {
  auroraOrbit: '/src/assets/images/quiz_aurora_earth_orbit_1797061869335.jpg',
  meteorSky: '/src/assets/images/quiz_meteor_shower_sky_1797061871065.jpg',
  solarEclipse: '/src/assets/images/quiz_total_solar_eclipse_1797061870232.jpg',
  uranusRings: '/src/assets/images/quiz_uranus_ice_giant_1797061871010.jpg',
  planetaryNebula: '/src/assets/images/quiz_planetary_nebula_ring_1797061873389.jpg',
  sun: '/src/assets/images/celestial_star_sun_1796480661926.jpg',
  pulsar: '/src/assets/images/celestial_pulsar_neutron_1796480661411.jpg',
  quasar: '/src/assets/images/celestial_quasar_jet_1796480664255.jpg',
  whiteDwarf: '/src/assets/images/celestial_white_dwarf_1796480665243.jpg',
  dawnSatellite: '/src/assets/images/chronicle_dawn_orbit_satellite_1796463311034.jpg',
  earthrise: '/src/assets/images/cinema_apollo_earthrise_1796458272693.jpg',
  jupiter: '/src/assets/images/cinema_jupiter_storms_1796458274286.jpg',
  pillars: '/src/assets/images/cinema_pillars_nebula_1796458271773.jpg',
  rocketLaunch: '/src/assets/images/cinema_rocket_launch_1796458273095.jpg',
  spiralGalaxy: '/src/assets/images/cinema_spiral_galaxy_1796458274193.jpg',
  starfield: '/src/assets/images/deep_cosmic_starfield_1796461516661.jpg',
  primaryGalaxy: '/src/assets/images/galaxy_primary_spiral_1796461513679.jpg',
  deepNebula: '/src/assets/images/hero_deep_nebula_1796457241776.jpg',
  iss: '/src/assets/images/human_orbital_station_1796457244489.jpg',
  apolloLanding: '/src/assets/images/mission_apollo_lunar_landing_1796463308946.jpg',
  marsRover: '/src/assets/images/mission_mars_rover_1796457242785.jpg',
  pluto: '/src/assets/images/mission_new_horizons_pluto_1796463310121.jpg',
  parker: '/src/assets/images/mission_parker_solar_probe_1796463310197.jpg',
  telescope: '/src/assets/images/observatory_deep_telescope_1796457244956.jpg',
  saturn: '/src/assets/images/solar_saturn_rings_1796457245926.jpg',
  lensing: '/src/assets/images/subtopic_gravitational_lensing_1796464245364.jpg',
  lunarSouthPole: '/src/assets/images/subtopic_lunar_base_southpole_1796464253855.jpg',
  saturnV: '/src/assets/images/subtopic_saturn_v_launch_1796464239879.jpg',
  venusMercury: '/src/assets/images/subtopic_venus_mercury_surface_1796464241873.jpg',
  supernovaXray: '/src/assets/images/subtopic_xray_supernova_remnant_1796464243218.jpg',
  spacewalk: '/src/assets/images/topic_astronaut_spacewalk_1796462245801.jpg',
  cometAsteroid: '/src/assets/images/topic_comet_asteroid_1796462243080.jpg',
  exoplanet: '/src/assets/images/topic_exoplanet_horizon_1796462243796.jpg',
  europa: '/src/assets/images/topic_ocean_moon_europa_1796462242731.jpg',
  radioArray: '/src/assets/images/topic_radio_telescope_array_1796462245227.jpg',
  voyager: '/src/assets/images/topic_voyager_interstellar_1796462240642.jpg',
  blackHole: '/src/assets/images/universe_black_hole_1796457243957.jpg',
} as const;

const CREDIT_ORIGINAL = 'SpotCosmos Original Science Art (Royalty-Free · Public Science Data)';

export const QUIZ_CATEGORIES: QuizCategoryMeta[] = [
  {
    id: 'mixed',
    label: 'Mixed Cosmos',
    shortLabel: 'Mixed',
    description:
      'A balanced flight across planets, ISRO & global missions, black holes, and deep space.',
  },
  {
    id: 'solar-system',
    label: 'Solar System',
    shortLabel: 'Solar System',
    description: 'Planets, ocean moons, rings, asteroids, eclipses, and the physics of our Sun.',
  },
  {
    id: 'spaceflight',
    label: 'ISRO & Global Spaceflight',
    shortLabel: 'Spaceflight',
    description:
      'Chandrayaan, Mangalyaan, Aditya-L1, Apollo, Artemis, Voyager, ISS, and space telescopes.',
  },
  {
    id: 'cosmology',
    label: 'Black Holes & Cosmology',
    shortLabel: 'Cosmology',
    description:
      'Event horizons, neutron stars, exoplanets, gravitational waves, and the Big Bang.',
  },
];

export const QUIZ_VISUAL_FACTS: QuizVisualFact[] = [
  {
    id: 'vf-eclipse',
    category: 'Solar System',
    metric: '400× Coincidence',
    title: 'Why Total Solar Eclipses Work',
    fact: 'The Sun is about 400 times wider than the Moon—and also roughly 400 times farther from Earth. That rare cosmic ratio lets the Moon neatly cover the Sun’s blinding disk to reveal the wispy corona.',
    image: IMG.solarEclipse,
    imageAlt: 'Total solar eclipse revealing the pearly white solar corona',
    credit: CREDIT_ORIGINAL,
  },
  {
    id: 'vf-aurora',
    category: 'Earth & Space Weather',
    metric: '100 – 300 km High',
    title: 'What Paints Auroras Green and Violet',
    fact: 'When solar particles follow Earth’s magnetic field lines into the upper atmosphere, excited oxygen atoms glow vivid green around 100 km up, while nitrogen molecules glow violet and crimson.',
    image: IMG.auroraOrbit,
    imageAlt: 'Green and violet aurora borealis glowing above Earth from orbit',
    credit: CREDIT_ORIGINAL,
  },
  {
    id: 'vf-uranus',
    category: 'Outer Planets',
    metric: '98° Axial Tilt',
    title: 'A Giant Planet Rolling on Its Side',
    fact: 'Uranus orbits the Sun tipped almost horizontally on its side, giving each pole 42 continuous years of sunlight followed by 42 years of darkness—and vertical rings that loop top to bottom.',
    image: IMG.uranusRings,
    imageAlt: 'Pale cyan ice giant Uranus surrounded by faint tilted rings',
    credit: CREDIT_ORIGINAL,
  },
  {
    id: 'vf-meteor',
    category: 'Night Sky',
    metric: 'Up to 250,000 km/h',
    title: 'Sand Grains That Light Up the Sky',
    fact: 'Most bright meteors are no bigger than a grain of sand or a pebble. Slamming into Earth’s upper atmosphere at tens of kilometers per second compresses air in front of them until it glows white-hot.',
    image: IMG.meteorSky,
    imageAlt: 'Bright Perseid meteor streaking across a dark starry night sky',
    credit: CREDIT_ORIGINAL,
  },
  {
    id: 'vf-nebula',
    category: 'Stellar Evolution',
    metric: '~5 Billion Years',
    title: 'The Quiet Future of Our Sun',
    fact: 'Stars like our Sun do not explode as supernovae. Instead, after swelling into a red giant, they gently shed a glowing planetary nebula shell and leave behind an Earth-sized white dwarf core.',
    image: IMG.planetaryNebula,
    imageAlt: 'Glowing planetary nebula gas shell expanding around a central white dwarf star',
    credit: CREDIT_ORIGINAL,
  },
  {
    id: 'vf-europa',
    category: 'Ocean Worlds',
    metric: '2× Earth’s Oceans',
    title: 'More Water Under Ice Than on Earth',
    fact: 'Jupiter’s frozen moon Europa is slightly smaller than our Moon, yet scientists estimate its hidden global saltwater ocean holds roughly twice as much liquid water as all of Earth’s oceans combined.',
    image: IMG.europa,
    imageAlt: 'Fractured icy crust of Jupiter’s ocean moon Europa in deep space',
    credit: CREDIT_ORIGINAL,
  },
];

export const CORRECT_QUIPS: readonly string[] = [
  'Orbit achieved! Spot-on answer!',
  'Houston, we have a genius!',
  'Smooth orbital burn — nailed it!',
  'Pure rocket fuel! Keep climbing!',
  'Stellar instincts, Commander!',
  'Zero drag, 100% precision!',
];

export const INCORRECT_QUIPS: readonly string[] = [
  'Oops — drifted slightly off orbit!',
  'Signal lost in the asteroid belt!',
  'Gravity pulled that one away!',
  'Even Voyager needed a course correction!',
  'Tricky cosmic curveball!',
  'Almost had escape velocity on that one!',
];

export const SPACE_QUIZ_QUESTIONS: QuizQuestion[] = [
  // ── SOLAR SYSTEM (18 questions) ───────────────────────────────────────────
  {
    id: 'ss-1',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'Which planet in our Solar System has the highest average surface temperature?',
    options: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
    correctIndex: 1,
    explanation:
      'Venus averages about 465 °C day and night because its thick carbon-dioxide atmosphere creates a runaway greenhouse effect—outheating even closer Mercury.',
    funFact:
      'Surface pressure on Venus is 92 times Earth’s—equal to diving nearly 900 meters beneath Earth’s ocean.',
    image: IMG.venusMercury,
    imageAlt: 'Volcanic rocky surface beneath thick golden clouds on Venus',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-2',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question:
      'Which planet rotates backward (retrograde) so slowly that its day is longer than its year?',
    options: ['Mercury', 'Uranus', 'Venus', 'Neptune'],
    correctIndex: 2,
    explanation:
      'One full sidereal rotation on Venus takes 243 Earth days, while a complete orbit around the Sun takes only 225 Earth days—and the Sun rises in the west.',
    funFact:
      'Venus spins so lazily that you could briskly walk faster than the planet’s equatorial surface rotation (about 6.5 km/h).',
    image: IMG.venusMercury,
    imageAlt: 'Shrouded atmosphere and hot terrain of inner planet Venus',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-3',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question:
      'Olympus Mons, the tallest known volcano in the Solar System, is located on which planet?',
    options: ['Venus', 'Earth', 'Mars', 'Mercury'],
    correctIndex: 2,
    explanation:
      'Rising nearly 21.9 km above the Martian plains—almost three times the height of Mount Everest—Olympus Mons grew huge because Mars lacks moving tectonic plates.',
    funFact:
      'Olympus Mons is roughly 600 km wide at its base—about the size of France—so its slope is gentle enough to walk up.',
    image: IMG.marsRover,
    imageAlt: 'Dusty red Martian plains and layered cliffs under an apricot sky',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-4',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'Which moon of Saturn blasts icy water geysers into space from a subsurface ocean?',
    options: ['Phobos', 'Enceladus', 'Io', 'Triton'],
    correctIndex: 1,
    explanation:
      'NASA’s Cassini spacecraft flew directly through Enceladus’s south-polar plumes, detecting water vapor, salts, silica, and organic molecules feeding Saturn’s E ring.',
    funFact:
      'Fresh ice snow falling back onto Enceladus makes it one of the brightest, most reflective worlds in the entire Solar System.',
    image: IMG.saturn,
    imageAlt: 'Saturn’s bright icy rings illuminated against dark space',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-5',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'What is the primary cause of Earth’s changing seasons throughout the year?',
    options: [
      'Earth moving closer to and farther from the Sun',
      'Earth’s 23.4° axial tilt relative to its orbit',
      'Changes in the Sun’s nuclear fusion rate',
      'The Moon’s gravitational pull on Earth’s atmosphere',
    ],
    correctIndex: 1,
    explanation:
      'Earth actually reaches its closest point to the Sun in early January; our 23.4° tilt controls daylight duration and how steeply sunlight strikes each hemisphere.',
    funFact:
      'Earth’s large Moon helps stabilize our 23.4° tilt; without it, Earth’s axis could wobble wildly over millions of years.',
    image: IMG.earthrise,
    imageAlt: 'Blue sunlit Earth rising above the dark cratered horizon of the Moon',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-6',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question:
      'Which planet in our Solar System rolls almost completely on its side with a 98° axial tilt?',
    options: ['Neptune', 'Saturn', 'Uranus', 'Mars'],
    correctIndex: 2,
    explanation:
      'Uranus’s extreme 98° tilt—likely caused by a colossal early impact—produces 42-year-long polar summers and winters as it orbits the Sun.',
    funFact:
      'Uranus has 13 known faint rings and 28 moons, many named after characters from William Shakespeare and Alexander Pope.',
    image: IMG.uranusRings,
    imageAlt: 'Ice giant Uranus tilted on its side with faint vertical rings',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-7',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'specialist',
    question:
      'Which moon is the only known moon in the Solar System with a dense atmosphere and liquid surface lakes?',
    options: ['Europa', 'Ganymede', 'Titan', 'Callisto'],
    correctIndex: 2,
    explanation:
      'Saturn’s largest moon, Titan, has a hazy nitrogen atmosphere denser than Earth’s and rivers, rain, and seas filled with liquid methane and ethane.',
    funFact:
      'Titan’s air is so thick and its gravity so low (14% of Earth’s) that a human with strapped-on wings could flap and fly like a bird.',
    image: IMG.saturn,
    imageAlt: 'Saturnian system illuminated in golden sunlight',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-8',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'specialist',
    question: 'Approximately how long does sunlight take to travel from the Sun to Earth?',
    options: ['1.3 seconds', '8 minutes 20 seconds', '43 minutes', '4.2 hours'],
    correctIndex: 1,
    explanation:
      'Light travels at nearly 300,000 km/s across the 150-million-kilometer Astronomical Unit, reaching Earth in about 8 minutes and 20 seconds.',
    funFact:
      'Before reaching Earth in 8 minutes, a photon born inside the Sun’s dense core bounces randomly for tens of thousands of years just to reach the solar surface.',
    image: IMG.sun,
    imageAlt: 'Glowing solar surface and erupting plasma loops of our Sun',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-9',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'specialist',
    question: 'Which planet has the lowest mean density—less dense overall than liquid water?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    correctIndex: 1,
    explanation:
      'Saturn’s average density is just 0.687 g/cm³ compared to water’s 1.0 g/cm³ because the gas giant consists mostly of hydrogen and helium.',
    funFact:
      'Saturn’s rapid 10.7-hour spin flattens its poles noticeably, making its equator nearly 12,000 km wider than its pole-to-pole diameter.',
    image: IMG.saturn,
    imageAlt: 'Saturn’s pale banded globe framed by expansive icy rings',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-10',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'specialist',
    question: 'Why is Jupiter’s moon Io the most volcanically active world in the Solar System?',
    options: [
      'Intense tidal flexing driven by Jupiter and neighboring moons',
      'Direct heating from solar flares',
      'High levels of radioactive uranium at its surface',
      'Constant asteroid impacts from the Kuiper Belt',
    ],
    correctIndex: 0,
    explanation:
      'Orbital resonance with Europa and Ganymede keeps Io’s orbit slightly elliptical, causing Jupiter’s immense gravity to knead Io’s interior into molten rock.',
    funFact:
      'Tidal forces raise and lower Io’s solid rocky surface by up to 100 meters every single 1.8-day orbit—five times higher than Earth’s biggest ocean tides.',
    image: IMG.jupiter,
    imageAlt: 'Swirling cloud belts and storms of giant planet Jupiter',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-11',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'Which planet hosts the Great Red Spot, a giant anticyclonic storm larger than Earth?',
    options: ['Neptune', 'Saturn', 'Jupiter', 'Mars'],
    correctIndex: 2,
    explanation:
      'Jupiter’s Great Red Spot has raged for centuries with winds exceeding 430 km/h, fueled by deep internal heat and rapid 10-hour planetary rotation.',
    funFact:
      'Astronomers have observed Jupiter’s Great Red Spot shrinking steadily over the past century, though it still spans roughly 16,000 km across.',
    image: IMG.jupiter,
    imageAlt: 'Jupiter’s turbulent bands and massive red anticyclonic storm',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-12',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'specialist',
    question: 'Roughly how much of the entire Solar System’s mass is contained inside the Sun alone?',
    options: ['About 75%', 'About 88%', 'About 95%', 'About 99.86%'],
    correctIndex: 3,
    explanation:
      'The Sun accounts for 99.86% of the Solar System’s total mass, while Jupiter makes up most of the tiny remaining 0.14%.',
    funFact:
      'Every second, the Sun converts roughly 4 million metric tons of matter directly into pure electromagnetic energy via E = mc².',
    image: IMG.sun,
    imageAlt: 'Active solar photosphere glowing with magnetic prominences',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-13',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question:
      'Why is the Moon able to completely cover the much larger Sun during a total solar eclipse?',
    options: [
      'The Moon expands when heated by the Sun',
      'The Sun is ~400× wider than the Moon and also ~400× farther away',
      'Earth’s atmosphere magnifies the Moon’s shadow',
      'The Moon moves closer to the Sun during an eclipse',
    ],
    correctIndex: 1,
    explanation:
      'Because the Sun’s diameter and distance are both roughly 400 times greater than the Moon’s, both disks appear almost identical (~0.5°) in Earth’s sky.',
    funFact:
      'Because the Moon slowly drifts away from Earth by 3.8 cm every year, total solar eclipses will eventually vanish in roughly 600 million years.',
    image: IMG.solarEclipse,
    imageAlt: 'Total solar eclipse showing the dark lunar disk and bright solar corona',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-14',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'Which direction does a comet’s glowing ion tail always point in space?',
    options: [
      'Directly behind the direction the comet is traveling',
      'Directly away from the Sun',
      'Directly toward the nearest planet',
      'Always pointing straight north in the Solar System',
    ],
    correctIndex: 1,
    explanation:
      'The fast-moving solar wind pushes ionized gas straight away from the Sun regardless of which way the comet is flying—so outbound comets actually travel tail-first.',
    funFact:
      'Comets often sprout two distinct tails: a straight blue ion tail blown by solar wind and a curved pale dust tail pushed gently by sunlight.',
    image: IMG.cometAsteroid,
    imageAlt: 'Icy comet glowing with a bright coma and streaming tail in deep space',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-15',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'What actually causes a bright "shooting star" (meteor) to streak across our night sky?',
    options: [
      'A distant star falling out of its constellation',
      'Tiny dust or rock grains heating and glowing as they slam into Earth’s upper air',
      'Lightning bolts bouncing off the Moon',
      'Solar flares hitting Earth’s oceans',
    ],
    correctIndex: 1,
    explanation:
      'Most meteors are sand-to-pebble-sized comet fragments hitting Earth’s upper atmosphere at 40,000–250,000 km/h, superheating the air around them into a brief luminous trail.',
    funFact:
      'Roughly 40 to 50 metric tons of microscopic cosmic dust and meteoritic material settle gently onto Earth every single day.',
    image: IMG.meteorSky,
    imageAlt: 'Perseid meteor streaking diagonally across the Milky Way starfield',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-16',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'specialist',
    question: 'What giant heart-shaped geological feature did New Horizons photograph on Pluto?',
    options: [
      'Valles Marineris',
      'Sputnik Planitia (a convecting nitrogen-ice glacier basin)',
      'Caloris Basin',
      'Mare Tranquillitatis',
    ],
    correctIndex: 1,
    explanation:
      'Sputnik Planitia is a 1,000-kilometer-wide basin filled with slowly churning solid nitrogen glaciers, framed by jagged mountains made of bedrock-hard water ice.',
    funFact:
      'Pluto is so frigid (−230 °C) that ordinary water ice behaves like solid granite rock on Earth, while frozen nitrogen flows like soft glacier ice.',
    image: IMG.pluto,
    imageAlt: 'Pluto’s pale nitrogen-ice glacier plains and thin blue atmospheric haze',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-17',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'specialist',
    question: 'Which planet has the fastest sustained winds measured anywhere in the Solar System?',
    options: ['Earth', 'Jupiter', 'Saturn', 'Neptune'],
    correctIndex: 3,
    explanation:
      'Despite receiving 900 times less sunlight than Earth, Neptune whips up supersonic winds exceeding 2,100 km/h, powered by strong internal heat and low atmospheric friction.',
    funFact:
      'Neptune takes 165 Earth years to complete just one orbit—it finished its very first full orbit since its 1846 discovery in 2011.',
    image: IMG.uranusRings,
    imageAlt: 'Deep-space ice giant atmosphere swept by high-altitude winds',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'ss-18',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'Which icy moon of Jupiter hides a global saltwater ocean beneath a cracked ice shell?',
    options: ['Phobos', 'Europa', 'Deimos', 'Miranda'],
    correctIndex: 1,
    explanation:
      'Magnetic field measurements from Galileo revealed a conducting salty ocean beneath Europa’s ice crust—making it the top target of NASA’s Europa Clipper probe.',
    funFact:
      'Europa’s surface has very few impact craters because its icy shell constantly shifts and resurfaces, making the crust geologically young.',
    image: IMG.europa,
    imageAlt: 'Europa’s fractured reddish-brown and white icy surface in orbit around Jupiter',
    imageCredit: CREDIT_ORIGINAL,
  },

  // ── ISRO & GLOBAL SPACEFLIGHT (18 questions) ──────────────────────────────
  {
    id: 'sf-1',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question:
      'In August 2023, which ISRO mission became the first to achieve a soft landing near the Moon’s south pole?',
    options: ['Chandrayaan-1', 'Chandrayaan-2', 'Chandrayaan-3', 'Aditya-L1'],
    correctIndex: 2,
    explanation:
      'Chandrayaan-3’s Vikram lander touched down at 69.37° S on August 23, 2023, deploying the Pragyan rover to confirm sulfur and trace elements in lunar polar soil.',
    funFact:
      'Before entering lunar night, Vikram performed a surprise "hop experiment"—firing its engines to lift 40 cm off the Moon and land gently 30–40 cm away.',
    image: IMG.lunarSouthPole,
    imageAlt: 'Sunlit lunar south-polar crater ridge and shadowed terrain',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-2',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question:
      'Where is India’s solar observatory Aditya-L1 stationed to watch the Sun continuously without eclipses?',
    options: [
      'Low Earth Orbit at 400 km',
      'Sun–Earth Lagrange Point L1 (~1.5 million km away)',
      'Lunar polar orbit',
      'Geostationary orbit above Sriharikota',
    ],
    correctIndex: 1,
    explanation:
      'Halo-orbiting the Sun–Earth L1 gravitational balance point 1.5 million km sunward gives Aditya-L1 an uninterrupted 24/7 view of solar flares and coronal mass ejections.',
    funFact:
      'Because L1 sits between the Sun and Earth, solar storms pass Aditya-L1 about 30 to 60 minutes before reaching Earth—giving vital early warning.',
    image: IMG.sun,
    imageAlt: 'Detailed solar corona and magnetic storm loops monitored from L1',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-3',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question:
      'What was the name of ISRO’s historic 2013 Mars Orbiter Mission that succeeded on its very first attempt?',
    options: ['Gaganyaan', 'Mangalyaan', 'Shukrayaan', 'Astrosat'],
    correctIndex: 1,
    explanation:
      'Mangalyaan (MOM) entered Martian orbit in September 2014, making India the first Asian nation to reach Mars orbit and the first agency worldwide to succeed on a maiden try.',
    funFact:
      'Designed to last just 6 months, Mangalyaan operated for nearly 8 years on a remarkably frugal budget of roughly $74 million—less than many Hollywood space films.',
    image: IMG.marsRover,
    imageAlt: 'Martian canyons and red terrain studied by orbiters and rovers',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-4',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question:
      'Which spacecraft became the first human-made object to enter interstellar space beyond the heliopause?',
    options: ['New Horizons', 'Pioneer 10', 'Voyager 1', 'Cassini'],
    correctIndex: 2,
    explanation:
      'Launched in 1977, NASA’s Voyager 1 crossed the heliopause in August 2012 and continues transmitting interstellar plasma measurements from over 24 billion km away.',
    funFact:
      'Radio commands sent from Earth at the speed of light now take over 22 hours one way just to reach Voyager 1—and another 22 hours for its reply.',
    image: IMG.voyager,
    imageAlt: 'Deep-space probe cruising beyond the Solar System into interstellar space',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-5',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question:
      'What is the name of ISRO’s human spaceflight program designed to launch Indian astronauts to low Earth orbit?',
    options: ['Gaganyaan', 'Bharatiya-1', 'Chandrayaan-4', 'NavIC'],
    correctIndex: 0,
    explanation:
      'Gaganyaan will launch a human-rated LVM3 rocket carrying a crew module designed for a multi-day orbital flight at roughly 400 km altitude before ocean splashdown.',
    funFact:
      'Before human crew fly aboard Gaganyaan, ISRO plans uncrewed qualification flights carrying Vyommitra—an indigenous humanoid robot that tests life-support switches and cabin telemetry.',
    image: IMG.spacewalk,
    imageAlt: 'Astronaut operating in orbital sunlight above Earth’s bright blue limb',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-6',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'At roughly what speed does the International Space Station travel around Earth?',
    options: ['7,600 km/h', '15,000 km/h', '27,600 km/h', '110,000 km/h'],
    correctIndex: 2,
    explanation:
      'The ISS orbits at about 7.66 km/s (27,600 km/h), completing 16 full trips—and 16 sunrises and sunsets—around Earth every 24 hours.',
    funFact:
      'From end to end, the International Space Station spans 109 meters—almost the exact length of an American football field including both end zones.',
    image: IMG.iss,
    imageAlt: 'International Space Station solar arrays gliding above Earth’s horizon',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-7',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question:
      'Why does the James Webb Space Telescope (JWST) observe primarily in infrared light rather than visible light?',
    options: [
      'Infrared mirrors are cheaper to polish',
      'Cosmic expansion stretches ancient starlight into infrared wavelengths and infrared pierces dust clouds',
      'Visible light cannot travel through a vacuum',
      'Earth’s magnetic field blocks visible light at L2',
    ],
    correctIndex: 1,
    explanation:
      'Cosmological redshift stretches light from the earliest galaxies into the infrared, and longer infrared waves pass straight through dense cosmic dust nurseries.',
    funFact:
      'Webb’s 6.5-meter beryllium mirror segments are coated in a microscopic layer of pure gold—using only about 48 grams of gold across all 18 mirrors combined.',
    image: IMG.telescope,
    imageAlt: 'Gold-coated segmented space telescope mirror unfolding in deep space',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-8',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question:
      'Which 2008 ISRO mission helped confirm widespread water and hydroxyl molecules on the Moon?',
    options: ['Chandrayaan-1', 'Cartosat-2', 'AstroSat', 'GSAT-7'],
    correctIndex: 0,
    explanation:
      'Chandrayaan-1 carried NASA’s Moon Mineralogy Mapper and India’s Moon Impact Probe, overturning decades of belief that the lunar surface was completely dry.',
    funFact:
      'That single discovery of lunar polar water ice reshaped global space strategy—turning the Moon’s South Pole into the prime target for Artemis and future lunar bases.',
    image: IMG.earthrise,
    imageAlt: 'Cratered lunar horizon viewed from polar orbit with Earth in the distance',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-9',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question:
      'What makes the joint NASA–ISRO NISAR satellite unique among Earth observation missions?',
    options: [
      'It is the first satellite powered by lunar helium-3',
      'It carries dual-frequency (L-band and S-band) synthetic aperture radar to map millimeter-scale surface shifts',
      'It orbits directly inside Earth’s stratosphere',
      'It only photographs the Moon’s far side',
    ],
    correctIndex: 1,
    explanation:
      'Combining NASA’s L-band radar and ISRO’s S-band radar allows NISAR to track earthquakes, glaciers, forests, and ground subsidence through clouds day and night.',
    funFact:
      'NISAR’s gold-mesh radar reflector unfolds in space to a full 12-meter diameter—roughly the length of a city bus.',
    image: IMG.dawnSatellite,
    imageAlt: 'Earth-observing radar satellite orbiting above illuminated clouds at dawn',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-10',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question:
      'Which spacecraft holds the record as the fastest human-made object ever built, skimming through the Sun’s corona?',
    options: ['Voyager 2', 'Juno', 'Parker Solar Probe', 'New Horizons'],
    correctIndex: 2,
    explanation:
      'Assisted by repeated Venus gravity assists, NASA’s Parker Solar Probe reaches perihelion speeds near 692,000 km/h—fast enough to fly from New York to Tokyo in under a minute.',
    funFact:
      'Its 11.4 cm carbon-foam heat shield endures 1,370 °C on the Sun-facing side while keeping scientific instruments just behind it at comfortable room temperature.',
    image: IMG.parker,
    imageAlt: 'Heat-shielded Parker Solar Probe flying near fiery coronal plasma loops',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-11',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'Which NASA program is designed to return astronauts to the Moon’s south polar region?',
    options: ['Mercury', 'Gemini', 'Artemis', 'Skylab'],
    correctIndex: 2,
    explanation:
      'Named after Apollo’s twin sister in mythology, Artemis aims to build sustained lunar exploration using the SLS rocket, Orion spacecraft, and Lunar Gateway.',
    funFact:
      'Apollo landed near the Moon’s sunlit equator for 1 to 3 days, whereas Artemis targets sunlit south-polar ridges right beside permanently shadowed ice craters.',
    image: IMG.saturnV,
    imageAlt: 'Super-heavy lunar rocket lifting off on a bright column of exhaust',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-12',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question: 'Why do astronauts float effortlessly aboard the International Space Station?',
    options: [
      'Earth’s gravity vanishes completely above 100 km',
      'The station and crew are in continuous free fall around Earth',
      'The station spins to cancel out gravitational pull',
      'Solar wind pushes upward against the hull',
    ],
    correctIndex: 1,
    explanation:
      'At 408 km altitude, Earth’s gravity is still about 89% as strong as on the ground; astronauts feel weightless because they and the ISS fall together along Earth’s curve.',
    funFact:
      'Because gravity does not pull fluid down in orbit, astronauts actually grow 3 to 5 cm taller while living on the ISS—then return to normal height back on Earth.',
    image: IMG.auroraOrbit,
    imageAlt: 'View from orbital window looking over Earth’s glowing horizon and auroras',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-13',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question:
      'What was the name of the tiny NASA helicopter that completed 72 powered flights on Mars?',
    options: ['Curiosity', 'Ingenuity', 'Spirit', 'Opportunity'],
    correctIndex: 1,
    explanation:
      'Originally built for just 5 experimental flights, Ingenuity flew 72 times over nearly three years—proving aerial flight is possible in Mars’s ultra-thin atmosphere (1% of Earth’s density).',
    funFact:
      'Ingenuity carried a postage-stamp-sized swatch of fabric from the 1903 Wright Flyer taped beneath its solar panel.',
    image: IMG.marsRover,
    imageAlt: 'Robotic explorer working across ancient lakebed terrain on Mars',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-14',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'Which historic 1969 mission landed the first two humans on the Moon?',
    options: ['Apollo 8', 'Apollo 11', 'Apollo 13', 'Apollo 17'],
    correctIndex: 1,
    explanation:
      'On July 20, 1969, Neil Armstrong and Buzz Aldrin touched down at Tranquility Base while Michael Collins orbited overhead, returning 21.5 kg of Moon rocks.',
    funFact:
      'The Apollo Guidance Computer that navigated to the Moon had roughly 72 kilobytes of read-only memory—less than a single small smartphone icon today.',
    image: IMG.apolloLanding,
    imageAlt: 'Lunar lander resting on dusty Moon craters beneath Earth in a black sky',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-15',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question:
      'Which 2024 mission became the first in history to bring back rock and soil samples from the far side of the Moon?',
    options: ['SLIM', 'Chang’e 6', 'Luna 25', 'Chandrayaan-3'],
    correctIndex: 1,
    explanation:
      'Using the Queqiao-2 relay satellite to talk around the Moon, China’s Chang’e 6 drilled and returned 1.935 kg of soil from the ancient South Pole–Aitken Basin.',
    funFact:
      'Because the Moon’s far side never faces Earth directly, any lander there needs a dedicated relay orbiter overhead just to send signals home.',
    image: IMG.lunarSouthPole,
    imageAlt: 'Rugged highland crater basin on the Moon under low-angle sunlight',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-16',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question:
      'What landmark achievement did NASA’s DART spacecraft accomplish at asteroid Dimorphos in 2022?',
    options: [
      'Mined pure platinum from its core',
      'Intentionally impacted the asteroid and measurably shortened its orbit',
      'Landed a crewed rover on its surface',
      'Towed the asteroid into Earth orbit',
    ],
    correctIndex: 1,
    explanation:
      'Crashing head-on at 22,000 km/h, DART blasted off over 1,000 tons of rocky debris and shortened Dimorphos’s orbit by 33 minutes—proving kinetic planetary defense works.',
    funFact:
      'DART’s impact threw out a comet-like dust tail stretching more than 10,000 km behind the tiny 160-meter asteroid.',
    image: IMG.cometAsteroid,
    imageAlt: 'Rocky asteroid drifting through deep space lit by distant sunlight',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-17',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'Why are most major orbital launch pads located relatively close to Earth’s equator?',
    options: [
      'Air is thicker near the equator',
      'Earth’s eastward spin is fastest at the equator, giving rockets a free speed boost',
      'Gravity is zero at the equator',
      'Satellites can only fly over tropical oceans',
    ],
    correctIndex: 1,
    explanation:
      'At the equator, Earth rotates eastward at roughly 1,670 km/h; launching east lets rockets borrow that speed, saving fuel and boosting payload capacity.',
    funFact:
      'That is why India launches from Sriharikota (13.7° N), Europe from Kourou in French Guiana (5.2° N), and NASA from Cape Canaveral (28.5° N).',
    image: IMG.rocketLaunch,
    imageAlt: 'Orbital rocket ascending over a coastal launch pad into a starry night sky',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'sf-18',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question: 'What is the name of India’s planned modular space station set to begin assembly with BAS-1?',
    options: [
      'Tiangong Station',
      'Bharatiya Antariksh Station',
      'Lunar Gateway',
      'Shukrayaan Outpost',
    ],
    correctIndex: 1,
    explanation:
      'ISRO plans to launch the first base module (BAS-1) around 2028 and assemble a five-module, 52-tonne national orbital station by 2035 at 400–450 km altitude.',
    funFact:
      'The station will orbit at a 51.6° inclination—matching the ISS—so international partner spacecraft can dock with it in the future.',
    image: IMG.iss,
    imageAlt: 'Modular space station silhouetted against Earth’s illuminated atmosphere',
    imageCredit: CREDIT_ORIGINAL,
  },

  // ── BLACK HOLES & COSMOLOGY (18 questions) ────────────────────────────────
  {
    id: 'cm-1',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question:
      'What is the boundary around a black hole beyond which not even light can escape?',
    options: ['Photosphere', 'Event horizon', 'Heliopause', 'Roche limit'],
    correctIndex: 1,
    explanation:
      'At the event horizon, the escape velocity equals the speed of light; anything crossing inward can never send light or information back out.',
    funFact:
      'Despite its name, a black hole’s accretion disk of superheated infalling gas can shine brighter than an entire galaxy of billions of stars.',
    image: IMG.blackHole,
    imageAlt: 'Supermassive black hole shadow framed by a warped glowing accretion disk',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-2',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question:
      'Approximately how old is the universe according to Cosmic Microwave Background measurements?',
    options: [
      '4.6 billion years',
      '9.2 billion years',
      '13.8 billion years',
      '27.4 billion years',
    ],
    correctIndex: 2,
    explanation:
      'Precision maps from the Planck and WMAP space observatories place the age of the universe at 13.8 billion years—roughly three times Earth’s 4.5-billion-year age.',
    funFact:
      'If the entire 13.8-billion-year history of the universe were compressed into one calendar year, modern humans would appear in the final 10 minutes of December 31.',
    image: IMG.deepNebula,
    imageAlt: 'Deep cosmic starfield and glowing interstellar gas clouds',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-3',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'What is the name of the supermassive black hole at the center of our Milky Way galaxy?',
    options: ['Cygnus X-1', 'Sagittarius A*', 'M87*', 'TON 618'],
    correctIndex: 1,
    explanation:
      'Sagittarius A* packs roughly 4 million times the mass of our Sun into a compact core 26,000 light-years away, directly imaged by the Event Horizon Telescope in 2022.',
    funFact:
      'Stars orbiting right next to Sagittarius A* whip around it at up to 2.5% the speed of light—nearly 27 million km/h.',
    image: IMG.radioArray,
    imageAlt: 'Global radio telescope dishes scanning the galactic center under a starry sky',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-4',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'What is a light-year actually a measurement of?',
    options: ['Time', 'Distance', 'Brightness', 'Orbital speed'],
    correctIndex: 1,
    explanation:
      'A light-year measures distance: how far light travels in one Earth year—roughly 9.46 trillion kilometers (5.88 trillion miles).',
    funFact:
      'Even our nearest neighboring star system, Alpha Centauri, lies 4.24 light-years away—so when you look at it tonight, you see light that left over 4 years ago.',
    image: IMG.starfield,
    imageAlt: 'Dense field of colorful distant Milky Way stars across deep space',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-5',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question:
      'What happens to Earth’s orbit if the Sun were suddenly replaced by a black hole of the exact same mass?',
    options: [
      'Earth would be sucked in immediately',
      'Earth would keep orbiting on the exact same path (in darkness)',
      'Earth would shoot straight out of the Solar System',
      'Earth would spiral outward toward Jupiter',
    ],
    correctIndex: 1,
    explanation:
      'Gravity depends on mass and distance, not object size; a 1-solar-mass black hole exerts the exact same gravitational pull at 1 AU as our Sun does today.',
    funFact:
      'To turn Earth itself into a black hole, you would have to crush our entire planet’s mass down to the size of a single marble (about 1.8 cm wide).',
    image: IMG.blackHole,
    imageAlt: 'Gravitational light bending around a black hole event horizon',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-6',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question:
      'Which type of collapsed star squeezes more than the Sun’s mass into a sphere roughly 20 km wide?',
    options: ['Red dwarf', 'White dwarf', 'Neutron star', 'Brown dwarf'],
    correctIndex: 2,
    explanation:
      'Born in core-collapse supernovae, neutron stars are so extraordinarily dense that a single teaspoon of neutron-star matter would weigh around a billion metric tons.',
    funFact:
      'The fastest known spinning neutron star (PSR J1748-2446ad) whirls around 716 times every single second—faster than a kitchen blender.',
    image: IMG.pulsar,
    imageAlt: 'Magnetized neutron star sweeping glowing radiation beams across space',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-7',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question: 'What is the Cosmic Microwave Background (CMB) that fills the entire sky?',
    options: [
      'Radio noise leaked from distant galaxies',
      'Faint thermal afterglow released about 380,000 years after the Big Bang',
      'Heat reflected off the Oort Cloud',
      'Radiation emitted by dark matter collisions',
    ],
    correctIndex: 1,
    explanation:
      'When the early universe cooled enough for neutral atoms to form, light finally traveled freely—stretched by cosmic expansion into today’s 2.7 K microwave glow.',
    funFact:
      'About 1% of the faint static "snow" seen on old analog rabbit-ear television antennas was literally ancient microwave photons left over from the Big Bang.',
    image: IMG.lensing,
    imageAlt: 'Gravitational lensing arcs and deep cosmic web of ancient galaxies',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-8',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question:
      'Which mysterious component makes up roughly 68% of the universe’s total energy budget and accelerates cosmic expansion?',
    options: ['Ordinary baryonic matter', 'Neutrinos', 'Dark energy', 'Interstellar plasma'],
    correctIndex: 2,
    explanation:
      'Observations of distant Type Ia supernovae and galaxy clustering reveal that dark energy (~68%) and dark matter (~27%) dominate the cosmos, leaving only ~5% ordinary matter.',
    funFact:
      'Every star, planet, nebula, and living creature ever seen represents less than 5% of what actually fills our universe.',
    image: IMG.lensing,
    imageAlt: 'Distant galaxy cluster bending background starlight through dark matter gravity',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-9',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question:
      'How did the LIGO and Virgo observatories confirm the existence of colliding black holes in 2015?',
    options: [
      'By capturing optical photographs of the collision flash',
      'By measuring sub-proton ripples in spacetime called gravitational waves',
      'By detecting neutrinos from the Milky Way core',
      'By bouncing radar signals off the event horizon',
    ],
    correctIndex: 1,
    explanation:
      'LIGO’s 4-kilometer laser interferometers measured spacetime stretching by less than a thousandth of a proton’s width as two black holes merged 1.3 billion light-years away.',
    funFact:
      'For a fraction of a second during that merger, the colliding black holes radiated more energy in gravitational waves than all the stars in the observable universe combined.',
    image: IMG.quasar,
    imageAlt: 'High-energy relativistic astrophysical jet and spacetime distortion',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-10',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question: 'Which method has discovered the majority of confirmed exoplanets around other stars?',
    options: [
      'Direct optical imaging',
      'The transit method (measuring tiny periodic dips in starlight)',
      'Interstellar radar echoes',
      'Gravitational wave timing',
    ],
    correctIndex: 1,
    explanation:
      'Space telescopes like Kepler and TESS watch hundreds of thousands of stars for rhythmic, tiny brightness dips caused when an orbiting planet crosses in front of its star.',
    funFact:
      'Astronomers have now confirmed over 5,700 exoplanets—and statistics suggest our Milky Way alone holds more planets than stars.',
    image: IMG.exoplanet,
    imageAlt: 'Rocky exoplanet illuminated along its atmospheric horizon by a distant star',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-11',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question:
      'Which large spiral galaxy is our Milky Way’s nearest major neighbor, about 2.5 million light-years away?',
    options: ['Whirlpool Galaxy', 'Sombrero Galaxy', 'Andromeda Galaxy (M31)', 'Centaurus A'],
    correctIndex: 2,
    explanation:
      'Andromeda (M31) is the farthest object easily visible to the unaided human eye under dark skies and is slowly approaching the Milky Way for a merger in ~4.5 billion years.',
    funFact:
      'Even when Andromeda and the Milky Way merge, stars are so far apart that virtually zero individual stars will physically collide.',
    image: IMG.spiralGalaxy,
    imageAlt: 'Grand spiral galaxy glowing with luminous arms and a bright central bulge',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-12',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question: 'What is a pulsar?',
    options: [
      'A star that literally switches its fusion on and off every second',
      'A rapidly spinning magnetized neutron star sweeping radiation beams across space like a lighthouse',
      'A planet orbiting inside a black hole’s accretion disk',
      'A newly formed comet near the Kuiper Belt',
    ],
    correctIndex: 1,
    explanation:
      'As a magnetized neutron star rotates up to hundreds of times per second, twin radio or X-ray beams sweep past Earth with clockwork precision rivaling atomic clocks.',
    funFact:
      'When Jocelyn Bell Burnell discovered the first pulsar in 1967, its regular radio ticks were so precise they were briefly nicknamed "LGM-1" for "Little Green Men."',
    image: IMG.pulsar,
    imageAlt: 'Spinning pulsar emitting twin narrow beams of radiation into space',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-13',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'What will our Sun ultimately become at the very end of its stellar life cycle?',
    options: [
      'A black hole',
      'A white dwarf surrounded briefly by a glowing planetary nebula',
      'A neutron star',
      'A gas giant planet',
    ],
    correctIndex: 1,
    explanation:
      'Our Sun is too lightweight to explode as a supernova. In about 5 billion years it will puff into a red giant, shed a luminous planetary nebula, and cool as an Earth-sized white dwarf.',
    funFact:
      'Despite packing about half the Sun’s mass into an Earth-sized sphere, a white dwarf slowly cools for trillions of years—longer than the current age of the universe.',
    image: IMG.planetaryNebula,
    imageAlt: 'Glowing teal and amber planetary nebula shell surrounding a white dwarf star',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-14',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'Inside what kind of cosmic structure are brand-new stars and solar systems born?',
    options: [
      'Cold giant molecular clouds (nebulae)',
      'Empty intergalactic voids',
      'The cores of white dwarfs',
      'Planetary rings',
    ],
    correctIndex: 0,
    explanation:
      'Inside dense, freezing clouds of hydrogen gas and cosmic dust—like the Orion and Carina nebulae—gravity collapses dense knots until nuclear fusion ignites new stars.',
    funFact:
      'Every gold, iron, and oxygen atom in your body was forged inside ancient stars and scattered into such nebulae by stellar winds and supernovae.',
    image: IMG.pillars,
    imageAlt: 'Towering star-forming pillars of interstellar dust and glowing hydrogen gas',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-15',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question: 'Which cosmic event forges most of the universe’s heaviest elements like gold and platinum?',
    options: [
      'Ordinary solar flares on Sun-like stars',
      'Collisions of two ultra-dense neutron stars (kilonovae)',
      'Volcanic eruptions on rocky planets',
      'Slow cooling of white dwarf stars',
    ],
    correctIndex: 1,
    explanation:
      'When two neutron stars spiral together and smash into each other, extreme neutron-rich ejecta fuse rapidly into heavy elements like gold, platinum, and uranium.',
    funFact:
      'A single neutron-star merger observed in 2017 (GW170817) is estimated to have forged several Earth masses worth of pure gold in seconds.',
    image: IMG.supernovaXray,
    imageAlt: 'Expanding high-energy supernova remnant glowing in X-ray light',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-16',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'What color are the hottest massive stars in the universe?',
    options: ['Deep red', 'Warm yellow', 'Bright blue-white', 'Emerald green'],
    correctIndex: 2,
    explanation:
      'Just like a welder’s torch burns hotter in blue than in red, blue-white O-type stars blaze at 30,000–50,000 K—more than five times hotter than our Sun, while red dwarfs are the coolest.',
    funFact:
      'The hottest blue supergiant stars burn through their fuel so furiously that they live only a few million years, whereas tiny red dwarfs can shine for trillions of years.',
    image: IMG.whiteDwarf,
    imageAlt: 'Brilliant blue-white hot star illuminating surrounding space dust',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-17',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question: 'What is a quasar—among the brightest steady beacons ever detected in the distant universe?',
    options: [
      'A nearby comet passing Jupiter',
      'An active supermassive black hole furiously devouring gas at a young galaxy’s core',
      'A cluster of reflecting ice planets',
      'A giant radio antenna orbiting Saturn',
    ],
    correctIndex: 1,
    explanation:
      'As vast amounts of gas spiral into a supermassive black hole at the heart of a distant galaxy, friction heats the disk to outshine hundreds of billions of stars combined.',
    funFact:
      'Some quasars are so luminous that astronomers can easily spot them from more than 12 billion light-years away.',
    image: IMG.quasar,
    imageAlt: 'Luminous quasar core launching a powerful twin jet across deep space',
    imageCredit: CREDIT_ORIGINAL,
  },
  {
    id: 'cm-18',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'Roughly how many stars make up our home galaxy, the Milky Way?',
    options: [
      'About 1 million stars',
      'About 100 to 400 billion stars',
      'About 50 million stars',
      'Exactly 1 billion stars',
    ],
    correctIndex: 1,
    explanation:
      'Our barred spiral Milky Way spans over 100,000 light-years across and holds an estimated 100 to 400 billion stars—and the observable universe contains hundreds of billions of galaxies.',
    funFact:
      'Our entire Solar System takes about 230 million years to complete one single trip around the Milky Way—the last time we were at this spot, early dinosaurs had just appeared.',
    image: IMG.primaryGalaxy,
    imageAlt: 'Bright spiral galaxy arms filled with billions of stars and dark dust lanes',
    imageCredit: CREDIT_ORIGINAL,
  },
];

export interface RankEvaluation {
  stars: number; // 0–10
  rankTitle: string;
  headline: string;
  message: string;
  accentClass: string;
}

export function evaluateQuizPerformance(score: number, total: number): RankEvaluation {
  const safeTotal = Math.max(1, total);
  const stars = Math.max(0, Math.min(10, Math.round((score / safeTotal) * 10)));

  if (stars >= 9) {
    return {
      stars,
      rankTitle: 'Commander / Astrophysicist',
      headline: 'Stellar mastery & razor-sharp cosmic intuition!',
      message:
        'Outstanding flight! You navigated planetary physics, deep-space cosmology, and spaceflight history like a seasoned mission commander. Your command of the cosmos is genuinely inspiring.',
      accentClass: 'text-emerald-300',
    };
  }

  if (stars >= 7) {
    return {
      stars,
      rankTitle: 'Mission Specialist',
      headline: 'Strong space knowledge and sharp orbital instincts!',
      message:
        'Great job! You already hold an impressive grasp of how the universe works—from rocket orbits to distant stars. One more mission briefing and you will be commanding the bridge.',
      accentClass: 'text-sky-300',
    };
  }

  if (stars >= 4) {
    return {
      stars,
      rankTitle: 'Orbital Cadet',
      headline: 'Solid launch—and look how much cosmic science you picked up!',
      message:
        'Your curiosity is already lifting you into orbit! Every explanation you read today sharpened your space instincts—take another spin through the questions and watch your star rating climb.',
      accentClass: 'text-amber-300',
    };
  }

  return {
    stars,
    rankTitle: 'Starlight Explorer',
    headline: 'Every great astronomer starts simply by looking up!',
    message:
      'Thank you for launching into the quiz—curiosity is the true fuel of discovery. Explore the SpotCosmos Atlas, 3D Solar System, and Space Myth Buster, then come back for a rematch whenever you are ready!',
    accentClass: 'text-pink-300',
  };
}

export function pickQuizQuestions(
  category: QuizCategoryId,
  difficulty: QuizDifficulty,
  count: 5 | 10
): QuizQuestion[] {
  const byCategory =
    category === 'mixed'
      ? SPACE_QUIZ_QUESTIONS
      : SPACE_QUIZ_QUESTIONS.filter((q) => q.category === category);

  const primaryPool =
    difficulty === 'all'
      ? byCategory
      : byCategory.filter((q) => q.difficulty === difficulty);

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const selected = shuffle(primaryPool).slice(0, count);

  if (selected.length < count) {
    const usedIds = new Set(selected.map((q) => q.id));
    const remainder = shuffle(byCategory.filter((q) => !usedIds.has(q.id)));
    selected.push(...remainder.slice(0, count - selected.length));
  }

  return selected;
}
