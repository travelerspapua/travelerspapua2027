import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  PlayCircle,
  Send,
} from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import { SiteSettings } from '../data/store';

import { InquirySubmissionPayload } from './InquirySection';

interface ContactViewProps {
  settings: SiteSettings;
  onSubmitInquiry?: (payload: InquirySubmissionPayload) => void | Promise<void>;
}

export function ContactView({ settings, onSubmitInquiry }: ContactViewProps) {
  const { ui, formatMsg } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setIsError(true);
      setStatusMessage(ui.contactPage.errorIncomplete);
      return;
    }

    const refCode = `TP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    if (onSubmitInquiry) {
      void onSubmitInquiry({
        refCode,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        packageName: ui.inquiry.generalPkg,
        message: message.trim(),
        source: 'contact',
      });
    }

    setIsError(false);
    setStatusMessage(formatMsg(ui.contactPage.successMsg, { name: name.trim() }));
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <section className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface min-h-[80vh]">
      <div className="max-w-7xl mx-auto flex flex-col gap-5 sm:gap-gutter-lg">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h1 className="font-display text-[24px] leading-[30px] sm:text-headline-lg md:text-display-lg text-dark-on-surface text-balance">
            {ui.contactPage.title}
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
            {ui.contactPage.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-gutter-lg items-start">
          {/* Left Column: Contact Info & Map */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-4 sm:p-gutter-lg flex flex-col gap-3.5">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.contactPage.whatsappLabel}
                  </span>
                  <a
                    href={`https://wa.me/${settings.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-body-md sm:text-title-md text-dark-on-surface hover:text-dark-primary tabular-nums"
                  >
                    {settings.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.contactPage.emailLabel}
                  </span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="font-mono text-body-sm sm:text-body-md text-dark-on-surface hover:text-dark-primary break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.contactPage.officeLabel}
                  </span>
                  <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface">
                    {settings.officeAddress}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-dark-outline-variant/40 flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(ui.inquiry.generalPkg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{ui.contactPage.chatWhatsapp}</span>
                </a>
              </div>

              {/* Social Links */}
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-[12px] text-dark-on-surface hover:border-dark-primary"
                >
                  <span>Instagram</span>
                  <ExternalLink className="w-3.5 h-3.5 text-dark-primary" aria-hidden="true" />
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-[12px] text-dark-on-surface hover:border-dark-primary"
                >
                  <span>Facebook</span>
                  <ExternalLink className="w-3.5 h-3.5 text-dark-primary" aria-hidden="true" />
                </a>
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-[12px] text-dark-on-surface hover:border-dark-primary"
                >
                  <PlayCircle className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                  <span>YouTube</span>
                </a>
              </div>
            </div>

            {/* Google Maps Waisai Card */}
            <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 overflow-hidden">
              <div className="px-4 py-3 border-b border-dark-outline-variant/40 flex items-center justify-between gap-2">
                <span className="font-title text-body-md font-semibold text-dark-on-surface">
                  {ui.contactPage.mapTitle}
                </span>
                <a
                  href="https://maps.google.com/?q=Waisai,Raja+Ampat,Papua+Barat+Daya"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-label-sm text-dark-primary hover:underline whitespace-nowrap"
                >
                  <span>{ui.contactPage.openMaps}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <iframe
                title={ui.contactPage.mapTitle}
                src="https://www.openstreetmap.org/export/embed.html?bbox=130.78%2C-0.46%2C130.86%2C-0.40&layer=mapnik&marker=-0.43%2C130.82"
                className="w-full h-40 sm:h-48 border-0 opacity-90"
                loading="lazy"
              />
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-4 sm:p-gutter-lg flex flex-col gap-4">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-headline text-[20px] sm:text-headline-sm text-dark-on-surface">
                  {ui.contactPage.formTitle}
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {ui.contactPage.formSubtitle}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {ui.contactPage.nameLabel}
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={ui.authModal.fullNamePlaceholder}
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-2 font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {ui.contactPage.phoneLabel}
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+62 812-3456-7890"
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-2 font-mono text-mono-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.contactPage.emailFieldLabel}
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-2 font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.contactPage.messageLabel}
                  </span>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={ui.contactPage.messagePlaceholder}
                    className="w-full rounded-lg bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-2 font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full sm:w-auto self-start inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-accent text-on-accent font-label text-label-sm sm:text-label-lg hover:bg-dark-secondary transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{ui.contactPage.sendBtn}</span>
                </button>

                {statusMessage && (
                  <div
                    role="status"
                    className={`rounded-lg border p-3 flex items-start gap-2 ${
                      isError
                        ? 'bg-dark-on-error/30 border-dark-error/60 text-dark-on-surface'
                        : 'bg-dark-surface-container-high border-dark-outline-variant text-dark-on-surface'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5 text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="font-body text-body-sm">{statusMessage}</p>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
