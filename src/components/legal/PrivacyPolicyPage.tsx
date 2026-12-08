import { ROUTES } from '../../lib/routes';
import { InfoPageLayout } from './InfoPageLayout';

const PRIVACY_SECTIONS = [
  { id: 'overview', label: '1. Overview' },
  { id: 'no-accounts', label: '2. Information We Do Not Collect' },
  { id: 'analytics', label: '3. Google Analytics & Cookies' },
  { id: 'local-storage', label: '4. Browser Local Storage' },
  { id: 'location', label: '5. Optional Location Access' },
  { id: 'infrastructure', label: '6. Hosting & Third-Party Services' },
  { id: 'children', label: '7. Children’s Privacy' },
  { id: 'rights', label: '8. Your Privacy Rights & Contact' },
];

export function PrivacyPolicyPage() {
  return (
    <InfoPageLayout
      currentPage="privacy"
      eyebrow="Privacy Policy"
      title="Privacy Policy"
      subtitle="How SpotCosmos (spotcosmos.com) handles analytics, browser preferences, optional stargazing location access, and your privacy rights."
      lastUpdated="December 7, 2026"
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
          “we”, or “our”). SpotCosmos is operated as an educational static website designed to
          minimize data collection by default.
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
          do not sell personal information, run behavioral ad profiles, or maintain a server-side
          database of visitor profiles. If you choose to email us directly via{' '}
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
        id="local-storage"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3.5"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          4. Browser Local Storage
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
          5. Optional Location Access (Sky Tonight)
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          On our{' '}
          <a
            href={ROUTES.skyTonight}
            className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
          >
            Stargazing &amp; Sky Tonight
          </a>{' '}
          page, you may optionally click to share your device’s GPS location so the planner can
          calculate local twilight times, horizon altitudes, and visible constellations. Location
          permission is never requested automatically on page load, is processed strictly inside
          your browser, and is never transmitted to or stored on a SpotCosmos server. You can always
          choose a preset city or enter coordinates manually instead.
        </p>
      </section>

      <section
        id="infrastructure"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          6. Hosting &amp; Third-Party Services
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          SpotCosmos is hosted on <strong className="text-[#141A3B]">Cloudflare Pages</strong> and
          loads web typography from <strong className="text-[#141A3B]">Google Fonts</strong>. When
          your browser fetches pages or fonts, standard technical request details (such as IP
          address, browser user-agent, and request timestamp) are processed by those infrastructure
          providers to deliver content reliably and defend against abuse, subject to their
          respective privacy policies.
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
          7. Children’s Privacy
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
          digital consent in your region). If a parent or guardian believes a child has emailed us
          personal information, please contact us and we will delete the correspondence promptly.
        </p>
      </section>

      <section
        id="rights"
        className="scroll-mt-24 cosmic-card p-5 sm:p-7 space-y-3"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
          8. Your Privacy Rights, Updates &amp; Contact
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
          Depending on your jurisdiction (including the EU/UK GDPR, California CCPA/CPRA, or India’s
          Digital Personal Data Protection Act), you may have rights to request access to,
          correction of, or deletion of any personal correspondence you have sent us, as well as the
          right to restrict analytics cookies via browser controls or opt-out tools.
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
