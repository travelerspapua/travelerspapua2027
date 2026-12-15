import { Camera, MessageCircle, PlayCircle, Send, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import { SiteSettings } from '../data/store';
import { BrandLogo } from './BrandLogo';
import { ActivePage } from './Header';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (page: ActivePage) => void;
  onOpenPrivacy: () => void;
}

export function Footer({ settings, onNavigate, onOpenPrivacy }: FooterProps) {
  const { ui, localizeSetting } = useLanguage();

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-dark-surface-container-low border-t border-dark-outline-variant/40 py-6 sm:py-gutter-xl px-4 sm:px-gutter-md lg:px-gutter-xl print:hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-gutter-xl">
        {/* Column 1: Navigation */}
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md text-dark-on-surface">
            {settings.brandName}.com
          </h3>
          <nav className="flex flex-wrap md:flex-col gap-x-4 gap-y-1.5" aria-label={ui.nav.home}>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="text-left font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer py-0.5"
            >
              {ui.nav.home}
            </button>
            <button
              type="button"
              onClick={() => handleNav('destinations')}
              className="text-left font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer py-0.5"
            >
              {ui.footer.destLink}
            </button>
            <button
              type="button"
              onClick={() => handleNav('packages')}
              className="text-left font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer py-0.5"
            >
              {ui.footer.packagesLink}
            </button>
            <button
              type="button"
              onClick={() => handleNav('gallery')}
              className="text-left font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer py-0.5"
            >
              {ui.footer.galleryLink}
            </button>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="text-left font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer py-0.5"
            >
              {ui.footer.contactLink}
            </button>
          </nav>
        </div>

        {/* Column 2: Hours & Trust */}
        <div className="flex flex-col gap-3 md:items-center md:text-center">
          <div className="flex flex-col gap-1">
            <h3 className="font-title text-title-md text-dark-on-surface">
              {ui.footer.hoursTitle}
            </h3>
            <p className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
              {localizeSetting('operationalHours', settings.operationalHours)}
            </p>
          </div>
          <div className="flex flex-wrap items-center md:justify-center gap-2 pt-1">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface-container border border-dark-outline-variant/60">
              <BrandLogo className="w-6 h-6" />
              <div className="flex items-center">
                <span className="font-display text-label-sm text-accent">
                  {settings.brandName}
                </span>
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  .com
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface-container border border-dark-outline-variant/60">
              <ShieldCheck className="w-3.5 h-3.5 text-dark-primary shrink-0" aria-hidden="true" />
              <span className="font-label text-[11px] sm:text-label-sm text-dark-on-surface">
                {localizeSetting('tagline', settings.tagline)}
              </span>
            </div>
          </div>
        </div>

        {/* Column 3: Contacts */}
        <div className="flex flex-col gap-gutter-sm md:items-end md:text-right">
          <h3 className="font-title text-title-md text-dark-on-surface">
            {ui.footer.contactTitle}
          </h3>
          <p className="font-body text-body-sm text-dark-on-surface-variant max-w-xs">
            {settings.officeAddress}
          </p>
          <a
            href={`tel:+${settings.whatsappNumber}`}
            className="font-mono text-mono-md text-dark-on-surface hover:text-dark-primary tabular-nums"
          >
            {settings.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="font-body text-body-sm text-dark-on-surface-variant underline hover:text-dark-on-surface cursor-pointer md:self-end self-start"
          >
            {ui.footer.privacyLink}
          </button>
          <div className="flex items-center gap-gutter-sm pt-gutter-xs">
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${settings.brandName}`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container border border-dark-outline-variant/60 text-dark-on-surface hover:border-dark-primary transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={settings.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`YouTube ${settings.brandName}`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container border border-dark-outline-variant/60 text-dark-on-surface hover:border-dark-primary transition-colors"
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              aria-label={ui.contactPage.sendBtn}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container border border-dark-outline-variant/60 text-dark-on-surface hover:border-dark-primary transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleNav('gallery')}
              aria-label={ui.nav.gallery}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container border border-dark-outline-variant/60 text-dark-on-surface hover:border-dark-primary transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
