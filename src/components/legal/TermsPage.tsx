import { ROUTES } from '../../lib/routes';
import { InfoPageLayout } from './InfoPageLayout';

const TERMS_SECTIONS = [
  { id: 'acceptance', label: '1. Acceptance of Terms' },
  { id: 'educational-use', label: '2. Educational Purpose & Accuracy' },
  { id: 'affiliation', label: '3. No Official Agency Affiliation' },
  { id: 'intellectual-property', label: '4. Intellectual Property & Fair Use' },
  { id: 'acceptable-use', label: '5. Acceptable Use' },
  { id: 'third-party', label: '6. Third-Party Links & Advertising' },
  { id: 'liability', label: '7. Disclaimers & Limitation of Liability' },
  { id: 'changes', label: '8. Updates & Contact' },
];

export function TermsPage() {
  return (
    <InfoPageLayout
      currentPage="terms"
      eyebrow="Terms & Conditions"
      title="Terms and Conditions"
      subtitle="Clear, fair terms governing your use of SpotCosmos (spotcosmos.com), our interactive astronomy and space weather tools, and our educational spaceflight archives."
      lastUpdated="December 10, 2026"
      sections={TERMS_SECTIONS}
    >
      <section
        id="acceptance"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          1. Acceptance of Terms
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          By accessing or using{' '}
          <span className="font-semibold text-[#D91B8C]">https://spotcosmos.com</span> (“SpotCosmos”),
          you agree to be bound by these Terms and Conditions and our{' '}
          <a
            href={ROUTES.privacy}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Privacy Policy
          </a>
          . If you do not agree with these terms, please discontinue use of the website.
        </p>
      </section>

      <section
        id="educational-use"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3.5"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          2. Educational Purpose &amp; Scientific Accuracy
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          All articles, mission catalogs, launch windows, daily space science facts, 3D Solar System
          simulations, interactive star maps, ISS orbital projections, lunar phase displays, Sky
          Tonight calculations, and Space Weather tools (including Solar Flare Alerts &amp; X-Ray
          Flux monitors, Geomagnetic Storm Kp-index forecasts, and Aurora Visibility Maps) on
          SpotCosmos are provided strictly for general educational, informational, and recreational
          stargazing purposes.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          While we work carefully to verify scientific figures and connect to live public telemetry
          feeds, launch dates change frequently, upstream feeds may experience delays or outages,
          and in-browser astronomical and auroral models are simplified approximations. When an
          upstream public feed is temporarily unavailable or rate-limited, our trackers may display
          recently cached telemetry or clearly labeled illustrative fallback models so the interface
          remains usable.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos must <strong className="text-[#141A3B]">not</strong> be relied upon for
          aviation routing, maritime or GNSS/GPS navigation, power-grid or utility operations, HF
          radio emergency communications, satellite operations, safety-critical timing, telescope
          solar-pointing safety, or official space-weather alerts and warnings. For official space
          weather advisories, always consult the{' '}
          <a
            href="https://www.swpc.noaa.gov/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            NOAA Space Weather Prediction Center
          </a>{' '}
          or your national meteorological agency. Never look directly at the Sun without certified
          solar-viewing filters.
        </p>
      </section>

      <section
        id="affiliation"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          3. No Official Space Agency Affiliation
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos is an independent educational publication and is not affiliated with, endorsed
          by, or sponsored by NOAA, the U.S. National Weather Service (SWPC), ISRO, NASA, ESA, JAXA,
          CSA, SpaceX, or any other government or private aerospace or meteorological organization.
          All agency names, spacecraft designations, and trademarks belong to their respective
          owners and are referenced solely for educational identification and data attribution.
        </p>
      </section>

      <section
        id="intellectual-property"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3.5"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          4. Intellectual Property, Public Data &amp; Educational Use
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Except where third-party or public-domain materials are credited, the original written
          content, visual design, interactive software components, charts, 3D models, and curated
          educational guides on SpotCosmos are owned by SpotCosmos and protected under applicable
          copyright laws.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Live space weather telemetry displayed in our Solar Flare, Geomagnetic Storm, and Aurora
          trackers is sourced from U.S. Government public-domain scientific feeds provided by the{' '}
          <strong className="text-[#141A3B]">NOAA Space Weather Prediction Center (SWPC)</strong>,
          and live ISS orbital position data is sourced from the public{' '}
          <strong className="text-[#141A3B]">WhereTheISS.at</strong> telemetry API. Public-domain
          scientific data remains the property of the public domain and is attributed to its
          originating agencies.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Students, teachers, and individual learners are welcome to view, share links to, and cite
          brief excerpts from SpotCosmos for non-commercial educational use with attribution to{' '}
          <span className="font-semibold text-[#D91B8C]">spotcosmos.com</span>. Reproducing
          substantial portions of the site, mirroring pages, or redistributing our content for
          commercial resale without prior written permission is prohibited.
        </p>
      </section>

      <section
        id="acceptable-use"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          5. Acceptable Use
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          When accessing SpotCosmos, you agree not to:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4B556B] leading-relaxed">
          <li>
            Attempt to disrupt, overload, probe, or bypass security controls protecting our hosting
            infrastructure.
          </li>
          <li>
            Use automated scrapers or bots in a manner that degrades availability for human visitors
            or violates standard{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 text-[#8C115B]">
              robots.txt
            </code>{' '}
            directives.
          </li>
          <li>
            Misrepresent SpotCosmos content as official statements from any government space agency.
          </li>
        </ul>
      </section>

      <section
        id="third-party"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          6. Third-Party Links, Live Telemetry APIs &amp; Advertising
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos links to external educational websites, displays third-party advertisements via
          Google AdSense, and fetches live public telemetry feeds from third-party services
          including NOAA SWPC and WhereTheISS.at. Advertisements displayed on SpotCosmos are served
          by Google and its advertising partners and do not represent an endorsement by SpotCosmos.
          We do not control and cannot guarantee the uptime, latency, completeness, accuracy, or
          policies of third-party websites, advertisers, or external APIs. Accessing external links
          and relying on third-party feeds is at your own discretion.
        </p>
      </section>

      <section
        id="liability"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3.5"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          7. Disclaimers &amp; Limitation of Liability
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos is provided on an <strong className="text-[#141A3B]">“as is”</strong> and{' '}
          <strong className="text-[#141A3B]">“as available”</strong> basis without warranties of any
          kind, whether express or implied, including implied warranties of accuracy, completeness,
          fitness for a particular purpose, or uninterrupted availability.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          To the fullest extent permitted by applicable law, SpotCosmos and its contributors shall
          not be liable for any indirect, incidental, special, consequential, or punitive damages
          arising from your use of, or inability to use, the site or reliance on any informational
          content published here.
        </p>
      </section>

      <section
        id="changes"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          8. Changes to These Terms &amp; Contact
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          We may revise these Terms and Conditions from time to time to reflect site updates or
          legal requirements. Continued use of SpotCosmos after updated terms are posted constitutes
          acceptance of the revised terms. If you have any questions regarding these terms, please
          email{' '}
          <a
            href="mailto:achintya0019@gmail.com"
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            achintya0019@gmail.com
          </a>{' '}
          or visit our{' '}
          <a
            href={ROUTES.contact}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Contact page
          </a>
          .
        </p>
      </section>
    </InfoPageLayout>
  );
}
