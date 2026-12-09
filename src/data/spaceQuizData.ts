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
}

export interface QuizCategoryMeta {
  id: QuizCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export const QUIZ_CATEGORIES: QuizCategoryMeta[] = [
  {
    id: 'mixed',
    label: 'Mixed Cosmos',
    shortLabel: 'Mixed',
    description: 'A balanced flight across planets, ISRO & global missions, black holes, and deep space.',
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
    description: 'Chandrayaan, Mangalyaan, Aditya-L1, Apollo, Artemis, Voyager, ISS, and space telescopes.',
  },
  {
    id: 'cosmology',
    label: 'Black Holes & Cosmology',
    shortLabel: 'Cosmology',
    description: 'Event horizons, neutron stars, exoplanets, gravitational waves, and the Big Bang.',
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
  // ── SOLAR SYSTEM (12 questions) ───────────────────────────────────────────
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
  },
  {
    id: 'ss-2',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'Which planet rotates backward (retrograde) so slowly that its day is longer than its year?',
    options: ['Mercury', 'Uranus', 'Venus', 'Neptune'],
    correctIndex: 2,
    explanation:
      'One full sidereal rotation on Venus takes 243 Earth days, while a complete orbit around the Sun takes only 225 Earth days—and the Sun rises in the west.',
  },
  {
    id: 'ss-3',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'Olympus Mons, the tallest known volcano in the Solar System, is located on which planet?',
    options: ['Venus', 'Earth', 'Mars', 'Mercury'],
    correctIndex: 2,
    explanation:
      'Rising nearly 21.9 km above the Martian plains—almost three times the height of Mount Everest—Olympus Mons grew huge because Mars lacks moving tectonic plates.',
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
  },
  {
    id: 'ss-6',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'cadet',
    question: 'Which planet in our Solar System rolls almost completely on its side with a 98° axial tilt?',
    options: ['Neptune', 'Saturn', 'Uranus', 'Mars'],
    correctIndex: 2,
    explanation:
      'Uranus’s extreme 98° tilt—likely caused by a colossal early impact—produces 42-year-long polar summers and winters as it orbits the Sun.',
  },
  {
    id: 'ss-7',
    category: 'solar-system',
    categoryLabel: 'Solar System',
    difficulty: 'specialist',
    question: 'Which moon is the only known moon in the Solar System with a dense atmosphere and liquid surface lakes?',
    options: ['Europa', 'Ganymede', 'Titan', 'Callisto'],
    correctIndex: 2,
    explanation:
      'Saturn’s largest moon, Titan, has a hazy nitrogen atmosphere denser than Earth’s and rivers, rain, and seas filled with liquid methane and ethane.',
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
  },

  // ── ISRO & GLOBAL SPACEFLIGHT (12 questions) ──────────────────────────────
  {
    id: 'sf-1',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'In August 2023, which ISRO mission became the first to achieve a soft landing near the Moon’s south pole?',
    options: ['Chandrayaan-1', 'Chandrayaan-2', 'Chandrayaan-3', 'Aditya-L1'],
    correctIndex: 2,
    explanation:
      'Chandrayaan-3’s Vikram lander touched down at 69.37° S on August 23, 2023, deploying the Pragyan rover to confirm sulfur and trace elements in lunar polar soil.',
  },
  {
    id: 'sf-2',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'Where is India’s solar observatory Aditya-L1 stationed to watch the Sun continuously without eclipses?',
    options: [
      'Low Earth Orbit at 400 km',
      'Sun–Earth Lagrange Point L1 (~1.5 million km away)',
      'Lunar polar orbit',
      'Geostationary orbit above Sriharikota',
    ],
    correctIndex: 1,
    explanation:
      'Halo-orbiting the Sun–Earth L1 gravitational balance point 1.5 million km sunward gives Aditya-L1 an uninterrupted 24/7 view of solar flares and coronal mass ejections.',
  },
  {
    id: 'sf-3',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'What was the name of ISRO’s historic 2013 Mars Orbiter Mission that succeeded on its very first attempt?',
    options: ['Gaganyaan', 'Mangalyaan', 'Shukrayaan', 'Astrosat'],
    correctIndex: 1,
    explanation:
      'Mangalyaan (MOM) entered Martian orbit in September 2014, making India the first Asian nation to reach Mars orbit and the first agency worldwide to succeed on a maiden try.',
  },
  {
    id: 'sf-4',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'Which spacecraft became the first human-made object to enter interstellar space beyond the heliopause?',
    options: ['New Horizons', 'Pioneer 10', 'Voyager 1', 'Cassini'],
    correctIndex: 2,
    explanation:
      'Launched in 1977, NASA’s Voyager 1 crossed the heliopause in August 2012 and continues transmitting interstellar plasma measurements from over 24 billion km away.',
  },
  {
    id: 'sf-5',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'cadet',
    question: 'What is the name of ISRO’s human spaceflight program designed to launch Indian astronauts to low Earth orbit?',
    options: ['Gaganyaan', 'Bharatiya-1', 'Chandrayaan-4', 'NavIC'],
    correctIndex: 0,
    explanation:
      'Gaganyaan will launch a human-rated LVM3 rocket carrying a crew module designed for a multi-day orbital flight at roughly 400 km altitude before ocean splashdown.',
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
  },
  {
    id: 'sf-7',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question: 'Why does the James Webb Space Telescope (JWST) observe primarily in infrared light rather than visible light?',
    options: [
      'Infrared mirrors are cheaper to polish',
      'Cosmic expansion stretches ancient starlight into infrared wavelengths and infrared pierces dust clouds',
      'Visible light cannot travel through a vacuum',
      'Earth’s magnetic field blocks visible light at L2',
    ],
    correctIndex: 1,
    explanation:
      'Cosmological redshift stretches light from the earliest galaxies into the infrared, and longer infrared waves pass straight through dense cosmic dust nurseries.',
  },
  {
    id: 'sf-8',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question: 'Which 2009 ISRO mission helped confirm widespread water and hydroxyl molecules on the Moon?',
    options: ['Chandrayaan-1', 'Cartosat-2', 'AstroSat', 'GSAT-7'],
    correctIndex: 0,
    explanation:
      'Chandrayaan-1 carried NASA’s Moon Mineralogy Mapper and India’s Moon Impact Probe, overturning decades of belief that the lunar surface was completely dry.',
  },
  {
    id: 'sf-9',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question: 'What makes the joint NASA–ISRO NISAR satellite unique among Earth observation missions?',
    options: [
      'It is the first satellite powered by lunar helium-3',
      'It carries dual-frequency (L-band and S-band) synthetic aperture radar to map millimeter-scale surface shifts',
      'It orbits directly inside Earth’s stratosphere',
      'It only photographs the Moon’s far side',
    ],
    correctIndex: 1,
    explanation:
      'Combining NASA’s L-band radar and ISRO’s S-band radar allows NISAR to track earthquakes, glaciers, forests, and ground subsidence through clouds day and night.',
  },
  {
    id: 'sf-10',
    category: 'spaceflight',
    categoryLabel: 'ISRO & Global Spaceflight',
    difficulty: 'specialist',
    question: 'Which spacecraft holds the record as the fastest human-made object ever built, skimming through the Sun’s corona?',
    options: ['Voyager 2', 'Juno', 'Parker Solar Probe', 'New Horizons'],
    correctIndex: 2,
    explanation:
      'Assisted by repeated Venus gravity assists, NASA’s Parker Solar Probe reaches perihelion speeds near 692,000 km/h—fast enough to fly from New York to Tokyo in under a minute.',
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
  },

  // ── BLACK HOLES & COSMOLOGY (12 questions) ────────────────────────────────
  {
    id: 'cm-1',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'What is the boundary around a black hole beyond which not even light can escape?',
    options: ['Photosphere', 'Event horizon', 'Heliopause', 'Roche limit'],
    correctIndex: 1,
    explanation:
      'At the event horizon, the escape velocity equals the speed of light; anything crossing inward can never send light or information back out.',
  },
  {
    id: 'cm-2',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'Approximately how old is the universe according to Cosmic Microwave Background measurements?',
    options: ['4.6 billion years', '9.2 billion years', '13.8 billion years', '27.4 billion years'],
    correctIndex: 2,
    explanation:
      'Precision maps from the Planck and WMAP space observatories place the age of the universe at 13.8 billion years—roughly three times Earth’s 4.5-billion-year age.',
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
  },
  {
    id: 'cm-5',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'What happens to Earth’s orbit if the Sun were suddenly replaced by a black hole of the exact same mass?',
    options: [
      'Earth would be sucked in immediately',
      'Earth would keep orbiting on the exact same path (in darkness)',
      'Earth would shoot straight out of the Solar System',
      'Earth would spiral outward toward Jupiter',
    ],
    correctIndex: 1,
    explanation:
      'Gravity depends on mass and distance, not object size; a 1-solar-mass black hole exerts the exact same gravitational pull at 1 AU as our Sun does today.',
  },
  {
    id: 'cm-6',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'Which type of collapsed star squeezes more than the Sun’s mass into a sphere roughly 20 km wide?',
    options: ['Red dwarf', 'White dwarf', 'Neutron star', 'Brown dwarf'],
    correctIndex: 2,
    explanation:
      'Born in core-collapse supernovae, neutron stars are so extraordinarily dense that a single teaspoon of neutron-star matter would weigh around a billion metric tons.',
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
  },
  {
    id: 'cm-8',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question: 'Which mysterious component makes up roughly 68% of the universe’s total energy budget and accelerates cosmic expansion?',
    options: ['Ordinary baryonic matter', 'Neutrinos', 'Dark energy', 'Interstellar plasma'],
    correctIndex: 2,
    explanation:
      'Observations of distant Type Ia supernovae and galaxy clustering reveal that dark energy (~68%) and dark matter (~27%) dominate the cosmos, leaving only ~5% ordinary matter.',
  },
  {
    id: 'cm-9',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'specialist',
    question: 'How did the LIGO and Virgo observatories confirm the existence of colliding black holes in 2015?',
    options: [
      'By capturing optical photographs of the collision flash',
      'By measuring sub-proton ripples in spacetime called gravitational waves',
      'By detecting neutrinos from the Milky Way core',
      'By bouncing radar signals off the event horizon',
    ],
    correctIndex: 1,
    explanation:
      'LIGO’s 4-kilometer laser interferometers measured spacetime stretching by less than a thousandth of a proton’s width as two black holes merged 1.3 billion light-years away.',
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
  },
  {
    id: 'cm-11',
    category: 'cosmology',
    categoryLabel: 'Black Holes & Cosmology',
    difficulty: 'cadet',
    question: 'Which large spiral galaxy is our Milky Way’s nearest major neighbor, about 2.5 million light-years away?',
    options: ['Whirlpool Galaxy', 'Sombrero Galaxy', 'Andromeda Galaxy (M31)', 'Centaurus A'],
    correctIndex: 2,
    explanation:
      'Andromeda (M31) is the farthest object easily visible to the unaided human eye under dark skies and is slowly approaching the Milky Way for a merger in ~4.5 billion years.',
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

  // If a filtered difficulty pool in a single category has fewer than 10 items,
  // smoothly top up from the remaining questions in the same category so count is always met.
  if (selected.length < count) {
    const usedIds = new Set(selected.map((q) => q.id));
    const remainder = shuffle(byCategory.filter((q) => !usedIds.has(q.id)));
    selected.push(...remainder.slice(0, count - selected.length));
  }

  return selected;
}
