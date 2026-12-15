import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle, Phone, Sailboat, X } from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import { INQUIRY_BACKDROP_IMAGE, SiteSettings } from '../data/store';
import { ResilientImage } from './ResilientImage';

export interface InquirySubmissionPayload {
  refCode: string;
  name: string;
  phone: string;
  email?: string;
  packageName: string;
  message?: string;
  source: 'inquiry' | 'contact';
}

interface InquirySectionProps {
  settings?: SiteSettings;
  selectedCourse: string | null;
  onClearSelectedCourse: () => void;
  onSubmitInquiry?: (payload: InquirySubmissionPayload) => void | Promise<void>;
}

interface InquiryFeedback {
  type: 'success' | 'error';
  message: string;
  referenceCode?: string;
}

export function InquirySection({
  settings,
  selectedCourse,
  onClearSelectedCourse,
  onSubmitInquiry,
}: InquirySectionProps) {
  const { ui, formatMsg, localizeSetting } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(true);
  const [feedback, setFeedback] = useState<InquiryFeedback | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedPhone || !consent) {
      setFeedback({
        type: 'error',
        message: ui.inquiry.errorMissing,
      });
      return;
    }

    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    if (digitsOnly.length < 9) {
      setFeedback({
        type: 'error',
        message: ui.inquiry.errorInvalidPhone,
      });
      return;
    }

    const refCode = `TP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const pkgName = selectedCourse || ui.inquiry.generalPkg;

    if (onSubmitInquiry) {
      void onSubmitInquiry({
        refCode,
        name: trimmedName,
        phone: trimmedPhone,
        packageName: pkgName,
        source: 'inquiry',
      });
    } else {
      try {
        const existing = JSON.parse(
          localStorage.getItem('travelerspapua_inquiries') || '[]'
        );
        existing.unshift({
          refCode,
          name: trimmedName,
          phone: trimmedPhone,
          package: pkgName,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem(
          'travelerspapua_inquiries',
          JSON.stringify(existing.slice(0, 20))
        );
      } catch {
        // Ignore storage quota errors
      }
    }

    const courseSuffix = selectedCourse
      ? ` (${formatMsg(ui.inquiry.selectedPkg, { name: selectedCourse })})`
      : '';

    setFeedback({
      type: 'success',
      referenceCode: refCode,
      message: `${formatMsg(ui.inquiry.successPrefix, { name: trimmedName })}${courseSuffix}${ui.inquiry.successSuffix}`,
    });

    setName('');
    setPhone('');
  };

  const headingTitle = settings?.inquiryTitle
    ? localizeSetting('inquiryTitle', settings.inquiryTitle)
    : ui.sections.ctaTitle;
  const headingSubtitle = settings?.inquirySubtitle
    ? localizeSetting('inquirySubtitle', settings.inquirySubtitle)
    : ui.sections.ctaSubtitle;

  return (
    <section
      id="inquiry-form"
      className="relative py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl overflow-hidden"
    >
      <ResilientImage
        src={settings?.inquiryImageUrl || INQUIRY_BACKDROP_IMAGE.url}
        alt={INQUIRY_BACKDROP_IMAGE.alt}
        fallbackTitle={headingTitle}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-dark-surface via-dark-surface/75 to-dark-surface/95" />

      <div className="relative z-10 max-w-lg mx-auto">
        <article className="rounded-xl bg-dark-surface-container/80 border border-dark-outline-variant/60 backdrop-blur-md p-4 sm:p-gutter-lg flex flex-col gap-3.5 sm:gap-4">
          <header className="flex flex-col gap-1">
            <h2 className="font-headline text-[20px] leading-[26px] sm:text-headline-sm text-dark-on-surface">
              {headingTitle}
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant text-balance">
              {headingSubtitle}
            </p>
            {selectedCourse && (
              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface-container-high border border-dark-outline-variant font-label text-label-sm text-dark-primary">
                  <Sailboat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{formatMsg(ui.inquiry.selectedPkg, { name: selectedCourse })}</span>
                  <button
                    type="button"
                    onClick={onClearSelectedCourse}
                    aria-label={ui.inquiry.clearPkg}
                    className="ml-1 rounded-full p-0.5 text-dark-on-surface-variant hover:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </span>
              </div>
            )}
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
            <label className="flex flex-col gap-1 w-full">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                {ui.inquiry.nameLabel}
              </span>
              <input
                id="lead-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={ui.authModal.fullNamePlaceholder}
                className="w-full rounded-full bg-dark-surface-container-low/80 border border-dark-outline-variant px-gutter-md py-2 font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary focus:ring-1 focus:ring-dark-primary"
              />
            </label>

            <label className="flex flex-col gap-1 w-full">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                {ui.inquiry.phoneLabel}
              </span>
              <div className="relative flex items-center">
                <Phone
                  className="w-4 h-4 absolute start-4 text-dark-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="lead-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 812-3456-7890"
                  className="w-full rounded-full bg-dark-surface-container-low/80 border border-dark-outline-variant ps-10 pe-gutter-md py-2 font-mono text-mono-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary focus:ring-1 focus:ring-dark-primary"
                />
              </div>
            </label>

            <label className="flex items-center gap-gutter-sm cursor-pointer pt-0.5">
              <input
                id="lead-consent"
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="w-4 h-4 rounded-sm bg-dark-surface-container-low border-dark-outline-variant text-accent focus:ring-dark-primary accent-[#F16522]"
              />
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                {ui.inquiry.consentText}
              </span>
            </label>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-gutter-lg rounded-full bg-accent text-on-accent font-label text-label-sm sm:text-label-lg transition-colors duration-150 hover:bg-dark-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>{ui.inquiry.submitBtn}</span>
              </button>
              <button
                type="submit"
                aria-label={ui.inquiry.submitBtn}
                className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-accent text-on-accent transition-transform duration-150 hover:bg-dark-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer shrink-0"
              >
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </button>
            </div>

            {feedback && (
              <div
                role="status"
                className={`rounded-lg border p-gutter-md flex items-start gap-gutter-sm ${
                  feedback.type === 'error'
                    ? 'bg-dark-on-error/30 border-dark-error/60'
                    : 'bg-dark-surface-container-high border-dark-outline-variant'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle
                    className="w-5 h-5 text-dark-error shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2
                    className="w-5 h-5 text-dark-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <div className="flex flex-col gap-1">
                  <p className="font-body text-body-sm text-dark-on-surface">
                    {feedback.message}
                  </p>
                  {feedback.referenceCode && (
                    <span className="font-mono text-label-sm text-dark-primary tabular-nums">
                      {formatMsg(ui.inquiry.refCode, { code: feedback.referenceCode })}
                    </span>
                  )}
                </div>
              </div>
            )}
          </form>
        </article>
      </div>
    </section>
  );
}
