import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import { ROUTES } from '../../lib/routes';
import { trackEvent } from '../../lib/analytics';
import { InfoPageLayout } from './InfoPageLayout';

const CONTACT_EMAIL = 'achintya0019@gmail.com';

const INQUIRY_TOPICS = [
  'General Question',
  'Scientific or Mission Correction',
  'Suggest a Mission or Topic',
  'School & Educator Resource',
  'Privacy or Legal Request',
] as const;

type InquiryTopic = (typeof INQUIRY_TOPICS)[number];

async function copyString(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall back below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ContactPage() {
  const [topic, setTopic] = useState<InquiryTopic>('General Question');
  const [name, setName] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const emailTimerRef = useRef<number | null>(null);
  const draftTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (emailTimerRef.current !== null) window.clearTimeout(emailTimerRef.current);
      if (draftTimerRef.current !== null) window.clearTimeout(draftTimerRef.current);
    };
  }, []);

  const buildFormattedBody = () => {
    const lines = [
      `Topic: ${topic}`,
      name.trim() ? `Name: ${name.trim()}` : null,
      replyEmail.trim() ? `Reply Email: ${replyEmail.trim()}` : null,
      '',
      message.trim() || '(Write your message here)',
      '',
      '— Sent via spotcosmos.com/contact/',
    ].filter((line): line is string => line !== null);
    return lines.join('\n');
  };

  const handleCopyAddress = async () => {
    const ok = await copyString(CONTACT_EMAIL);
    if (!ok) return;
    setCopiedEmail(true);
    trackEvent('copy_contact_email', { page: 'contact' });
    if (emailTimerRef.current !== null) window.clearTimeout(emailTimerRef.current);
    emailTimerRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
      emailTimerRef.current = null;
    }, 2200);
  };

  const handleOpenMailClient = (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim()) {
      setStatusMessage('Please enter your message before opening your email client.');
      return;
    }
    const subject = `[SpotCosmos] ${topic}`;
    const body = buildFormattedBody();
    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    trackEvent('contact_mailto_compose', { topic });
    setStatusMessage(
      'Your email draft is ready. If your mail app did not open automatically, use "Copy Message" and send it to achintya0019@gmail.com.'
    );
    window.location.href = mailtoUrl;
  };

  const handleCopyMessageDraft = async () => {
    if (!message.trim()) {
      setStatusMessage('Please write a message first so we can copy it for you.');
      return;
    }
    const fullDraft = `To: ${CONTACT_EMAIL}\nSubject: [SpotCosmos] ${topic}\n\n${buildFormattedBody()}`;
    const ok = await copyString(fullDraft);
    if (!ok) return;
    setCopiedDraft(true);
    setStatusMessage('Formatted message copied to your clipboard—paste it into any email app.');
    trackEvent('contact_copy_draft', { topic });
    if (draftTimerRef.current !== null) window.clearTimeout(draftTimerRef.current);
    draftTimerRef.current = window.setTimeout(() => {
      setCopiedDraft(false);
      draftTimerRef.current = null;
    }, 2200);
  };

  return (
    <InfoPageLayout
      currentPage="contact"
      eyebrow="Contact"
      title="Contact SpotCosmos"
      subtitle="Reach out with questions, scientific or mission data corrections, topic suggestions, school education inquiries, or privacy and legal requests."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start">
        {/* Direct Contact Channels & Editorial Guidelines */}
        <div className="lg:col-span-5 space-y-5">
          <div className="cosmic-card-glow p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-white" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#141A3B]">Direct Email</h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4B556B] leading-relaxed">
              For editorial feedback, mission updates, partnerships, or legal notices, email us
              directly at:
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-sm font-semibold text-[#D91B8C] hover:text-[#B81475] transition-colors break-all"
              >
                {CONTACT_EMAIL}
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-300 bg-white hover:border-[#D91B8C] text-xs font-semibold text-[#141A3B] hover:text-[#D91B8C] transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#D91B8C]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-slate-500">
              We aim to review and respond to legitimate inquiries within 2–5 business days.
            </p>
          </div>

          <div className="cosmic-card p-5 sm:p-6 space-y-3.5">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#141A3B]">
              What to Include in Corrections
            </h2>
            <p className="text-xs sm:text-sm text-[#4B556B] leading-relaxed">
              Reporting an updated launch window, orbital figure, or astronomy detail? Including the
              page URL and a primary agency source (such as ISRO, NASA, ESA, or a peer-reviewed
              paper) helps us verify and publish fixes quickly.
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              For data or cookie inquiries, please review our{' '}
              <a
                href={ROUTES.privacy}
                className="font-semibold text-[#D91B8C] hover:text-[#B81475] underline"
              >
                Privacy Policy
              </a>{' '}
              or select “Privacy or Legal Request” in the message composer.
            </p>
          </div>
        </div>

        {/* Interactive Message Composer (Static-Site Honest mailto + Copy) */}
        <div className="lg:col-span-7 cosmic-card p-5 sm:p-6">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B]">
            Compose an Inquiry
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#4B556B]">
            SpotCosmos is a static privacy-first site—nothing typed below is stored on our servers.
            Submitting prepares an email in your mail app or lets you copy the formatted text.
          </p>

          <form onSubmit={handleOpenMailClient} className="mt-5 space-y-4">
            <div>
              <label htmlFor="contact-topic" className="block text-xs font-semibold text-[#141A3B]">
                Topic
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                className="mt-1.5 w-full rounded-[4px] border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#141A3B] focus:bg-white focus:border-[#D91B8C] focus:outline-none focus:ring-2 focus:ring-[#D91B8C]/20"
              >
                {INQUIRY_TOPICS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-[#141A3B]">
                  Your Name (optional)
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Sharma"
                  maxLength={80}
                  className="mt-1.5 w-full rounded-[4px] border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#141A3B] placeholder:text-slate-400 focus:bg-white focus:border-[#D91B8C] focus:outline-none focus:ring-2 focus:ring-[#D91B8C]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-reply-email"
                  className="block text-xs font-semibold text-[#141A3B]"
                >
                  Reply Email (optional)
                </label>
                <input
                  id="contact-reply-email"
                  type="email"
                  value={replyEmail}
                  onChange={(e) => setReplyEmail(e.target.value)}
                  placeholder="you@example.com"
                  maxLength={120}
                  className="mt-1.5 w-full rounded-[4px] border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#141A3B] placeholder:text-slate-400 focus:bg-white focus:border-[#D91B8C] focus:outline-none focus:ring-2 focus:ring-[#D91B8C]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-[#141A3B]"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (statusMessage) setStatusMessage(null);
                }}
                placeholder="Share your question, mission update, or page link..."
                maxLength={2500}
                className="mt-1.5 w-full rounded-[4px] border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#141A3B] placeholder:text-slate-400 focus:bg-white focus:border-[#D91B8C] focus:outline-none focus:ring-2 focus:ring-[#D91B8C]/20 resize-y"
              />
            </div>

            {statusMessage && (
              <p
                role="status"
                className="rounded-[4px] border border-[#D91B8C]/30 bg-[#FDF2F8] px-3.5 py-2.5 text-xs text-[#8C115B] leading-relaxed"
              >
                {statusMessage}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2">
              <button type="submit" className="cosmic-cta-magenta cursor-pointer whitespace-nowrap">
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>Open in Email App</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMessageDraft}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-slate-300 bg-white hover:border-[#D91B8C] text-xs font-semibold text-[#141A3B] hover:text-[#D91B8C] transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedDraft ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Message Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#D91B8C] shrink-0" />
                    <span>Copy Formatted Message</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </InfoPageLayout>
  );
}
