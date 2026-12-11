import { ROUTES } from '../../lib/routes';
import { InfoPageLayout } from './InfoPageLayout';

const PRIVACY_SECTIONS = [
  { id: 'overview', label: '1. Overview' },
  { id: 'no-accounts', label: '2. Information We Do Not Collect' },
  { id: 'analytics', label: '3. Google Analytics & Cookies' },
  { id: 'advertising', label: '4. Advertising & Google AdSense' },
  { id: 'local-storage', label: '5. Browser Local Storage' },
  { id: 'location', label: '6. Optional Location Access' },
  { id: 'infrastructure', label: '7. Hosting & Third-Party Services' },
  { id: 'children', label: '8. Children’s Privacy' },
  { id: 'rights', label: '9. Your Privacy Rights & Contact' },
];

export function PrivacyPolicyPage() {
  return (
    <InfoPageLayout
      currentPage="privacy"
      eyebrow="Privacy Policy"
      title="Privacy Policy"
      subtitle="How SpotCosmos (spotcosmos.com) handles Google Analytics, Google AdSense advertising cookies, browser storage, optional location access, live telemetry feeds, and your privacy rights."
      lastUpdated="December 10, 2026"
      sections={PRIVACY_SECTIONS}
    >
      <section
        id="overview"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">1. Overview</h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Your privacy matters to us. This Privacy Policy explains what information is—and is
          not—collected when you visit{' '}
          <span className="font-semibold text-[#D91B8C]">https://spotcosmos.com</span> (“SpotCosmos”,
          “we”, or “our”). SpotCosmos is operated as a free, ad-supported educational static website
          designed to minimize first-party data collection by default.
        </p>
      </section>

      <section
        id="no-accounts"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          2. Information We Do Not Collect
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos does not require user registration, accounts, passwords, or payment details. We
          do not sell personal information or maintain a server-side database of visitor profiles. If
          you choose to email us directly via{' '}
          <a
            href={ROUTES.contact}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            achintya0019@gmail.com
          </a>
          , we use your email address and message solely to respond to your inquiry.
        </p>
      </section>

      <section
        id="analytics"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3.5"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          3. Google Analytics &amp; Cookies
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          We use <strong className="text-[#141A3B]">Google Analytics 4 (GA4)</strong> to understand
          aggregated traffic patterns and improve SpotCosmos’s educational content—for example,
          seeing which mission pages or interactive tools are most helpful and whether visitors use
          features such as the Launch Schedule or Space Fact of the Day.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Google Analytics may set first-party analytics cookies (such as{' '}
          <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 text-[#8C115B]">
            _ga
          </code>
          ) and collect pseudonymized usage metrics including pages visited, approximate geographic
          region, browser/device type, and referral source. You can manage or disable cookies in
          your browser settings at any time, or opt out using Google’s official{' '}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Google Analytics Opt-out Browser Add-on
          </a>
          . For more information, see{' '}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Google’s Privacy Policy
          </a>
          .
        </p>
      </section>

      <section
        id="advertising"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3.5"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          4. Advertising &amp; Google AdSense
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          To keep our interactive astronomy tools, star maps, live telemetry trackers, and educational
          spaceflight guides free to access, SpotCosmos uses{' '}
          <strong className="text-[#141A3B]">Google AdSense</strong>, an advertising service
          provided by Google LLC.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Third-party vendors, including Google, use cookies to serve ads based on a user’s prior
          visits to SpotCosmos or other websites on the Internet. Google’s use of advertising
          cookies enables it and its partners to serve ads to our visitors based on their visits to
          SpotCosmos and/or other sites across the web.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4B556B] leading-relaxed">
          <li>
            You may opt out of personalized advertising at any time by visiting{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
            >
              Google Ads Settings
            </a>
            .
          </li>
          <li>
            Alternatively, you can opt out of a third-party vendor’s use of cookies for personalized
            advertising by visiting{' '}
            <a
              href="https://optout.aboutads.info/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
            >
              www.aboutads.info
            </a>{' '}
            (or{' '}
            <a
              href="https://www.youronlinechoices.eu/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
            >
              Your Online Choices
            </a>{' '}
            for visitors in the EU/UK).
          </li>
          <li>
            Learn more about how Google uses data when you visit partner websites in{' '}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
            >
              Google’s Partner Sites Privacy Disclosures
            </a>{' '}
            and{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
            >
              Google Advertising Policies
            </a>
            .
          </li>
        </ul>
      </section>

      <section
        id="local-storage"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3.5"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          5. Browser Local Storage
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          To remember basic interface preferences on your own device without sending data to a
          server, SpotCosmos stores small preference values in your browser’s{' '}
          <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 text-[#8C115B]">
            localStorage
          </code>
          :
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4B556B] leading-relaxed">
          <li>
            <strong className="text-[#141A3B]">Background animation speed</strong> — remembers your
            chosen starfield speed setting.
          </li>
          <li>
            <strong className="text-[#141A3B]">Space Fact of the Day viewed date</strong> — stores
            today’s calendar date locally so the “new” indicator hides for the rest of the day after
            you open it.
          </li>
          <li>
            <strong className="text-[#141A3B]">Stargazing preferences</strong> — remembers your
            chosen observer city or custom coordinates inside Sky Tonight when selected.
          </li>
          <li>
            <strong className="text-[#141A3B]">Space Weather telemetry cache</strong> — temporarily
            caches recent public solar flare, geomagnetic Kp-index, and aurora oval JSON readings
            (for roughly 5 minutes) to speed up loading and reduce redundant requests to public
            feeds.
          </li>
        </ul>
        <p className="text-xs sm:text-sm text-slate-500">
          This information remains exclusively inside your browser and can be erased at any time by
          clearing site data in your browser settings.
        </p>
      </section>

      <section
        id="location"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          6. Optional Location Access (Sky Tonight, Star Map &amp; Aurora Map)
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          On our{' '}
          <a
            href={ROUTES.skyTonight}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Stargazing &amp; Sky Tonight
          </a>
          ,{' '}
          <a
            href={ROUTES.starMap}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Interactive Star Map
          </a>
          , and{' '}
          <a
            href={ROUTES.auroraMap}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Aurora Visibility Map
          </a>{' '}
          pages, you may optionally click to share your device’s GPS location so the tools can
          calculate local twilight times, horizon altitudes, visible constellations, or local aurora
          viewing probabilities and minimum Kp-index thresholds. Location permission is never
          requested automatically on page load, is processed strictly inside your browser, and is
          never transmitted to or stored on a SpotCosmos server. You can always choose a preset
          city, tap the map, or enter coordinates manually instead.
        </p>
      </section>

      <section
        id="infrastructure"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3.5"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          7. Hosting, Live Data APIs &amp; Third-Party Services
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos is hosted on <strong className="text-[#141A3B]">Cloudflare Pages</strong>,
          loads web typography from <strong className="text-[#141A3B]">Google Fonts</strong>, and
          displays advertising via <strong className="text-[#141A3B]">Google AdSense</strong>. When
          you visit our live tracking and space weather tools, your browser also fetches public
          scientific telemetry feeds directly from:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4B556B] leading-relaxed">
          <li>
            <strong className="text-[#141A3B]">
              NOAA Space Weather Prediction Center (SWPC)
            </strong>{' '}
            (<code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 text-[#8C115B]">services.swpc.noaa.gov</code>) —
            provides public-domain GOES X-ray flux, solar flare alerts, active sunspot regions,
            planetary Kp-index forecasts, solar wind telemetry, and OVATION aurora oval data.
          </li>
          <li>
            <strong className="text-[#141A3B]">WhereTheISS.at API</strong>{' '}
            (<code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 text-[#8C115B]">api.wheretheiss.at</code>) —
            provides live International Space Station orbital coordinates, altitude, velocity, and
            sunlight visibility telemetry.
          </li>
        </ul>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          When your browser connects to these hosting, font, advertising, or public telemetry
          providers, standard technical request details (such as IP address, browser user-agent, and
          request timestamp) are received by those providers to deliver content reliably and prevent
          abuse, subject to their respective privacy policies (including{' '}
          <a
            href="https://www.weather.gov/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            NOAA’s Privacy Policy
          </a>
          ). SpotCosmos does not send your device’s GPS coordinates to NOAA or WhereTheISS.at.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos may include links to external astronomy agencies or educational resources. We
          are not responsible for the privacy practices or content of third-party websites.
        </p>
      </section>

      <section
        id="children"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          8. Children’s Privacy
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Sections such as{' '}
          <a
            href={ROUTES.spaceClub}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Junior Space Club
          </a>{' '}
          are designed to be safe and educational for school students and families. SpotCosmos does
          not offer accounts, public comments, or profile forms, and we do not knowingly collect
          personally identifiable information from children under 13 (or the applicable age of
          digital consent in your region). We respect applicable children’s privacy regulations
          regarding online advertising. If a parent or guardian believes a child has emailed us
          personal information, please contact us and we will delete the correspondence promptly.
        </p>
      </section>

      <section
        id="rights"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          9. Your Privacy Rights, Updates &amp; Contact
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Depending on your jurisdiction (including the EU/UK GDPR, California CCPA/CPRA, or India’s
          Digital Personal Data Protection Act), you may have rights to request access to,
          correction of, or deletion of any personal correspondence you have sent us, as well as the
          right to manage or opt out of analytics and advertising cookies via browser controls,
          Google Ads Settings, or regional consent prompts.
        </p>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          We may update this Privacy Policy periodically as SpotCosmos evolves; changes take effect
          when posted with a revised “Last updated” date at the top of this page. For any privacy
          question or deletion request, email{' '}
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
