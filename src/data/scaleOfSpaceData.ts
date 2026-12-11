export type ScaleRealmId = 'micro' | 'human' | 'planetary' | 'stellar' | 'deep-space';

export type ScaleSourceCategory = 'space' | 'animals' | 'landmarks';

export type ScaleVisualKind =
  | 'proton'
  | 'gold-nucleus'
  | 'hydrogen-atom'
  | 'dna-strand'
  | 'coronavirus'
  | 'red-blood-cell'
  | 'human-hair'
  | 'tardigrade'
  | 'honeybee'
  | 'hummingbird'
  | 'monarch-butterfly'
  | 'emperor-penguin'
  | 'human'
  | 'elephant'
  | 'giraffe'
  | 't-rex'
  | 'blue-whale'
  | 'boeing-747'
  | 'statue-of-liberty'
  | 'iss'
  | 'eiffel-tower'
  | 'burj-khalifa'
  | 'golden-gate-bridge'
  | 'mount-everest'
  | 'neutron-star'
  | 'phobos'
  | 'olympus-mons'
  | 'ceres'
  | 'pluto'
  | 'moon'
  | 'mars'
  | 'earth'
  | 'neptune'
  | 'saturn'
  | 'jupiter'
  | 'sun'
  | 'sirius-a'
  | 'sagittarius-a'
  | 'earth-orbit'
  | 'betelgeuse'
  | 'uy-scuti'
  | 'solar-system-neptune'
  | 'ton-618'
  | 'oort-cloud'
  | 'pillars-of-creation'
  | 'omega-centauri'
  | 'milky-way'
  | 'local-group'
  | 'laniakea'
  | 'observable-universe';

export interface ScaleMilestone {
  id: string;
  name: string;
  realm: ScaleRealmId;
  realmLabel: string;
  sourceCategory: ScaleSourceCategory;
  sourceLabel: string;
  diameterMeters: number;
  log10Meters: number;
  displayDiameter: string;
  alternateScale?: string;
  massOrComposition: string;
  shortDescription: string;
  comparisonFact: string;
  visualKind: ScaleVisualKind;
  accentColor: string;
  /** Optional outer visual halo/ring multiplier relative to nominal diameter */
  visualExtentRatio?: number;
}

export interface ScaleChapterJump {
  id: string;
  label: string;
  shortLabel: string;
  targetLog: number;
  milestoneId: string;
  realm: ScaleRealmId;
}

export const MIN_LOG_SCALE = -15.0;
export const MAX_LOG_SCALE = 27.1;
export const INITIAL_LOG_SCALE = Math.log10(1.7); // Start at Human Scale (1.7 m)

const SPEED_OF_LIGHT_MS = 299_792_458;
const METERS_PER_AU = 1.495978707e11;
const METERS_PER_LY = 9.4607304725808e15;
const METERS_PER_PC = 3.0856775814913673e16;

function makeMilestone(
  item: Omit<ScaleMilestone, 'log10Meters'>
): ScaleMilestone {
  return {
    ...item,
    log10Meters: Math.log10(item.diameterMeters),
  };
}

export const SCALE_MILESTONES: ScaleMilestone[] = [
  // MICRO & QUANTUM REALM
  makeMilestone({
    id: 'proton',
    name: 'Proton',
    realm: 'micro',
    realmLabel: 'Subatomic & Quantum',
    sourceCategory: 'space',
    sourceLabel: 'Quantum Physics',
    diameterMeters: 1.68e-15,
    displayDiameter: '1.68 × 10⁻¹⁵ m (1.68 fm)',
    massOrComposition: '1.67 × 10⁻²⁷ kg · Two up quarks & one down quark bound by gluons',
    shortDescription:
      'A positively charged subatomic particle whose strong nuclear force anchors every atomic nucleus in the universe.',
    comparisonFact:
      'If a proton were expanded to the width of a marble, its surrounding hydrogen atom would span an entire football stadium.',
    visualKind: 'proton',
    accentColor: '#38BDF8',
  }),
  makeMilestone({
    id: 'gold-nucleus',
    name: 'Gold Atomic Nucleus',
    realm: 'micro',
    realmLabel: 'Subatomic & Quantum',
    sourceCategory: 'space',
    sourceLabel: 'Nuclear Physics',
    diameterMeters: 1.4e-14,
    displayDiameter: '1.4 × 10⁻¹⁴ m (14 fm)',
    massOrComposition: '79 protons & 118 neutrons forged in colliding neutron stars',
    shortDescription:
      'A tightly packed cluster of 197 nucleons at the heart of every gold atom, forged in violent cosmic mergers.',
    comparisonFact:
      'Even a heavy gold nucleus is roughly 20,000 times smaller than the full width of the gold atom surrounding it.',
    visualKind: 'gold-nucleus',
    accentColor: '#F59E0B',
  }),
  makeMilestone({
    id: 'hydrogen-atom',
    name: 'Hydrogen Atom',
    realm: 'micro',
    realmLabel: 'Subatomic & Quantum',
    sourceCategory: 'space',
    sourceLabel: 'Atomic Physics',
    diameterMeters: 1.06e-10,
    displayDiameter: '1.06 × 10⁻¹⁰ m (0.106 nm)',
    massOrComposition: '1.67 × 10⁻²⁷ kg · Single proton nucleus inside a 1s electron cloud',
    shortDescription:
      'The simplest and most abundant element in the cosmos, comprising roughly 75% of all normal matter.',
    comparisonFact:
      'Over 99.999999999999% of a hydrogen atom is empty quantum space between its nucleus and electron probability cloud.',
    visualKind: 'hydrogen-atom',
    accentColor: '#60A5FA',
  }),
  makeMilestone({
    id: 'dna-strand',
    name: 'DNA Double Helix',
    realm: 'micro',
    realmLabel: 'Molecular & Cellular',
    sourceCategory: 'animals',
    sourceLabel: 'Biology & Life',
    diameterMeters: 2.5e-9,
    displayDiameter: '2.5 × 10⁻⁹ m (2.5 nm wide)',
    massOrComposition: 'Sugar-phosphate backbones paired by adenine, thymine, cytosine & guanine',
    shortDescription:
      'The twisted molecular blueprint storing genetic instructions inside nearly every living cell on Earth.',
    comparisonFact:
      'Uncoiling all the DNA inside a single human body end-to-end would stretch to Pluto and back multiple times.',
    visualKind: 'dna-strand',
    accentColor: '#22D3EE',
  }),
  makeMilestone({
    id: 'coronavirus',
    name: 'Coronavirus',
    realm: 'micro',
    realmLabel: 'Molecular & Cellular',
    sourceCategory: 'animals',
    sourceLabel: 'Microbiology',
    diameterMeters: 1.2e-7,
    displayDiameter: '1.2 × 10⁻⁷ m (120 nm)',
    massOrComposition: '~1 femtogram · Lipid bilayer envelope studded with glycoprotein spikes',
    shortDescription:
      'A nanoscale RNA virus crowned by club-shaped spike proteins smaller than a single wavelength of visible light.',
    comparisonFact:
      'Roughly 800 coronavirus particles could line up shoulder-to-shoulder across the width of a single human hair.',
    visualKind: 'coronavirus',
    accentColor: '#FB7185',
  }),
  makeMilestone({
    id: 'red-blood-cell',
    name: 'Red Blood Cell',
    realm: 'micro',
    realmLabel: 'Molecular & Cellular',
    sourceCategory: 'animals',
    sourceLabel: 'Biology & Life',
    diameterMeters: 7.5e-6,
    displayDiameter: '7.5 × 10⁻⁶ m (7.5 μm)',
    massOrComposition: '~27 picograms · Flexible biconcave membrane packed with hemoglobin',
    shortDescription:
      'An oxygen-carrying biconcave disc flexible enough to squeeze through microscopic capillaries.',
    comparisonFact:
      'Your body produces about 2 million new red blood cells every single second to replace aging cells.',
    visualKind: 'red-blood-cell',
    accentColor: '#F43F5E',
  }),
  makeMilestone({
    id: 'human-hair',
    name: 'Human Hair Width',
    realm: 'micro',
    realmLabel: 'Microscopic',
    sourceCategory: 'animals',
    sourceLabel: 'Human Biology',
    diameterMeters: 1.0e-4,
    displayDiameter: '1.0 × 10⁻⁴ m (100 μm)',
    massOrComposition: 'Layered alpha-keratin protein cuticle & fibrous cortex',
    shortDescription:
      'Right near the resolving threshold of the unaided human eye—a bridge between the microscopic and everyday worlds.',
    comparisonFact:
      'A single strand of human hair is roughly 40,000 times wider than a DNA double helix.',
    visualKind: 'human-hair',
    accentColor: '#F59E0B',
  }),
  makeMilestone({
    id: 'tardigrade',
    name: 'Tardigrade (Water Bear)',
    realm: 'micro',
    realmLabel: 'Microscopic Animals',
    sourceCategory: 'animals',
    sourceLabel: 'Animals & Nature',
    diameterMeters: 5.0e-4,
    displayDiameter: '0.5 mm (5.0 × 10⁻⁴ m)',
    massOrComposition: '~1 microgram · Eight-legged segmented extremophile micro-animal',
    shortDescription:
      'Nature’s nearly indestructible micro-animal—capable of surviving boiling heat, deep freezes, and the vacuum of outer space.',
    comparisonFact:
      'In 2007, tardigrades rode outside a European spacecraft in open space for 10 days and survived cosmic vacuum and solar UV radiation.',
    visualKind: 'tardigrade',
    accentColor: '#34D399',
  }),

  // ANIMALS, HUMANS & REAL-WORLD ENGINEERING
  makeMilestone({
    id: 'honeybee',
    name: 'Honeybee',
    realm: 'human',
    realmLabel: 'Animals & Nature',
    sourceCategory: 'animals',
    sourceLabel: 'Animals & Nature',
    diameterMeters: 1.5e-2,
    displayDiameter: '1.5 cm (0.015 m)',
    massOrComposition: '~0.1 grams · Pollinator insect beating its wings 200 times per second',
    shortDescription:
      'A master navigator that uses polarized sunlight and Earth’s magnetic field to find flowers miles from its hive.',
    comparisonFact:
      'A honeybee is roughly 30 times longer than a tardigrade—yet over 800 million times smaller than Earth’s diameter.',
    visualKind: 'honeybee',
    accentColor: '#FBBF24',
  }),
  makeMilestone({
    id: 'hummingbird',
    name: 'Bee Hummingbird',
    realm: 'human',
    realmLabel: 'Animals & Nature',
    sourceCategory: 'animals',
    sourceLabel: 'Animals & Nature',
    diameterMeters: 6.0e-2,
    displayDiameter: '6 cm (0.06 m)',
    massOrComposition: '~2 grams · World’s smallest bird, hovering with 80 wingbeats per second',
    shortDescription:
      'The tiniest living bird on Earth, native to Cuba, with iridescent feathers weighing less than a single coin.',
    comparisonFact:
      'A Bee Hummingbird is 500 times shorter than a Blue Whale—showing the remarkable size range of animals on one planet.',
    visualKind: 'hummingbird',
    accentColor: '#10B981',
  }),
  makeMilestone({
    id: 'monarch-butterfly',
    name: 'Monarch Butterfly',
    realm: 'human',
    realmLabel: 'Animals & Nature',
    sourceCategory: 'animals',
    sourceLabel: 'Animals & Nature',
    diameterMeters: 0.1,
    displayDiameter: '10 cm (wingspan)',
    massOrComposition: '~0.5 grams · Migratory insect with microscopic photonic wing scales',
    shortDescription:
      'A vibrant long-distance migrator that journeys up to 4,800 kilometers across North America using a solar compass.',
    comparisonFact:
      'Despite weighing half a gram, Monarch butterflies navigate across an entire continent using circadian clocks in their antennae.',
    visualKind: 'monarch-butterfly',
    accentColor: '#FB923C',
  }),
  makeMilestone({
    id: 'emperor-penguin',
    name: 'Emperor Penguin',
    realm: 'human',
    realmLabel: 'Animals & Nature',
    sourceCategory: 'animals',
    sourceLabel: 'Animals & Nature',
    diameterMeters: 1.15,
    displayDiameter: '1.15 m (3 ft 9 in tall)',
    massOrComposition: '~30–40 kg · Tallest living penguin species & deep-diving Antarctic seabird',
    shortDescription:
      'Earth’s tallest penguin, capable of diving more than 500 meters into freezing Antarctic waters on a single breath.',
    comparisonFact:
      'Emperor penguins endure Antarctic winter temperatures down to -60°C—colder than the average surface temperature of Mars.',
    visualKind: 'emperor-penguin',
    accentColor: '#38BDF8',
  }),
  makeMilestone({
    id: 'human',
    name: 'Human',
    realm: 'human',
    realmLabel: 'Human & Terrestrial',
    sourceCategory: 'landmarks',
    sourceLabel: 'Human Scale',
    diameterMeters: 1.7,
    displayDiameter: '1.7 m (5 ft 7 in)',
    massOrComposition: '~70 kg · Carbon-based explorer made of ~37 trillion cells',
    shortDescription:
      'Our everyday vantage point—sitting remarkably close to the logarithmic midpoint between a proton and a galaxy.',
    comparisonFact:
      'On a logarithmic ruler, a human sits closer in orders of magnitude to the edge of the Solar System than to the Planck length.',
    visualKind: 'human',
    accentColor: '#38BDF8',
  }),
  makeMilestone({
    id: 'elephant',
    name: 'African Elephant',
    realm: 'human',
    realmLabel: 'Animals & Nature',
    sourceCategory: 'animals',
    sourceLabel: 'Animals & Nature',
    diameterMeters: 3.3,
    displayDiameter: '3.3 m tall (6.5 m long)',
    massOrComposition: '~6,000 kg · Earth’s heaviest living land mammal',
    shortDescription:
      'The largest animal walking on land today, towering nearly twice as tall as an adult human with sweeping ivory tusks.',
    comparisonFact:
      'An African Elephant outweighs roughly 85 humans, yet a Blue Whale is still 25 times heavier than a full-grown bull elephant.',
    visualKind: 'elephant',
    accentColor: '#94A3B8',
  }),
  makeMilestone({
    id: 'giraffe',
    name: 'Giraffe',
    realm: 'human',
    realmLabel: 'Animals & Nature',
    sourceCategory: 'animals',
    sourceLabel: 'Animals & Nature',
    diameterMeters: 5.5,
    displayDiameter: '5.5 m (18 ft tall)',
    massOrComposition: '~1,200 kg · Earth’s tallest living terrestrial animal',
    shortDescription:
      'The tallest land mammal alive, reaching canopy treetops with a 2-meter neck containing just seven vertebrae—the same number as a human.',
    comparisonFact:
      'A giraffe’s heart must generate twice the blood pressure of a human’s just to pump oxygen all the way up to its brain.',
    visualKind: 'giraffe',
    accentColor: '#F59E0B',
  }),
  makeMilestone({
    id: 't-rex',
    name: 'Tyrannosaurus Rex',
    realm: 'human',
    realmLabel: 'Prehistoric Life',
    sourceCategory: 'animals',
    sourceLabel: 'Prehistoric Nature',
    diameterMeters: 12.3,
    displayDiameter: '12.3 m (40 ft long)',
    massOrComposition: '~8,000–9,000 kg · Late Cretaceous apex theropod dinosaur',
    shortDescription:
      'One of Earth’s largest terrestrial carnivores, armed with bone-crushing jaws and stereoscopic binocular vision.',
    comparisonFact:
      'T-Rex roamed Earth 66 million years ago—a brief moment compared to the Milky Way’s 230-million-year galactic rotation.',
    visualKind: 't-rex',
    accentColor: '#EA580C',
  }),
  makeMilestone({
    id: 'blue-whale',
    name: 'Blue Whale',
    realm: 'human',
    realmLabel: 'Animals & Nature',
    sourceCategory: 'animals',
    sourceLabel: 'Animals & Nature',
    diameterMeters: 30,
    displayDiameter: '30 m (98 ft long)',
    massOrComposition: '~150,000–190,000 kg · Largest animal ever known to exist on Earth',
    shortDescription:
      'The undisputed titan of Earth’s oceans, whose heart is roughly the size of a compact car and whose calls travel hundreds of kilometers.',
    comparisonFact:
      'A Blue Whale stretches longer than two T-Rexes nose-to-tail and outweighs a full herd of 25 African elephants.',
    visualKind: 'blue-whale',
    accentColor: '#0EA5E9',
  }),
  makeMilestone({
    id: 'boeing-747',
    name: 'Boeing 747 Jetliner',
    realm: 'human',
    realmLabel: 'Human Engineering',
    sourceCategory: 'landmarks',
    sourceLabel: 'Aviation & Engineering',
    diameterMeters: 70.6,
    displayDiameter: '70.6 m (length)',
    massOrComposition: '412,000 kg max takeoff weight · Iconic wide-body intercontinental jetliner',
    shortDescription:
      'A landmark of modern aerospace engineering whose length surpasses the entire distance of the Wright brothers’ first powered flight.',
    comparisonFact:
      'Two full-grown Blue Whales placed head-to-tail would still be shorter than a single Boeing 747 fuselage.',
    visualKind: 'boeing-747',
    accentColor: '#60A5FA',
  }),
  makeMilestone({
    id: 'statue-of-liberty',
    name: 'Statue of Liberty',
    realm: 'human',
    realmLabel: 'World Landmarks',
    sourceCategory: 'landmarks',
    sourceLabel: 'World Landmarks',
    diameterMeters: 93,
    displayDiameter: '93 m (305 ft with pedestal)',
    massOrComposition: '204 metric tons · Hammered copper skin over an iron truss frame',
    shortDescription:
      'New York Harbor’s iconic copper monument, whose distinctive turquoise hue comes from decades of natural atmospheric oxidation.',
    comparisonFact:
      'Standing 93 meters tall from ground to torch tip, the Statue of Liberty is nearly as tall as the International Space Station is wide.',
    visualKind: 'statue-of-liberty',
    accentColor: '#2DD4BF',
  }),
  makeMilestone({
    id: 'iss',
    name: 'International Space Station',
    realm: 'human',
    realmLabel: 'Human Spaceflight',
    sourceCategory: 'landmarks',
    sourceLabel: 'Human Spaceflight',
    diameterMeters: 109,
    displayDiameter: '109 m (wingspan)',
    massOrComposition: '420,000 kg · Modular aluminum truss, pressurized labs & 8 solar arrays',
    shortDescription:
      'Humanity’s largest crewed orbital laboratory, racing around Earth at 27,600 km/h roughly 408 km overhead.',
    comparisonFact:
      'The ISS spans the length of an American football field including both end zones and completes 16 orbits every day.',
    visualKind: 'iss',
    accentColor: '#FBBF24',
  }),
  makeMilestone({
    id: 'eiffel-tower',
    name: 'Eiffel Tower',
    realm: 'human',
    realmLabel: 'World Landmarks',
    sourceCategory: 'landmarks',
    sourceLabel: 'World Landmarks',
    diameterMeters: 330,
    displayDiameter: '330 m (1,083 ft tall)',
    massOrComposition: '10,100 metric tons · Puddled wrought-iron lattice tower in Paris',
    shortDescription:
      'Paris’s celebrated iron lattice landmark—which expands up to 15 centimeters taller on hot summer days due to thermal expansion.',
    comparisonFact:
      'Three International Space Stations stacked end-to-end would just match the full height of the Eiffel Tower.',
    visualKind: 'eiffel-tower',
    accentColor: '#F59E0B',
  }),
  makeMilestone({
    id: 'burj-khalifa',
    name: 'Burj Khalifa',
    realm: 'human',
    realmLabel: 'World Landmarks',
    sourceCategory: 'landmarks',
    sourceLabel: 'World Landmarks',
    diameterMeters: 828,
    displayDiameter: '828 m (2,717 ft tall)',
    massOrComposition: '500,000 tons · Reinforced concrete & glass supertall spire in Dubai',
    shortDescription:
      'Humanity’s tallest architectural structure, piercing the clouds more than half a mile above the desert floor.',
    comparisonFact:
      'Visitors on the top floor of the Burj Khalifa see the sunset roughly 3 minutes later than people standing at ground level.',
    visualKind: 'burj-khalifa',
    accentColor: '#38BDF8',
  }),
  makeMilestone({
    id: 'golden-gate-bridge',
    name: 'Golden Gate Bridge',
    realm: 'human',
    realmLabel: 'Human Engineering',
    sourceCategory: 'landmarks',
    sourceLabel: 'World Landmarks',
    diameterMeters: 2_737,
    displayDiameter: '2,737 m (2.74 km total length)',
    massOrComposition: '887,000 tons · Steel suspension bridge painted International Orange',
    shortDescription:
      'San Francisco’s iconic suspension bridge spanning the Golden Gate strait with 129,000 kilometers of steel wire inside its main cables.',
    comparisonFact:
      'Three Burj Khalifas laid end-to-end would still fall short of the Golden Gate Bridge’s total length—yet Everest is 3.2× taller.',
    visualKind: 'golden-gate-bridge',
    accentColor: '#F97316',
  }),
  makeMilestone({
    id: 'mount-everest',
    name: 'Mount Everest',
    realm: 'human',
    realmLabel: 'Earth & Geology',
    sourceCategory: 'landmarks',
    sourceLabel: 'Earth & Geology',
    diameterMeters: 8_848,
    displayDiameter: '8,848 m (8.85 km tall)',
    massOrComposition: 'Uplifted Ordovician limestone, metamorphic gneiss & Himalayan granite',
    shortDescription:
      'Earth’s highest peak above sea level, thrust upward by the ongoing collision of the Indian and Eurasian tectonic plates.',
    comparisonFact:
      'Everest rises into the jet stream where air pressure drops to one-third of sea level, yet Mars’s Olympus Mons is nearly 2.5× taller.',
    visualKind: 'mount-everest',
    accentColor: '#93C5FD',
  }),
  makeMilestone({
    id: 'neutron-star',
    name: 'Neutron Star',
    realm: 'human',
    realmLabel: 'Compact Stellar Remnant',
    sourceCategory: 'space',
    sourceLabel: 'Astrophysics',
    diameterMeters: 2.0e4,
    displayDiameter: '20 km (2.0 × 10⁴ m)',
    massOrComposition: '~1.4–2.1 Solar Masses · Ultra-dense degenerate neutron superfluid',
    shortDescription:
      'The city-sized collapsed core of a massive supernova star spinning up to hundreds of times per second.',
    comparisonFact:
      'A single sugar-cube volume of neutron star matter would weigh roughly 1 billion metric tons—comparable to Mount Everest.',
    visualKind: 'neutron-star',
    accentColor: '#67E8F9',
    visualExtentRatio: 1.38,
  }),

  // PLANETARY & MOONS REALM
  makeMilestone({
    id: 'phobos',
    name: 'Phobos',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 2.22e4,
    displayDiameter: '22.2 km (mean diameter)',
    massOrComposition: '1.06 × 10¹⁶ kg · Porous carbon-rich chondritic rubble pile',
    shortDescription:
      'The larger, heavily cratered inner moon of Mars, skimming just 6,000 km above the Martian surface.',
    comparisonFact:
      'Phobos orbits Mars faster than Mars rotates, causing it to rise in the west and set in the east twice every Martian day.',
    visualKind: 'phobos',
    accentColor: '#CBD5E1',
  }),
  makeMilestone({
    id: 'olympus-mons',
    name: 'Olympus Mons (Mars)',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 6.0e5,
    displayDiameter: '600 km wide (21.9 km tall)',
    massOrComposition: 'Basaltic shield volcano—largest planetary volcano in the Solar System',
    shortDescription:
      'A colossal Martian shield volcano spanning the width of France and rising nearly two and a half times higher than Mount Everest.',
    comparisonFact:
      'Olympus Mons is so wide and gently sloped that an astronaut standing on its flank wouldn’t even realize they were climbing a volcano.',
    visualKind: 'olympus-mons',
    accentColor: '#FB923C',
  }),
  makeMilestone({
    id: 'ceres',
    name: 'Ceres',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 9.4e5,
    displayDiameter: '940 km (9.4 × 10⁵ m)',
    massOrComposition: '9.38 × 10²⁰ kg · Rocky core beneath a hydrated clay & briny ice mantle',
    shortDescription:
      'The largest body in the main Asteroid Belt and the only dwarf planet located inside the inner Solar System.',
    comparisonFact:
      'Ceres holds roughly one-third of the entire Asteroid Belt’s mass and preserves bright sodium-carbonate salt domes in Occator Crater.',
    visualKind: 'ceres',
    accentColor: '#94A3B8',
  }),
  makeMilestone({
    id: 'pluto',
    name: 'Pluto',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 2.377e6,
    displayDiameter: '2,377 km (2.38 × 10⁶ m)',
    massOrComposition: '1.30 × 10²² kg · Rocky interior coated in nitrogen, methane & water ice',
    shortDescription:
      'The iconic Kuiper Belt dwarf planet adorned with Tombaugh Regio—a bright heart-shaped glacier of convecting nitrogen ice.',
    comparisonFact:
      'Pluto is smaller than Earth’s Moon and takes 248 Earth years to complete just a single orbit around the Sun.',
    visualKind: 'pluto',
    accentColor: '#FDBA74',
  }),
  makeMilestone({
    id: 'moon',
    name: "Earth's Moon",
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 3.474e6,
    displayDiameter: '3,474 km (3.47 × 10⁶ m)',
    massOrComposition: '7.35 × 10²² kg · Anorthositic highlands & dark basaltic maria',
    shortDescription:
      'Our tidally locked natural satellite that stabilizes Earth’s axial tilt and drives ocean tides worldwide.',
    comparisonFact:
      'All seven other Solar System planets could just barely fit end-to-end inside the average 384,400 km gap between Earth and the Moon.',
    visualKind: 'moon',
    accentColor: '#E2E8F0',
  }),
  makeMilestone({
    id: 'mars',
    name: 'Mars',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 6.779e6,
    displayDiameter: '6,779 km (6.78 × 10⁶ m)',
    massOrComposition: '6.42 × 10²³ kg · Iron-oxide desert crust, CO₂ atmosphere & polar ice caps',
    shortDescription:
      'The cold red world carved by ancient river deltas, giant shield volcanoes, and the 4,000-km Valles Marineris canyon.',
    comparisonFact:
      'Although Mars is roughly half Earth’s diameter, its dry land surface area almost equals all of Earth’s continents combined.',
    visualKind: 'mars',
    accentColor: '#F97316',
  }),
  makeMilestone({
    id: 'earth',
    name: 'Earth',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 1.2742e7,
    displayDiameter: '12,742 km (1.27 × 10⁷ m)',
    massOrComposition: '5.97 × 10²⁴ kg · Silicate crust, liquid oceans & nitrogen-oxygen atmosphere',
    shortDescription:
      'The largest rocky planet in our Solar System and the only known world harboring liquid surface oceans and living biospheres.',
    comparisonFact:
      'Earth’s breathable atmosphere is proportionally thinner than the skin of an apple relative to our planet’s rocky diameter.',
    visualKind: 'earth',
    accentColor: '#38BDF8',
    visualExtentRatio: 1.16,
  }),
  makeMilestone({
    id: 'neptune',
    name: 'Neptune',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 4.9244e7,
    displayDiameter: '49,244 km (4.92 × 10⁷ m)',
    massOrComposition: '1.02 × 10²⁶ kg · Supercritical water-ammonia-methane ice mantle & H₂/He sky',
    shortDescription:
      'The windiest known planet in the Solar System, whipped by supersonic methane gales exceeding 2,100 km/h.',
    comparisonFact:
      'Nearly 58 Earths could fit inside Neptune, yet it was the first planet discovered by mathematical prediction before being seen.',
    visualKind: 'neptune',
    accentColor: '#3B82F6',
  }),
  makeMilestone({
    id: 'saturn',
    name: 'Saturn',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 1.1646e8,
    displayDiameter: '116,460 km globe · 282,000 km rings',
    massOrComposition: '5.68 × 10²⁶ kg · Hydrogen-helium giant encircled by 99% pure water-ice rings',
    shortDescription:
      'An oblate golden gas giant adorned by a razor-thin, gleaming ring system spanning more than twice its planetary diameter.',
    comparisonFact:
      'Saturn’s main rings stretch 282,000 km across yet average only 10 to 30 meters thick—proportionally thinner than tissue paper.',
    visualKind: 'saturn',
    accentColor: '#FBBF24',
    visualExtentRatio: 1.85,
  }),
  makeMilestone({
    id: 'jupiter',
    name: 'Jupiter',
    realm: 'planetary',
    realmLabel: 'Planetary & Moons',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 1.3982e8,
    displayDiameter: '139,820 km (1.40 × 10⁸ m)',
    massOrComposition: '1.90 × 10²⁷ kg · Banded ammonia clouds over liquid metallic hydrogen',
    shortDescription:
      'The Solar System’s colossal gas giant, hosting the centuries-old Great Red Spot and a magnetosphere dwarfing the Sun.',
    comparisonFact:
      'More than 1,300 Earths could fit inside Jupiter, and it outweighs all seven other Solar System planets combined by 2.5×.',
    visualKind: 'jupiter',
    accentColor: '#FB923C',
  }),

  // STELLAR, BLACK HOLES & SOLAR SYSTEM REALM
  makeMilestone({
    id: 'sun',
    name: 'The Sun',
    realm: 'stellar',
    realmLabel: 'Stars & Solar System',
    sourceCategory: 'space',
    sourceLabel: 'Stars & Astrophysics',
    diameterMeters: 1.3927e9,
    displayDiameter: '1.39 × 10⁹ m (1.39 million km)',
    massOrComposition: '1.99 × 10³⁰ kg · G2V yellow dwarf fusing 600M tons of hydrogen per second',
    shortDescription:
      'Our gravitationally dominant home star, radiating the light and solar wind that sculpts every world in our system.',
    comparisonFact:
      '1.3 million Earths could fit inside the Sun, which alone contains 99.86% of the Solar System’s entire mass.',
    visualKind: 'sun',
    accentColor: '#F59E0B',
    visualExtentRatio: 1.24,
  }),
  makeMilestone({
    id: 'sirius-a',
    name: 'Sirius A',
    realm: 'stellar',
    realmLabel: 'Stars & Solar System',
    sourceCategory: 'space',
    sourceLabel: 'Stars & Astrophysics',
    diameterMeters: 2.38e9,
    displayDiameter: '2.38 × 10⁹ m (1.71 Solar radii)',
    massOrComposition: '2.06 Solar Masses · Scorching 9,940 K A1V blue-white main-sequence star',
    shortDescription:
      'The brightest star in Earth’s night sky, blazing 25 times more luminously than our Sun from just 8.6 light-years away.',
    comparisonFact:
      'Even though Sirius A is nearly twice the Sun’s width, it orbits closely with Sirius B—an Earth-sized white dwarf as heavy as the Sun.',
    visualKind: 'sirius-a',
    accentColor: '#7DD3FC',
    visualExtentRatio: 1.35,
  }),
  makeMilestone({
    id: 'sagittarius-a',
    name: 'Sagittarius A* Black Hole',
    realm: 'stellar',
    realmLabel: 'Stars & Black Holes',
    sourceCategory: 'space',
    sourceLabel: 'Black Holes',
    diameterMeters: 2.4e10,
    displayDiameter: '2.4 × 10¹⁰ m (24M km horizon)',
    massOrComposition: '4.3 Million Solar Masses · Supermassive black hole & glowing accretion plasma',
    shortDescription:
      'The gravitational anchor at the heart of the Milky Way, directly imaged by the Event Horizon Telescope.',
    comparisonFact:
      'Sagittarius A* packs 4.3 million suns inside an event horizon smaller than Mercury’s orbit around the Sun.',
    visualKind: 'sagittarius-a',
    accentColor: '#F59E0B',
    visualExtentRatio: 1.65,
  }),
  makeMilestone({
    id: 'earth-orbit',
    name: "Earth's Orbit (1 AU)",
    realm: 'stellar',
    realmLabel: 'Stars & Solar System',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 1.496e11,
    displayDiameter: '1.50 × 10¹¹ m (1.00 AU)',
    alternateScale: '149.6 million km Sun–Earth distance',
    massOrComposition: 'Standard Astronomical Unit measuring planetary distances across space',
    shortDescription:
      'The benchmark cosmic yardstick defined by Earth’s average orbital separation from the Sun.',
    comparisonFact:
      'Sunlight takes 8 minutes and 20 seconds to cross 1 AU—so whenever you glance at sunset, you are seeing the Sun 8 minutes in the past.',
    visualKind: 'earth-orbit',
    accentColor: '#22D3EE',
  }),
  makeMilestone({
    id: 'betelgeuse',
    name: 'Betelgeuse',
    realm: 'stellar',
    realmLabel: 'Stars & Solar System',
    sourceCategory: 'space',
    sourceLabel: 'Stars & Astrophysics',
    diameterMeters: 1.2e12,
    displayDiameter: '1.2 × 10¹² m (~8 AU wide)',
    massOrComposition: '~16–19 Solar Masses · Swollen M1-2 red supergiant nearing core collapse',
    shortDescription:
      'A colossal boiling red supergiant marking Orion’s shoulder, churning with planet-sized convection cells.',
    comparisonFact:
      'If Betelgeuse replaced our Sun, its outer photosphere would engulf Mercury, Venus, Earth, Mars, and reach toward Jupiter’s orbit.',
    visualKind: 'betelgeuse',
    accentColor: '#EF4444',
    visualExtentRatio: 1.26,
  }),
  makeMilestone({
    id: 'uy-scuti',
    name: 'UY Scuti',
    realm: 'stellar',
    realmLabel: 'Stars & Solar System',
    sourceCategory: 'space',
    sourceLabel: 'Stars & Astrophysics',
    diameterMeters: 2.38e12,
    displayDiameter: '2.38 × 10¹² m (~1,700 Solar radii)',
    massOrComposition: '~7–10 Solar Masses · Luminous pulsating red hypergiant star in Scutum',
    shortDescription:
      'One of the largest known stars in the Milky Way, glowing with a vast tenuous atmosphere spanning nearly 16 Astronomical Units.',
    comparisonFact:
      'Flying around UY Scuti’s equator in a Boeing 747 jetliner at 900 km/h would take more than 900 years without stopping.',
    visualKind: 'uy-scuti',
    accentColor: '#F43F5E',
    visualExtentRatio: 1.3,
  }),
  makeMilestone({
    id: 'solar-system-neptune',
    name: 'Solar System to Neptune',
    realm: 'stellar',
    realmLabel: 'Stars & Solar System',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 9.0e12,
    displayDiameter: '9.0 × 10¹² m (60.1 AU across)',
    massOrComposition: 'Eight planets, dwarf worlds, asteroid belt & icy Kuiper Belt',
    shortDescription:
      'The full orbital diameter spanning from the inner rocky worlds out to Neptune’s frozen 30-AU frontier.',
    comparisonFact:
      'Radio commands traveling at the speed of light take over 4 hours one-way to reach spacecraft patrolling Neptune’s orbit.',
    visualKind: 'solar-system-neptune',
    accentColor: '#818CF8',
  }),
  makeMilestone({
    id: 'ton-618',
    name: 'TON 618 Black Hole',
    realm: 'stellar',
    realmLabel: 'Stars & Black Holes',
    sourceCategory: 'space',
    sourceLabel: 'Black Holes',
    diameterMeters: 3.9e14,
    displayDiameter: '3.9 × 10¹⁴ m (~2,600 AU horizon)',
    massOrComposition: '~40–66 Billion Solar Masses · Hyperluminous quasar & ultramassive event horizon',
    shortDescription:
      'One of the largest black holes ever measured—a cosmic titan powering a quasar outshining 140 trillion suns.',
    comparisonFact:
      'More than 40 entire Solar Systems (out to Neptune’s orbit) could line up straight across TON 618’s event horizon shadow.',
    visualKind: 'ton-618',
    accentColor: '#A78BFA',
    visualExtentRatio: 1.65,
  }),
  makeMilestone({
    id: 'oort-cloud',
    name: 'Oort Cloud',
    realm: 'stellar',
    realmLabel: 'Stars & Solar System',
    sourceCategory: 'space',
    sourceLabel: 'Solar System',
    diameterMeters: 1.5e16,
    displayDiameter: '1.5 × 10¹⁶ m (~1.59 light-years)',
    massOrComposition: 'Trillions of frozen icy planetesimals & long-period comet nuclei',
    shortDescription:
      'The vast, spherical icy shell marking the outermost edge of the Sun’s gravitational dominion.',
    comparisonFact:
      'At its current pace of 17 km/s, NASA’s Voyager 1 probe will still need roughly 300 years to reach the Oort Cloud and 30,000 years to cross it.',
    visualKind: 'oort-cloud',
    accentColor: '#67E8F9',
  }),

  // DEEP SPACE & COSMIC WEB REALM
  makeMilestone({
    id: 'pillars-of-creation',
    name: 'Pillars of Creation',
    realm: 'deep-space',
    realmLabel: 'Nebulae & Star Clusters',
    sourceCategory: 'space',
    sourceLabel: 'Deep Space',
    diameterMeters: 4.0e16,
    displayDiameter: '4.0 × 10¹⁶ m (~4.2 light-years)',
    massOrComposition: '~200 Solar Masses · Sculpted interstellar hydrogen, dust & newborn protostars',
    shortDescription:
      'Towering columns of cool molecular gas inside the Eagle Nebula being sculpted by ultraviolet light from nearby young stars.',
    comparisonFact:
      'The tallest pillar alone stretches roughly 4 to 5 light-years—longer than the entire distance from our Sun to Proxima Centauri.',
    visualKind: 'pillars-of-creation',
    accentColor: '#2DD4BF',
  }),
  makeMilestone({
    id: 'omega-centauri',
    name: 'Omega Centauri',
    realm: 'deep-space',
    realmLabel: 'Nebulae & Star Clusters',
    sourceCategory: 'space',
    sourceLabel: 'Deep Space',
    diameterMeters: 1.6e18,
    displayDiameter: '1.6 × 10¹⁸ m (~172 light-years)',
    massOrComposition: '4 Million Solar Masses · Roughly 10 million ancient stars packed into a sphere',
    shortDescription:
      'The largest and brightest globular cluster orbiting the Milky Way—likely the stripped core of an absorbed dwarf galaxy.',
    comparisonFact:
      'Inside Omega Centauri’s core, stars are crowded so tightly that an observer’s night sky would shine 100 times brighter than a full Moon.',
    visualKind: 'omega-centauri',
    accentColor: '#FDE68A',
  }),
  makeMilestone({
    id: 'milky-way',
    name: 'Milky Way Galaxy',
    realm: 'deep-space',
    realmLabel: 'Galaxies & Cosmic Web',
    sourceCategory: 'space',
    sourceLabel: 'Deep Space',
    diameterMeters: 1.0e21,
    displayDiameter: '1.0 × 10²¹ m (~105,700 light-years)',
    massOrComposition: '~1.5 Trillion Solar Masses (incl. dark matter) · 100–400 billion stars',
    shortDescription:
      'Our barred spiral home galaxy sweeping through space with dusty star-forming arms and a bright central bulge.',
    comparisonFact:
      'Even orbiting at 828,000 km/h, our Solar System takes about 230 million years—one Galactic Year—to complete a single lap around the Milky Way.',
    visualKind: 'milky-way',
    accentColor: '#38BDF8',
    visualExtentRatio: 1.15,
  }),
  makeMilestone({
    id: 'local-group',
    name: 'Local Group',
    realm: 'deep-space',
    realmLabel: 'Galaxies & Cosmic Web',
    sourceCategory: 'space',
    sourceLabel: 'Deep Space',
    diameterMeters: 1.0e23,
    displayDiameter: '1.0 × 10²³ m (~10.6M light-years)',
    massOrComposition: '~2 Trillion Solar Masses · Milky Way, Andromeda, Triangulum & 80+ dwarf galaxies',
    shortDescription:
      'Our gravitationally bound galactic neighborhood anchored by the twin giants Andromeda (M31) and the Milky Way.',
    comparisonFact:
      'Andromeda and the Milky Way are hurtling toward each other at 110 km/s and will merge into a giant elliptical galaxy in ~4.5 billion years.',
    visualKind: 'local-group',
    accentColor: '#818CF8',
  }),
  makeMilestone({
    id: 'laniakea',
    name: 'Laniakea Supercluster',
    realm: 'deep-space',
    realmLabel: 'Galaxies & Cosmic Web',
    sourceCategory: 'space',
    sourceLabel: 'Deep Space',
    diameterMeters: 5.0e24,
    displayDiameter: '5.0 × 10²⁴ m (~520M light-years)',
    massOrComposition: '~10¹⁷ Solar Masses · Over 100,000 galaxies flowing toward the Great Attractor',
    shortDescription:
      'Our cosmic home basin—“immeasurable heaven” in Hawaiian—linking the Virgo, Hydra-Centaurus, and Pavo-Indus clusters.',
    comparisonFact:
      'If the Milky Way were a single grain of sand, Laniakea would stretch wider than a two-story house filled with flowing galaxy rivers.',
    visualKind: 'laniakea',
    accentColor: '#F59E0B',
  }),
  makeMilestone({
    id: 'observable-universe',
    name: 'Observable Universe',
    realm: 'deep-space',
    realmLabel: 'Galaxies & Cosmic Web',
    sourceCategory: 'space',
    sourceLabel: 'Cosmology',
    diameterMeters: 8.8e26,
    displayDiameter: '8.8 × 10²⁶ m (~93 billion ly)',
    massOrComposition: '~2 Trillion Galaxies · Cosmic Web filaments, dark matter & dark energy',
    shortDescription:
      'The spherical horizon of everything whose light has had time to reach Earth since the Big Bang 13.8 billion years ago.',
    comparisonFact:
      'Although the universe is 13.8 billion years old, cosmic expansion has stretched the most distant visible light sources to 46.5 billion light-years away.',
    visualKind: 'observable-universe',
    accentColor: '#22D3EE',
  }),
];

export const SCALE_CHAPTER_JUMPS: ScaleChapterJump[] = [
  {
    id: 'subatomic',
    label: 'Subatomic',
    shortLabel: '10⁻¹⁵m',
    targetLog: Math.log10(1.68e-15),
    milestoneId: 'proton',
    realm: 'micro',
  },
  {
    id: 'human',
    label: 'Human & Life',
    shortLabel: '10⁰m',
    targetLog: Math.log10(1.7),
    milestoneId: 'human',
    realm: 'human',
  },
  {
    id: 'landmarks',
    label: 'Landmarks',
    shortLabel: '10²m',
    targetLog: Math.log10(330),
    milestoneId: 'eiffel-tower',
    realm: 'human',
  },
  {
    id: 'earth',
    label: 'Earth & Moons',
    shortLabel: '10⁷m',
    targetLog: Math.log10(1.2742e7),
    milestoneId: 'earth',
    realm: 'planetary',
  },
  {
    id: 'stars',
    label: 'Stars & Holes',
    shortLabel: '10⁹m',
    targetLog: Math.log10(1.3927e9),
    milestoneId: 'sun',
    realm: 'stellar',
  },
  {
    id: 'solar-system',
    label: 'Solar System',
    shortLabel: '10¹³m',
    targetLog: Math.log10(9.0e12),
    milestoneId: 'solar-system-neptune',
    realm: 'stellar',
  },
  {
    id: 'nebulae',
    label: 'Nebulae',
    shortLabel: '10¹⁶m',
    targetLog: Math.log10(4.0e16),
    milestoneId: 'pillars-of-creation',
    realm: 'deep-space',
  },
  {
    id: 'galaxies',
    label: 'Galaxies',
    shortLabel: '10²¹m',
    targetLog: Math.log10(1.0e21),
    milestoneId: 'milky-way',
    realm: 'deep-space',
  },
  {
    id: 'cosmic-web',
    label: 'Universe',
    shortLabel: '10²⁷m',
    targetLog: Math.log10(8.8e26),
    milestoneId: 'observable-universe',
    realm: 'deep-space',
  },
];

export interface ScientificNotationReadout {
  mantissa: string;
  exponent: number;
}

export function formatScientificMeters(log10Meters: number): ScientificNotationReadout {
  const exponent = Math.floor(log10Meters);
  let mantissaNum = Math.pow(10, log10Meters - exponent);
  let adjustedExp = exponent;
  if (mantissaNum >= 9.995) {
    mantissaNum = 1.0;
    adjustedExp += 1;
  }
  return {
    mantissa: mantissaNum.toFixed(2),
    exponent: adjustedExp,
  };
}

export interface ReadableDistanceReadout {
  primaryValue: string;
  primaryUnit: string;
  secondary?: string;
}

function formatSmartNumber(n: number): string {
  if (n >= 1000) return Math.round(n).toLocaleString('en-US');
  if (n >= 100) return n.toFixed(0);
  if (n >= 10) return n.toFixed(1);
  return n.toFixed(2);
}

export function formatReadableDistance(log10Meters: number): ReadableDistanceReadout {
  const meters = Math.pow(10, log10Meters);

  if (log10Meters < -12) {
    return { primaryValue: formatSmartNumber(meters * 1e15), primaryUnit: 'fm' };
  }
  if (log10Meters < -9) {
    return { primaryValue: formatSmartNumber(meters * 1e12), primaryUnit: 'pm' };
  }
  if (log10Meters < -6) {
    return { primaryValue: formatSmartNumber(meters * 1e9), primaryUnit: 'nm' };
  }
  if (log10Meters < -3) {
    return { primaryValue: formatSmartNumber(meters * 1e6), primaryUnit: 'μm' };
  }
  if (log10Meters < -1.2) {
    return { primaryValue: formatSmartNumber(meters * 1e3), primaryUnit: 'mm' };
  }
  if (log10Meters < 0) {
    return { primaryValue: formatSmartNumber(meters * 1e2), primaryUnit: 'cm' };
  }
  if (log10Meters < 3) {
    return { primaryValue: formatSmartNumber(meters), primaryUnit: 'm' };
  }
  if (log10Meters < 10.5) {
    return { primaryValue: formatSmartNumber(meters / 1e3), primaryUnit: 'km' };
  }
  if (log10Meters < 15.6) {
    const au = meters / METERS_PER_AU;
    return {
      primaryValue: formatSmartNumber(au),
      primaryUnit: 'AU',
      secondary: `${formatSmartNumber(meters / 1e9)}M km`,
    };
  }
  if (log10Meters < 21.8) {
    const ly = meters / METERS_PER_LY;
    const pc = meters / METERS_PER_PC;
    return {
      primaryValue: formatSmartNumber(ly),
      primaryUnit: 'ly',
      secondary: `${formatSmartNumber(pc)} pc`,
    };
  }
  if (log10Meters < 24.8) {
    const mly = meters / (METERS_PER_LY * 1e6);
    const mpc = meters / (METERS_PER_PC * 1e6);
    return {
      primaryValue: formatSmartNumber(mly),
      primaryUnit: 'M ly',
      secondary: `${formatSmartNumber(mpc)} Mpc`,
    };
  }
  const gly = meters / (METERS_PER_LY * 1e9);
  const gpc = meters / (METERS_PER_PC * 1e9);
  return {
    primaryValue: formatSmartNumber(gly),
    primaryUnit: 'B ly',
    secondary: `${formatSmartNumber(gpc)} Gpc`,
  };
}

export function formatLightTravelTime(log10Meters: number): string {
  const seconds = Math.pow(10, log10Meters) / SPEED_OF_LIGHT_MS;

  if (seconds < 1e-21) {
    return `${formatSmartNumber(seconds * 1e24)} yoctoseconds`;
  }
  if (seconds < 1e-18) {
    return `${formatSmartNumber(seconds * 1e21)} zeptoseconds`;
  }
  if (seconds < 1e-15) {
    return `${formatSmartNumber(seconds * 1e18)} attoseconds`;
  }
  if (seconds < 1e-12) {
    return `${formatSmartNumber(seconds * 1e15)} femtoseconds`;
  }
  if (seconds < 1e-9) {
    return `${formatSmartNumber(seconds * 1e12)} picoseconds`;
  }
  if (seconds < 1e-6) {
    return `${formatSmartNumber(seconds * 1e9)} nanoseconds`;
  }
  if (seconds < 1e-3) {
    return `${formatSmartNumber(seconds * 1e6)} microseconds`;
  }
  if (seconds < 1) {
    return `${formatSmartNumber(seconds * 1e3)} milliseconds`;
  }
  if (seconds < 60) {
    return `${formatSmartNumber(seconds)} seconds`;
  }
  const minutes = seconds / 60;
  if (minutes < 60) {
    return `${formatSmartNumber(minutes)} minutes`;
  }
  const hours = minutes / 60;
  if (hours < 24) {
    return `${formatSmartNumber(hours)} hours`;
  }
  const days = hours / 24;
  if (days < 365.25) {
    return `${formatSmartNumber(days)} days`;
  }
  const years = days / 365.25;
  if (years < 1e6) {
    return `${formatSmartNumber(years)} years`;
  }
  if (years < 1e9) {
    return `${formatSmartNumber(years / 1e6)} million years`;
  }
  return `${formatSmartNumber(years / 1e9)} billion years`;
}

export function formatScaleRatio(largerMeters: number, smallerMeters: number): string {
  const ratio = largerMeters / smallerMeters;
  if (ratio < 1.05) return 'nearly identical in size to';
  if (ratio < 10) return `${ratio.toFixed(1)}× larger than`;
  if (ratio < 1000) return `${Math.round(ratio).toLocaleString('en-US')}× larger than`;
  if (ratio < 1e6) return `${(ratio / 1e3).toFixed(1)}K× larger than`;
  if (ratio < 1e9) return `${(ratio / 1e6).toFixed(1)}M× larger than`;
  return `${(ratio / 1e9).toFixed(1)}B× larger than`;
}

export function getLogForContinuousIndex(u: number): number {
  const last = SCALE_MILESTONES.length - 1;
  if (u <= 0) return SCALE_MILESTONES[0].log10Meters;
  if (u >= last) return SCALE_MILESTONES[last].log10Meters;
  const lo = Math.floor(u);
  const hi = Math.min(last, lo + 1);
  const t = u - lo;
  return (
    SCALE_MILESTONES[lo].log10Meters * (1 - t) +
    SCALE_MILESTONES[hi].log10Meters * t
  );
}

export function getContinuousIndexForLog(log10Meters: number): number {
  const last = SCALE_MILESTONES.length - 1;
  if (log10Meters <= SCALE_MILESTONES[0].log10Meters) return 0;
  if (log10Meters >= SCALE_MILESTONES[last].log10Meters) return last;

  for (let i = 0; i < last; i++) {
    const a = SCALE_MILESTONES[i].log10Meters;
    const b = SCALE_MILESTONES[i + 1].log10Meters;
    if (log10Meters >= a && log10Meters <= b) {
      const span = b - a;
      if (span <= 1e-9) return i;
      return i + (log10Meters - a) / span;
    }
  }
  return last;
}

export function getNearestMilestone(log10Meters: number): ScaleMilestone {
  const u = getContinuousIndexForLog(log10Meters);
  const idx = Math.max(0, Math.min(SCALE_MILESTONES.length - 1, Math.round(u)));
  return SCALE_MILESTONES[idx];
}

export const INITIAL_CONTINUOUS_INDEX = SCALE_MILESTONES.findIndex((m) => m.id === 'human');
