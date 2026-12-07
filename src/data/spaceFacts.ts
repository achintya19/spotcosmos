import { ROUTES } from '../lib/routes';

export type SpaceFactCategory =
  | 'Black Holes'
  | 'ISRO'
  | 'Exoplanets'
  | 'Solar System'
  | 'Cosmology'
  | 'Human Spaceflight'
  | 'Observatories'
  | 'Deep Universe';

export interface SpaceFact {
  id: number;
  title: string;
  fact: string;
  category: SpaceFactCategory;
  route: string;
  routeLabel: string;
}

export const SPACE_FACTS: readonly SpaceFact[] = [
  {
    id: 1,
    title: 'Chandrayaan-1 Discovered Lunar Water',
    fact: 'In 2009, India’s Chandrayaan-1 spacecraft used NASA’s Moon Mineralogy Mapper and its own Moon Impact Probe to detect widespread water and hydroxyl molecules across the lunar surface. That breakthrough overturned decades of belief that the Moon was completely bone-dry.',
    category: 'ISRO',
    route: ROUTES.missions,
    routeLabel: 'Space Missions',
  },
  {
    id: 2,
    title: 'A Day on Venus Outlasts Its Year',
    fact: 'Venus spins backward on its axis so slowly that one full sidereal rotation takes 243 Earth days, while a complete orbit around the Sun takes only 225 Earth days. Because of this retrograde spin, the Sun rises in the west and sets in the east on Venus.',
    category: 'Solar System',
    route: ROUTES.solarSystem3D,
    routeLabel: '3D Solar System',
  },
  {
    id: 3,
    title: 'Chandrayaan-3 Made Lunar South Pole History',
    fact: 'On August 23, 2023, ISRO’s Vikram lander touched down near the lunar south pole at 69.37° S, making India the first nation to achieve a soft landing in that rugged region. Its Pragyan rover subsequently confirmed the presence of sulfur, oxygen, and trace metals in the polar soil.',
    category: 'ISRO',
    route: ROUTES.missions,
    routeLabel: 'ISRO Missions',
  },
  {
    id: 4,
    title: 'Neutron Stars Pack Suns Into City-Sized Spheres',
    fact: 'Formed when massive stars collapse in core-collapse supernovae, neutron stars squeeze more than the Sun’s mass into a sphere roughly 20 kilometers wide. A single teaspoon of neutron star matter would weigh around a billion metric tons on Earth.',
    category: 'Deep Universe',
    route: ROUTES.celestialBodies,
    routeLabel: 'Celestial Bodies',
  },
  {
    id: 5,
    title: 'Time Slows Dramatically Near a Black Hole',
    fact: 'According to Einstein’s general relativity, intense gravitational fields bend not only space but also the passage of time. To a distant observer, a clock falling toward a black hole’s event horizon appears to tick slower and slower until it seemingly freezes at the boundary.',
    category: 'Black Holes',
    route: ROUTES.topic('black-holes-relativity'),
    routeLabel: 'Black Holes & Relativity',
  },
  {
    id: 6,
    title: 'ISS Astronauts Witness 16 Sunrises Daily',
    fact: 'Orbiting roughly 400 kilometers above Earth at about 7.66 kilometers per second, the International Space Station completes one lap around our planet every 90 minutes. That rapid orbital period gives crew members 16 sunrises and 16 sunsets every 24 hours.',
    category: 'Human Spaceflight',
    route: ROUTES.issLive,
    routeLabel: 'ISS Live Tracker',
  },
  {
    id: 7,
    title: 'Mangalyaan Reached Mars on India’s First Try',
    fact: 'Launched in November 2013, ISRO’s Mars Orbiter Mission entered Martian orbit on September 24, 2014, making India the first country to succeed at Mars on its maiden attempt. Built for roughly $74 million, the probe operated for nearly eight years—far beyond its planned six-month life.',
    category: 'ISRO',
    route: ROUTES.missions,
    routeLabel: 'ISRO Missions',
  },
  {
    id: 8,
    title: 'The Observable Universe Is 93 Billion Light-Years Wide',
    fact: 'Even though the universe is about 13.8 billion years old, the most distant light we can see today was emitted by regions that have since expanded to roughly 46.5 billion light-years away in every direction. Cosmic expansion stretches the space between galaxies faster than light over vast distances without violating relativity.',
    category: 'Cosmology',
    route: ROUTES.universeOrigin,
    routeLabel: 'Origin of the Universe',
  },
  {
    id: 9,
    title: 'Saturn’s Average Density Is Less Than Water',
    fact: 'Because Saturn is composed predominantly of hydrogen and helium gas, its mean density is only 0.687 grams per cubic centimeter—lower than liquid water’s 1.0 g/cm³. It is the only planet in our Solar System with a bulk density below that of water.',
    category: 'Solar System',
    route: ROUTES.topic('saturn-ring-dynamics'),
    routeLabel: 'Gas & Ice Giants',
  },
  {
    id: 10,
    title: 'Molten Iron Rains Across Exoplanet WASP-76b',
    fact: 'WASP-76b is an ultra-hot, tidally locked gas giant whose permanent dayside exceeds 2,400 °C—hot enough to vaporize iron atoms into its atmosphere. Fierce winds carry that metallic vapor to the cooler nightside, where it condenses and falls as liquid iron rain.',
    category: 'Exoplanets',
    route: ROUTES.topic('exoplanets-habitability'),
    routeLabel: 'Exoplanets & Atmospheres',
  },
  {
    id: 11,
    title: 'Aditya-L1 Watches the Sun Without Eclipses',
    fact: 'India’s first dedicated solar observatory, Aditya-L1, orbits the Sun–Earth L1 Lagrange point about 1.5 million kilometers from Earth. From that gravitationally balanced vantage point, its seven instruments observe the solar corona, chromosphere, and solar wind continuously without Earth ever blocking the view.',
    category: 'ISRO',
    route: ROUTES.missions,
    routeLabel: 'ISRO Missions',
  },
  {
    id: 12,
    title: 'Astronauts Grow Temporarily Taller in Space',
    fact: 'Without Earth’s gravity compressing the cartilage discs between their vertebrae, astronauts aboard orbital spacecraft lengthen by roughly 3 to 5 centimeters during long missions. Once they return to Earth, gravity gradually compresses their spines back to normal height.',
    category: 'Human Spaceflight',
    route: ROUTES.topic('international-space-station'),
    routeLabel: 'Orbital Laboratories',
  },
  {
    id: 13,
    title: 'The Moon Drifts Away by 3.8 Centimeters Every Year',
    fact: 'Laser pulses bounced off retroreflectors left on the Moon by Apollo astronauts and Lunokhod rovers show our natural satellite is receding at about 3.8 centimeters per year. This gradual drift is driven by tidal friction between Earth’s oceans and the Moon’s gravity, which also slowly lengthens Earth’s day.',
    category: 'Solar System',
    route: ROUTES.moonPhase,
    routeLabel: 'Moon Phase Live',
  },
  {
    id: 14,
    title: 'James Webb Operates Colder Than Liquid Nitrogen',
    fact: 'To detect faint infrared glow from the earliest galaxies, the James Webb Space Telescope shields its golden beryllium mirror behind a five-layer tennis-court-sized sunshield. Its cryogenic instruments run near 40 Kelvin (-233 °C), while MIRI is actively chilled down to below 7 Kelvin.',
    category: 'Observatories',
    route: ROUTES.topic('webb-infrared-observatory'),
    routeLabel: 'Webb Infrared Telescope',
  },
  {
    id: 15,
    title: 'Every Black Hole Has a Photon Sphere',
    fact: 'At 1.5 times the Schwarzschild radius of a non-rotating black hole lies the photon sphere, where gravity is strong enough to bend light rays into unstable circular orbits. Photons grazing this zone create the bright, razor-thin light ring visible around a black hole’s shadow.',
    category: 'Black Holes',
    route: ROUTES.topic('black-holes-relativity'),
    routeLabel: 'Black Holes & Relativity',
  },
  {
    id: 16,
    title: 'TRAPPIST-1 Hosts Seven Earth-Sized Worlds',
    fact: 'Just 40 light-years away, the ultracool red dwarf star TRAPPIST-1 is orbited by seven tightly packed terrestrial exoplanets, all roughly Earth’s size. The entire planetary system would fit comfortably well inside Mercury’s orbit around our Sun.',
    category: 'Exoplanets',
    route: ROUTES.topic('exoplanets-habitability'),
    routeLabel: 'Exoplanets & Atmospheres',
  },
  {
    id: 17,
    title: 'Dark Matter and Dark Energy Make Up 95% of Reality',
    fact: 'Measurements of the Cosmic Microwave Background and distant supernovae reveal that ordinary atoms—stars, planets, gas, and humans—account for barely 5% of the universe’s energy budget. About 27% is invisible dark matter and roughly 68% is dark energy driving accelerated cosmic expansion.',
    category: 'Cosmology',
    route: ROUTES.topic('cosmology-dark-matter'),
    routeLabel: 'Cosmology & Dark Matter',
  },
  {
    id: 18,
    title: 'Olympus Mons Towers Nearly Three Everests High',
    fact: 'Rising about 21.9 kilometers above Mars’s mean datum and spanning roughly 600 kilometers across, Olympus Mons is the tallest known planetary volcano in the Solar System. It grew so enormous because Mars lacks moving tectonic plates, allowing lava to pile up in one spot for billions of years.',
    category: 'Solar System',
    route: ROUTES.topic('inner-rocky-worlds'),
    routeLabel: 'Inner Rocky Worlds',
  },
  {
    id: 19,
    title: 'Voyager 1 Has Crossed Into Interstellar Space',
    fact: 'Launched in 1977, NASA’s Voyager 1 crossed the heliopause in 2012 to become the first human-made object to enter interstellar space. Now more than 24 billion kilometers away, radio signals traveling at light speed take over 22 hours each way to reach it from Earth.',
    category: 'Human Spaceflight',
    route: ROUTES.topic('voyager-interstellar'),
    routeLabel: 'Voyager Interstellar',
  },
  {
    id: 20,
    title: 'Europa Hides More Liquid Water Than All of Earth',
    fact: 'Beneath Jupiter moon Europa’s cracked ice shell—estimated to be 15 to 25 kilometers thick—lies a global saltwater ocean up to 100 kilometers deep. Tidal flexing from Jupiter’s gravity warms its interior, keeping roughly twice the volume of Earth’s oceans liquid.',
    category: 'Solar System',
    route: ROUTES.topic('europa-clipper'),
    routeLabel: 'Europa Clipper',
  },
  {
    id: 21,
    title: 'Parker Solar Probe Is the Fastest Human-Made Object',
    fact: 'Using repeated gravity assists from Venus to dive closer to the Sun, NASA’s Parker Solar Probe reaches speeds near 692,000 kilometers per hour at perihelion. At that pace, you could fly from New Delhi to New York in barely one minute.',
    category: 'Solar System',
    route: ROUTES.topic('parker-solar-probe'),
    routeLabel: 'Parker Solar Probe',
  },
  {
    id: 22,
    title: 'ISRO Launched 104 Satellites on a Single Rocket',
    fact: 'On February 15, 2017, ISRO’s PSLV-C37 deployed India’s Cartosat-2D alongside 103 nanosatellites from six countries in a single orbital launch. The precision choreography ejected satellites seconds apart along slightly staggered velocities so none would collide in orbit.',
    category: 'ISRO',
    route: ROUTES.missions,
    routeLabel: 'ISRO Missions',
  },
  {
    id: 23,
    title: 'Event Horizon Telescope Turned Earth Into One Dish',
    fact: 'To capture the first direct images of the supermassive black holes M87* and Sagittarius A*, astronomers synchronized radio observatories across Antarctica, Chile, Hawaii, Europe, and North America using atomic clocks. This Very Long Baseline Interferometry technique achieved angular resolution sharp enough to spot an orange on the Moon.',
    category: 'Observatories',
    route: ROUTES.topic('event-horizon-array'),
    routeLabel: 'Very Long Baseline Arrays',
  },
  {
    id: 24,
    title: 'Titan Has Rivers, Lakes, and Rain of Liquid Methane',
    fact: 'Saturn’s largest moon, Titan, is the only world besides Earth known to have stable liquid pools on its surface and an active rain cycle. At its frigid -179 °C surface temperature, water ice acts like bedrock while liquid methane and ethane carve rivers and fill polar seas.',
    category: 'Solar System',
    route: ROUTES.topic('cassini-huygens'),
    routeLabel: 'Cassini–Huygens Mission',
  },
  {
    id: 25,
    title: 'Cosmic Microwave Background Is the Oldest Light',
    fact: 'About 380,000 years after the Big Bang, the expanding universe cooled enough for electrons and protons to combine into neutral hydrogen atoms, letting light travel freely for the first time. Today that ancient glow fills every direction of the sky, redshifted by cosmic expansion down to a chilly 2.725 Kelvin.',
    category: 'Cosmology',
    route: ROUTES.universeOrigin,
    routeLabel: 'Origin of the Universe',
  },
  {
    id: 26,
    title: 'Uranus Rolls Around the Sun on Its Side',
    fact: 'Unlike every other major planet, Uranus has an extreme axial tilt of nearly 98 degrees, likely caused by one or more giant protoplanetary collisions early in Solar System history. As a result, each pole experiences roughly 42 Earth years of continuous sunlight followed by 42 years of darkness.',
    category: 'Solar System',
    route: ROUTES.solarSystem3D,
    routeLabel: '3D Solar System',
  },
  {
    id: 27,
    title: 'Gravitational Waves Stretch Space Less Than a Proton',
    fact: 'When LIGO first detected gravitational waves from two merging black holes 1.3 billion light-years away in 2015, the spacetime ripple changed the length of its 4-kilometer laser arms by less than one-thousandth the width of a proton. That discovery opened an entirely new non-light window onto the dark universe.',
    category: 'Black Holes',
    route: ROUTES.topic('black-holes-relativity'),
    routeLabel: 'Black Holes & Relativity',
  },
  {
    id: 28,
    title: 'The ISS Recycles Around 98% of Its Water',
    fact: 'Because launching every kilogram of water to orbit is expensive, the International Space Station’s Environmental Control and Life Support System reclaims moisture from cabin humidity, sweat, and urine. Its multi-stage filtration produces drinking water purer than most municipal tap systems on Earth.',
    category: 'Human Spaceflight',
    route: ROUTES.topic('spacesuits-life-support'),
    routeLabel: 'Life Support & EVA Suits',
  },
  {
    id: 29,
    title: 'Gaia Mapped Over 1.8 Billion Milky Way Stars',
    fact: 'Stationed at the Sun–Earth L2 point, ESA’s Gaia spacecraft measured precise positions, distances, and motions for more than 1.8 billion stars across our galaxy. Its 3D star catalog revealed ancient galactic mergers, hidden stellar streams, and thousands of asteroid orbits.',
    category: 'Observatories',
    route: ROUTES.topic('gaia-astrometry-mission'),
    routeLabel: 'Gaia Star Cartographer',
  },
  {
    id: 30,
    title: 'Proxima Centauri b Orbits Our Nearest Stellar Neighbor',
    fact: 'Just 4.24 light-years away, the rocky exoplanet Proxima Centauri b circles inside its red dwarf host star’s temperate zone every 11.2 Earth days. Whether it retains a protective atmosphere against frequent stellar flares remains one of astrobiology’s biggest open questions.',
    category: 'Exoplanets',
    route: ROUTES.topic('exoplanets-habitability'),
    routeLabel: 'Exoplanets & Atmospheres',
  },
  {
    id: 31,
    title: 'Enceladus Sprays Its Subsurface Ocean Into Space',
    fact: 'Through warm "tiger stripe" fissures at its south pole, Saturn’s tiny icy moon Enceladus vents towering plumes of water vapor, salts, molecular hydrogen, and organic compounds. Those geysers continuously feed Saturn’s tenuous E ring and hint at hydrothermal vents on the moon’s seafloor.',
    category: 'Solar System',
    route: ROUTES.topic('ocean-worlds'),
    routeLabel: 'Moons & Ocean Worlds',
  },
  {
    id: 32,
    title: 'AstroSat Observes Five Cosmic Wavelengths at Once',
    fact: 'Launched by ISRO in 2015, AstroSat is India’s first dedicated multi-wavelength space telescope, capable of watching black holes, neutron stars, and distant galaxies simultaneously in visible, ultraviolet, and X-ray bands. It has detected extreme-ultraviolet light from galaxies more than 9 billion light-years away.',
    category: 'ISRO',
    route: ROUTES.missions,
    routeLabel: 'ISRO Missions',
  },
  {
    id: 33,
    title: 'Pulsars Keep Time Like Cosmic Atomic Clocks',
    fact: 'Millisecond pulsars are rapidly spinning magnetized neutron stars that sweep twin beams of radio waves across space up to 716 times per second. Their rotational ticks are so extraordinarily steady that astronomers use arrays of pulsars to detect low-frequency gravitational waves rippling across the Milky Way.',
    category: 'Deep Universe',
    route: ROUTES.celestialBodies,
    routeLabel: 'Celestial Bodies',
  },
  {
    id: 34,
    title: 'Pluto’s Heart Is a Convecting Nitrogen Glacier',
    fact: 'When New Horizons flew past Pluto in 2015, it revealed Sputnik Planitia—a 1,000-kilometer-wide basin filled with solid nitrogen, methane, and carbon monoxide ice. Gentle internal warmth makes this glacier slowly churn in polygonal convection cells, erasing impact craters every few million years.',
    category: 'Solar System',
    route: ROUTES.topic('new-horizons-kuiper'),
    routeLabel: 'New Horizons & Pluto',
  },
  {
    id: 35,
    title: 'Black Holes Slowly Evaporate via Hawking Radiation',
    fact: 'Combining quantum field theory with general relativity, Stephen Hawking showed that quantum fluctuations near an event horizon allow black holes to emit faint thermal radiation and gradually lose mass. For stellar-mass black holes this takes far longer than the current age of the universe—over 10⁶⁷ years.',
    category: 'Black Holes',
    route: ROUTES.topic('black-holes-relativity'),
    routeLabel: 'Black Holes & Relativity',
  },
  {
    id: 36,
    title: 'Andromeda and the Milky Way Will Merge',
    fact: 'Approaching each other at roughly 110 kilometers per second, our Milky Way and the neighboring Andromeda Galaxy are expected to collide and coalesce in about 4.5 billion years. Because distances between stars are vast, almost no individual stars will actually crash into one another during the merger.',
    category: 'Deep Universe',
    route: ROUTES.category('deep-universe'),
    routeLabel: 'Deep Universe',
  },
  {
    id: 37,
    title: 'Sunlight Takes About 8 Minutes and 20 Seconds to Reach Us',
    fact: 'Because Earth orbits roughly 150 million kilometers from the Sun and light travels at 299,792 kilometers per second, every glance at daylight shows the Sun as it looked over eight minutes ago. Looking at distant galaxies pushes this "lookback time" back billions of years.',
    category: 'Cosmology',
    route: ROUTES.skyTonight,
    routeLabel: 'Sky Tonight',
  },
  {
    id: 38,
    title: 'Gaganyaan Aims to Launch Indian Astronauts to Orbit',
    fact: 'ISRO’s Gaganyaan program is engineered to carry a crew of Indian astronauts (Gaganyatris) to a 400-kilometer low Earth orbit aboard a human-rated LVM3 rocket and return them safely to the ocean. Once completed, India will become only the fourth nation to achieve independent human spaceflight.',
    category: 'ISRO',
    route: ROUTES.missions,
    routeLabel: 'ISRO Missions',
  },
  {
    id: 39,
    title: 'Hubble’s Deep Field Found 10,000 Galaxies in a Pinpoint',
    fact: 'By staring at an apparently empty patch of sky only one-tenth the diameter of the full Moon for nearly 11 days of combined exposure, the Hubble Ultra Deep Field revealed roughly 10,000 galaxies. Some of those galaxies shone when the universe was less than a billion years old.',
    category: 'Observatories',
    route: ROUTES.topic('hubble-ultraviolet-archive'),
    routeLabel: 'Hubble Legacy Archive',
  },
  {
    id: 40,
    title: 'HD 189733b Is Swept by Supersonic Glass Winds',
    fact: 'The deep cobalt-blue color of the gas giant exoplanet HD 189733b does not come from oceans, but from high-altitude clouds laced with silicate particles. Screaming winds near 8,700 kilometers per hour whip condensed molten glass sideways through its scorching atmosphere.',
    category: 'Exoplanets',
    route: ROUTES.topic('exoplanets-habitability'),
    routeLabel: 'Exoplanets & Atmospheres',
  },
  {
    id: 41,
    title: 'Jupiter Shields—and Sometimes Steers—Inner Asteroids',
    fact: 'Holding more than twice the mass of all other Solar System planets combined, Jupiter dominates gravitational dynamics across the asteroid belt. Its massive gravity deflects many long-period comets outward while sculpting orbital resonances like the Kirkwood gaps.',
    category: 'Solar System',
    route: ROUTES.topic('asteroids-comets'),
    routeLabel: 'Asteroids & Comets',
  },
  {
    id: 42,
    title: 'Yuri Gagarin Orbited Earth in Just 108 Minutes',
    fact: 'On April 12, 1961, cosmonaut Yuri Gagarin lifted off aboard Vostok 1 to complete humanity’s first orbital spaceflight in 108 minutes, reaching an apogee of 327 kilometers. His flight proved humans could survive launch acceleration, weightlessness, and atmospheric reentry.',
    category: 'Human Spaceflight',
    route: ROUTES.timeline,
    routeLabel: 'Space Timeline',
  },
  {
    id: 43,
    title: 'Star S2 Whips Past Sagittarius A* at 2.5% Light Speed',
    fact: 'Every 16 years, the massive blue star S2 swings within 120 astronomical units of Sagittarius A*, the 4-million-solar-mass black hole at the Milky Way’s center. At closest approach it accelerates past 7,600 kilometers per second, displaying measurable relativistic redshift predicted by Einstein.',
    category: 'Black Holes',
    route: ROUTES.topic('black-holes-relativity'),
    routeLabel: 'Black Holes & Relativity',
  },
  {
    id: 44,
    title: 'Rogue Planets Drift Alone Between the Stars',
    fact: 'Not every planet orbits a star—astronomers using gravitational microlensing and infrared surveys have identified free-floating worlds ejected from young planetary systems or formed directly from collapsing gas clouds. Billions of these dark nomad planets may wander our galaxy.',
    category: 'Exoplanets',
    route: ROUTES.celestialBodies,
    routeLabel: 'Celestial Bodies',
  },
  {
    id: 45,
    title: 'Mercury Has a 3:2 Spin-Orbit Resonance',
    fact: 'Rather than keeping one face permanently locked to the Sun, Mercury spins exactly three times on its axis for every two orbits it completes. That unusual rhythm stretches a single solar day on Mercury—from one sunrise to the next—to 176 Earth days, twice as long as its 88-day year.',
    category: 'Solar System',
    route: ROUTES.topic('inner-rocky-worlds'),
    routeLabel: 'Inner Rocky Worlds',
  },
  {
    id: 46,
    title: 'The Sun Contains 99.86% of the Solar System’s Mass',
    fact: 'Almost the entire mass of our Solar System resides inside the Sun, powered by nuclear fusion converting roughly 600 million metric tons of hydrogen into helium every second. All eight planets, hundreds of moons, and millions of asteroids together account for just 0.14%.',
    category: 'Solar System',
    route: ROUTES.solarSystem3D,
    routeLabel: '3D Solar System',
  },
  {
    id: 47,
    title: 'Chandra Sees Superheated Gas Between Galaxies',
    fact: 'NASA’s Chandra X-Ray Observatory resolves high-energy X-rays emitted by gas heated to tens of millions of degrees around colliding galaxy clusters and supernova remnants. Its observations of the Bullet Cluster provided landmark direct evidence separating dark matter from ordinary hot gas.',
    category: 'Observatories',
    route: ROUTES.topic('chandra-xray-universe'),
    routeLabel: 'Chandra X-Ray Observatory',
  },
  {
    id: 48,
    title: 'Spacewalking Suits Are Miniature One-Person Spacecraft',
    fact: 'An Extravehicular Mobility Unit supplies pressurized pure oxygen, scrubs carbon dioxide, circulates chilled water through roughly 90 meters of tubing, and shields astronauts from micrometeoroids and temperature swings from -120 °C to +120 °C. On Earth it weighs over 120 kilograms, yet floats effortlessly in orbit.',
    category: 'Human Spaceflight',
    route: ROUTES.topic('spacesuits-life-support'),
    routeLabel: 'Life Support & EVA Suits',
  },
  {
    id: 49,
    title: 'Most Hydrogen and Helium Formed in the First 3 Minutes',
    fact: 'During Big Bang nucleosynthesis—between roughly 10 seconds and 20 minutes after the cosmos began—nuclear reactions fused protons and neutrons into almost all the universe’s helium and deuterium. Heavier elements like carbon, oxygen, and iron were forged much later inside stars and stellar explosions.',
    category: 'Cosmology',
    route: ROUTES.universeOrigin,
    routeLabel: 'Origin of the Universe',
  },
  {
    id: 50,
    title: 'Magnetars Possess the Strongest Known Magnetic Fields',
    fact: 'A rare class of young neutron stars called magnetars generates magnetic fields up to a quadrillion times stronger than Earth’s—powerful enough to distort the electron clouds of atoms into thin needles. Starquakes in a magnetar’s crust can unleash brief gamma-ray flares bright enough to affect Earth’s ionosphere from thousands of light-years away.',
    category: 'Deep Universe',
    route: ROUTES.celestialBodies,
    routeLabel: 'Celestial Bodies',
  },
  {
    id: 51,
    title: 'Apollo 11 Landed With Seconds of Hover Fuel Left',
    fact: 'When Neil Armstrong took manual control of the Eagle lunar module to steer past a boulder-strewn crater in July 1969, touchdown occurred with roughly 25 seconds of descent propellant remaining before abort. Six Apollo missions ultimately returned 382 kilograms of lunar rocks and core samples.',
    category: 'Human Spaceflight',
    route: ROUTES.topic('apollo-crewed-moonwalks'),
    routeLabel: 'Apollo Moonwalks',
  },
  {
    id: 52,
    title: 'Pillars of Creation Span Nearly Five Light-Years',
    fact: 'Inside the Eagle Nebula 6,500 light-years away, towering columns of cool molecular hydrogen and cosmic dust shelter embryonic protostars from fierce ultraviolet radiation. Even the tallest pillar stretches roughly four to five light-years from base to tip—wider than the gap from our Sun to Proxima Centauri.',
    category: 'Deep Universe',
    route: ROUTES.topic('nebulae-star-formation'),
    routeLabel: 'Nebulae & Star Nurseries',
  },
  {
    id: 53,
    title: '51 Pegasi b Transformed Planetary Science in 1995',
    fact: 'The discovery of 51 Pegasi b—a Jupiter-sized world whipping around a Sun-like star every 4.2 days—earned Michel Mayor and Didier Queloz the 2019 Nobel Prize in Physics. Finding a "hot Jupiter" so close to its star proved giant planets can migrate inward dramatically after forming.',
    category: 'Exoplanets',
    route: ROUTES.topic('exoplanets-habitability'),
    routeLabel: 'Exoplanets & Atmospheres',
  },
  {
    id: 54,
    title: 'Euclid Maps Ten Billion Years of Cosmic Expansion',
    fact: 'Operating from the Sun–Earth L2 Lagrange point, ESA’s Euclid space telescope surveys over a third of the sky in visible and near-infrared light. By measuring tiny gravitational lensing distortions across billions of galaxies, it charts how dark matter filaments and dark energy evolved across cosmic history.',
    category: 'Observatories',
    route: ROUTES.topic('euclid-dark-universe'),
    routeLabel: 'Euclid Survey',
  },
  {
    id: 55,
    title: 'ISRO’s XPoSat Studies Polarized X-Rays From Black Holes',
    fact: 'Launched on January 1, 2024, ISRO’s X-Ray Polarimeter Satellite (XPoSat) is only the world’s second dedicated X-ray polarimetry mission. By measuring how X-rays emitted near black holes and pulsars are polarized, it probes the geometry of extreme accretion disks and magnetic fields.',
    category: 'ISRO',
    route: ROUTES.missions,
    routeLabel: 'ISRO Missions',
  },
  {
    id: 56,
    title: 'Saturn’s Rings Are Razor-Thin Despite Spanning 282,000 km',
    fact: 'Saturn’s iconic main ring system stretches wider than two-thirds the distance from Earth to the Moon, yet averages only 10 to 30 meters thick in most regions. Scaled down to the width of a sheet of paper, Saturn’s rings would be thousands of times thinner than the paper itself.',
    category: 'Solar System',
    route: ROUTES.topic('saturn-ring-dynamics'),
    routeLabel: 'Gas & Ice Giants',
  },
  {
    id: 57,
    title: 'Quasars Outshine Entire Galaxies From a Tiny Core',
    fact: 'Powered by supermassive black holes devouring swirling disks of gas in the early universe, quasars can radiate thousands of times more energy than the entire Milky Way from a region roughly the size of our Solar System. Their brilliance makes them beacons for studying intergalactic gas billions of light-years away.',
    category: 'Black Holes',
    route: ROUTES.celestialBodies,
    routeLabel: 'Celestial Bodies',
  },
  {
    id: 58,
    title: 'Galaxies Sit Along a Giant Cosmic Web',
    fact: 'On scales of hundreds of millions of light-years, galaxies are not scattered evenly—they trace luminous filaments wrapped around vast, nearly empty cosmic voids. Gravity amplified tiny quantum ripples from the infant universe into this foam-like supercluster architecture.',
    category: 'Cosmology',
    route: ROUTES.topic('cosmology-dark-matter'),
    routeLabel: 'Cosmology & Dark Matter',
  },
  {
    id: 59,
    title: 'Meteor Showers Happen When Earth Crosses Comet Trails',
    fact: 'Annual spectacles like the Perseids and Geminids occur as Earth sweeps through dusty debris ribbons shed by comets and active asteroids. Most bright shooting stars are caused by dust grains no bigger than a grain of sand vaporizing at 30 to 70 kilometers per second high in the mesosphere.',
    category: 'Solar System',
    route: ROUTES.skyTonight,
    routeLabel: 'Sky Tonight',
  },
  {
    id: 60,
    title: 'Webb Detected Carbon Dioxide on an Exoplanet for the First Time',
    fact: 'In 2022, the James Webb Space Telescope analyzed starlight filtering through the atmosphere of Saturn-mass exoplanet WASP-39 b, delivering the first unambiguous detection of carbon dioxide outside our Solar System. The same transmission spectroscopy also revealed sulfur dioxide created by starlight-driven photochemistry.',
    category: 'Exoplanets',
    route: ROUTES.topic('webb-infrared-observatory'),
    routeLabel: 'Webb Infrared Telescope',
  },
  {
    id: 61,
    title: 'Lunar Gateway Will Orbit in a Near-Rectilinear Halo',
    fact: 'Rather than circling close to the Moon’s equator like Apollo, NASA and international partners plan to place the Lunar Gateway station in a looping seven-day Near-Rectilinear Halo Orbit. That fuel-efficient path sweeps within 3,000 kilometers of the lunar north pole and offers uninterrupted communications with Earth.',
    category: 'Human Spaceflight',
    route: ROUTES.topic('lunar-gateway-habitat'),
    routeLabel: 'Lunar Gateway Habitat',
  },
  {
    id: 62,
    title: 'Perseverance Has Cached Martian Rock Cores for Earth Return',
    fact: 'Exploring an ancient river delta inside Mars’s Jezero Crater, NASA’s Perseverance rover has drilled and hermetically sealed dozens of chalk-sized rock and regolith cores inside titanium tubes. Scientists hope future sample-return missions will bring these pristine specimens to Earth laboratories to search for ancient biosignatures.',
    category: 'Solar System',
    route: ROUTES.topic('mars-sample-return'),
    routeLabel: 'Mars Sample Return',
  },
  {
    id: 63,
    title: 'Constellations Are Perspective Illusions in 3D Space',
    fact: 'Stars that appear side by side in familiar constellations like Orion or the Big Dipper are rarely physically near one another. Some lie just dozens of light-years from Earth while neighboring stars in the same pattern sit hundreds or thousands of light-years farther behind.',
    category: 'Deep Universe',
    route: ROUTES.starMap,
    routeLabel: 'Interactive Star Map',
  },
  {
    id: 64,
    title: 'Every Gold Atom Traces Back to Extreme Cosmic Collisions',
    fact: 'Elements heavier than iron—including gold, platinum, and uranium—require intense bursts of neutrons to form via rapid neutron capture (the r-process). Observations of kilonova GW170817 confirmed that colliding neutron stars forge Earth-masses of precious heavy elements in a single cataclysmic flash.',
    category: 'Cosmology',
    route: ROUTES.explore,
    routeLabel: 'Explore Space Atlas',
  },
];

/**
 * Returns a stable local calendar key (YYYY-MM-DD) based on the user's device timezone.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes the local 1-based day of year (1–366) in a DST-safe manner.
 */
export function getDayOfYear(date: Date = new Date()): number {
  const utcToday = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const utcYearStart = Date.UTC(date.getFullYear(), 0, 0);
  return Math.floor((utcToday - utcYearStart) / 86_400_000);
}

/**
 * Deterministically selects today's space science fact from the local calendar date.
 */
export function getFactOfTheDay(date: Date = new Date()): {
  fact: SpaceFact;
  dayOfYear: number;
  dateKey: string;
  formattedDate: string;
} {
  const dayOfYear = getDayOfYear(date);
  const index = (dayOfYear - 1) % SPACE_FACTS.length;
  const formattedDate = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);

  return {
    fact: SPACE_FACTS[index],
    dayOfYear,
    dateKey: getLocalDateKey(date),
    formattedDate,
  };
}
