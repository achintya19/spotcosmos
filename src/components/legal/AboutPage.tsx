import { ArrowRight } from 'lucide-react';
import { ROUTES } from '../../lib/routes';
import { InfoPageLayout } from './InfoPageLayout';

const ABOUT_SECTIONS = [
  { id: 'mission', label: 'Our Mission' },
  { id: 'what-we-build', label: 'What You Can Explore' },
  { id: 'editorial-standards', label: 'Editorial Standards' },
  { id: 'independence', label: 'Independence & Attribution' },
];

const CORE_ATLAS_AREAS = [
  {
    title: 'Indian & International Space Missions',
    description:
      'Filterable dossiers covering ISRO milestones—Chandrayaan 1–4, Mangalyaan, Aditya-L1, and Gaganyaan—alongside NASA, ESA, JAXA, and deep-space missions.',
    href: ROUTES.missions,
    cta: 'Browse Missions',
  },
  {
    title: 'Stargazing & Live Sky Tools',
    description:
      'Local Sky Tonight darkness planner with 24-hour time scrubbing, interactive star map, real-time ISS orbital tracker, and shaded lunar phase calendar.',
    href: ROUTES.skyTonight,
    cta: 'Open Sky Tonight',
  },
  {
    title: '3D Solar System & Celestial Atlas',
    description:
      'Interactive 3D orbital model of our Solar System, field guide to celestial bodies, origin-of-the-universe theories, and curated deep-universe essays.',
    href: ROUTES.solarSystem3D,
    cta: 'Launch 3D Solar System',
  },
  {
    title: 'Junior Space Club & Daily Science',
    description:
      'Illustrated comics and quizzes crafted for school students alongside a rotating Space Science Fact of the Day accessible from every page.',
    href: ROUTES.spaceClub,
    cta: 'Visit Space Club',
  },
];

export function AboutPage() {
  return (
    <InfoPageLayout
      currentPage="about"
      eyebrow="About Us"
      title="About SpotCosmos"
      subtitle="An independent space exploration, astronomy, and planetary science atlas built to make the universe clear, visual, and scientifically grounded for learners and skywatchers everywhere."
      lastUpdated="December 2026"
      sections={ABOUT_SECTIONS}
    >
      <section
        id="mission"
        className="scroll-mt-24 cosmic-card-glow p-5 sm:p-7 space-y-4"
      >
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141A3B]">
          Our Mission
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos (<span className="font-semibold text-[#D91B8C]">spotcosmos.com</span>) exists to
          bridge the gap between dense astrophysics papers and shallow space trivia. Whether you are
          a student preparing a science project, an amateur astronomer checking tonight’s sky, or a
          spaceflight enthusiast following lunar and planetary launches, our goal is to present
          verified cosmic knowledge in an intuitive, fast, and distraction-free environment.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Every interactive feature on SpotCosmos—from our 3D Solar System and local twilight sky
          calculator to our Indian (ISRO) and global mission catalogs—is engineered to run cleanly in
          modern desktop and mobile browsers without requiring accounts, subscriptions, or paywalls.
        </p>
      </section>

      <section id="what-we-build" className="scroll-mt-24 space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
          What You Can Explore
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {CORE_ATLAS_AREAS.map((area) => (
            <div
              key={area.title}
              className="cosmic-card card-interactive p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#141A3B]">
                  {area.title}
                  <span aria-hidden="true" className="text-[#D91B8C] ml-1">
                    ▸
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-[#4B556B] leading-relaxed">
                  {area.description}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <a href={area.href} className="cosmic-cta-magenta">
                  <span>{area.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        id="editorial-standards"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-4"
      >
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141A3B]">
          Editorial Standards &amp; Scientific Sources
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Accuracy matters in science communication. Mission timelines, planetary parameters,
          cosmological measurements, and daily space facts on SpotCosmos are compiled from publicly
          published documentation, peer-reviewed literature, and mission archives maintained by
          organizations including ISRO, NASA, ESA, JAXA, CSA, and major ground- and space-based
          observatories.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Because launch schedules, orbital elements, and scientific discoveries evolve continually,
          we review and update our mission entries and educational guides periodically. If you spot a
          factual error, outdated launch window, or unit discrepancy, please share it via our{' '}
          <a
            href={ROUTES.contact}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Contact page
          </a>{' '}
          so we can verify and correct it promptly.
        </p>
      </section>

      <section
        id="independence"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141A3B]">
          Independence &amp; Attribution
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos is an independent educational web publication. We are not affiliated with,
          sponsored by, or officially endorsed by ISRO, NASA, ESA, SpaceX, JAXA, or any other
          government or commercial aerospace agency. All space agency names, mission designations,
          and program titles remain the property of their respective organizations and are referenced
          solely for public educational reporting.
        </p>
      </section>
    </InfoPageLayout>
  );
}
