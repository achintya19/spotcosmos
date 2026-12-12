import { ROUTES } from '../../lib/routes';

export type MissionDropdownGroupId =
  | 'indian-isro'
  | 'international'
  | 'by-destination'
  | 'by-status';

export interface MissionDropdownSubTopic {
  id: string;
  label: string;
  summary: string;
  href: string;
}

export interface MissionDropdownGroup {
  id: MissionDropdownGroupId;
  label: string;
  description: string;
  viewAllLabel: string;
  viewAllHref: string;
  accent?: 'amber' | 'emerald';
  items: MissionDropdownSubTopic[];
}

export const MISSION_DROPDOWN_GROUPS: MissionDropdownGroup[] = [
  {
    id: 'indian-isro',
    label: 'Indian Missions (ISRO)',
    description:
      'Explore India’s major space achievements—from discovering water on the Moon and landing near the lunar South Pole to studying the Sun and preparing astronauts for orbit.',
    viewAllLabel: 'All ISRO missions',
    viewAllHref: `${ROUTES.missions}?program=indian`,
    accent: 'amber',
    items: [
      {
        id: 'isro-chandrayaan',
        label: 'Chandrayaan Series (1, 2, 3 & 4)',
        summary:
          'India’s Moon program: found water on the Moon, achieved the first lunar South Pole soft landing, and aims to bring lunar soil back to Earth.',
        href: `${ROUTES.missions}?program=indian&q=Chandrayaan`,
      },
      {
        id: 'isro-mars',
        label: 'Mangalyaan 1 & 2 (Mars)',
        summary:
          'India’s Mars missions: reached Martian orbit on the very first attempt in 2014, with a planned follow-up lander and rover.',
        href: `${ROUTES.missions}?program=indian&destination=mars`,
      },
      {
        id: 'isro-gaganyaan',
        label: 'Gaganyaan (Human Spaceflight)',
        summary:
          'India’s first crewed spacecraft program, designed to carry astronauts 400 km into Earth orbit after uncrewed test flights with robot Vyommitra.',
        href: `${ROUTES.missions}?mission=gaganyaan-program`,
      },
      {
        id: 'isro-aditya',
        label: 'Aditya-L1 Solar Observatory',
        summary:
          'India’s space-based Sun watcher parked 1.5 million km away, tracking solar flares and space weather 24/7 with zero Earth eclipses.',
        href: `${ROUTES.missions}?mission=aditya-l1`,
      },
      {
        id: 'isro-nisar',
        label: 'NISAR (NASA–ISRO Radar)',
        summary:
          'A joint NASA–ISRO radar satellite that scans Earth’s land and ice every 12 days to measure earthquakes, glacier melt, and forest changes.',
        href: `${ROUTES.missions}?mission=nisar-isro-nasa`,
      },
      {
        id: 'isro-upcoming',
        label: 'Shukrayaan-1 & BAS-1 Station',
        summary:
          'India’s next frontier: an orbiter to peer beneath Venus’s thick clouds and the first module of India’s own orbital space station.',
        href: `${ROUTES.missions}?program=indian&status=upcoming`,
      },
    ],
  },
  {
    id: 'international',
    label: 'International Missions',
    description:
      'Discover flagship missions led by NASA, ESA, JAXA, and CNSA—from returning humans to the Moon and flying helicopters on Mars to peering back to the first galaxies.',
    viewAllLabel: 'All international missions',
    viewAllHref: `${ROUTES.missions}?program=international`,
    items: [
      {
        id: 'intl-artemis',
        label: 'Artemis & Lunar Gateway',
        summary:
          'NASA’s return to the Moon: crewed lunar flybys, South Pole astronaut landings, and a new space station orbiting the Moon.',
        href: `${ROUTES.missions}?program=international&destination=moon`,
      },
      {
        id: 'intl-mars',
        label: 'Mars Rovers & Sample Return',
        summary:
          'Robotic explorers like Perseverance and Ingenuity searching ancient Martian riverbeds for past life and sealing rock samples for Earth.',
        href: `${ROUTES.missions}?program=international&destination=mars`,
      },
      {
        id: 'intl-telescopes',
        label: 'Space Telescopes (Webb, Roman, Hubble)',
        summary:
          'Giant orbiting telescopes capturing the earliest galaxies, mapping dark energy, and studying the skies of distant exoplanets.',
        href: `${ROUTES.missions}?program=international&q=Telescope`,
      },
      {
        id: 'intl-jupiter',
        label: 'Jupiter & Ocean Worlds (Clipper, JUICE)',
        summary:
          'Deep-space probes heading to Jupiter’s icy moons Europa and Ganymede to investigate hidden saltwater oceans beneath their frozen crusts.',
        href: `${ROUTES.missions}?program=international&q=Jupiter`,
      },
      {
        id: 'intl-stations',
        label: 'Space Stations (ISS & Tiangong)',
        summary:
          'Permanently staffed orbital laboratories circling 400 km above Earth where astronauts live, run zero-gravity experiments, and test future tech.',
        href: `${ROUTES.missions}?program=international&destination=earth-orbit`,
      },
      {
        id: 'intl-lunar-historic',
        label: 'Apollo 11, Chang’e 6 & SLIM',
        summary:
          'Landmark Moon achievements: humanity’s first Moonwalk, the first soil sample from the Moon’s far side, and Japan’s pinpoint landing.',
        href: `${ROUTES.missions}?program=international&destination=moon&status=completed`,
      },
    ],
  },
  {
    id: 'by-destination',
    label: 'By Destination',
    description:
      'Filter Indian and global spaceflights by where they travel—Earth orbit, the Moon, Mars, or the outer reaches of deep space.',
    viewAllLabel: 'Full flight manifest',
    viewAllHref: ROUTES.missions,
    items: [
      {
        id: 'dest-moon',
        label: 'Moon Missions',
        summary:
          'Past, active, and upcoming lunar orbiters, rovers, sample-return craft, and crewed landings at Earth’s nearest neighbor.',
        href: `${ROUTES.missions}?destination=moon`,
      },
      {
        id: 'dest-mars',
        label: 'Mars Missions',
        summary:
          'Orbiters, surface rovers, seismic landers, and sample-return missions uncovering Mars’s watery past and internal structure.',
        href: `${ROUTES.missions}?destination=mars`,
      },
      {
        id: 'dest-deep-space',
        label: 'Deep Space & Solar Probes',
        summary:
          'Spacecraft venturing near the Sun, out to Venus, Jupiter, Saturn, and beyond the Solar System into interstellar space.',
        href: `${ROUTES.missions}?destination=deep-space`,
      },
      {
        id: 'dest-earth-orbit',
        label: 'Earth Orbit & Stations',
        summary:
          'Crewed space stations, Earth-monitoring radar satellites, and astronaut flights operating a few hundred kilometers above our planet.',
        href: `${ROUTES.missions}?destination=earth-orbit`,
      },
    ],
  },
  {
    id: 'by-status',
    label: 'By Mission Status',
    description:
      'See which spacecraft are sending back live science today, which rockets are next on the launch pad, and which historic flights paved the way.',
    viewAllLabel: 'All mission statuses',
    viewAllHref: ROUTES.missions,
    items: [
      {
        id: 'status-active',
        label: 'Active Missions',
        summary:
          'Spacecraft currently operating right now—orbiting Earth, roving Mars, observing the Sun and early galaxies, and cruising through deep space.',
        href: `${ROUTES.missions}?status=active`,
      },
      {
        id: 'status-upcoming',
        label: 'Upcoming Launches',
        summary:
          'Next-generation missions preparing for liftoff, including Gaganyaan, Artemis II & III, Chandrayaan-4, BAS-1, and the Roman Telescope.',
        href: `${ROUTES.missions}?status=upcoming`,
      },
      {
        id: 'status-completed',
        label: 'Completed & Historic',
        summary:
          'Finished missions that made history—including Apollo 11, Chandrayaan-1 & 3, Mangalyaan, Cassini–Huygens, Chang’e 6, and SLIM.',
        href: `${ROUTES.missions}?status=completed`,
      },
    ],
  },
];

export const MOBILE_ISRO_LINKS: { label: string; href: string; highlighted?: boolean }[] = [
  { label: 'All ISRO', href: `${ROUTES.missions}?program=indian`, highlighted: true },
  { label: 'Chandrayaan 1–4', href: `${ROUTES.missions}?program=indian&q=Chandrayaan` },
  { label: 'Mangalyaan 1 & 2', href: `${ROUTES.missions}?program=indian&destination=mars` },
  { label: 'Gaganyaan', href: `${ROUTES.missions}?mission=gaganyaan-program` },
  { label: 'Aditya-L1', href: `${ROUTES.missions}?mission=aditya-l1` },
  { label: 'NISAR Radar', href: `${ROUTES.missions}?mission=nisar-isro-nasa` },
];

export const MOBILE_GLOBAL_MISSION_LINKS: { label: string; href: string; accent?: string }[] = [
  { label: 'All International', href: `${ROUTES.missions}?program=international` },
  { label: 'Moon Missions', href: `${ROUTES.missions}?destination=moon` },
  { label: 'Mars Missions', href: `${ROUTES.missions}?destination=mars` },
  { label: 'Deep Space', href: `${ROUTES.missions}?destination=deep-space` },
  { label: 'Earth Orbit', href: `${ROUTES.missions}?destination=earth-orbit` },
  { label: 'Upcoming Launches', href: `${ROUTES.missions}?status=upcoming`, accent: 'text-sky-300' },
];
