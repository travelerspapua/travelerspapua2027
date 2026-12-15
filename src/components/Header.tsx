import { useState } from 'react';
import { Globe, LogIn, Menu, User, X } from 'lucide-react';
import { LanguageCode, LANGUAGES, TRANSLATIONS } from '../data/i18n';
import { UserAccount } from '../data/store';
import { BrandLogo } from './BrandLogo';

export type ActivePage = 'home' | 'destinations' | 'packages' | 'gallery' | 'contact' | 'portal';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  currentUser: UserAccount | null;
  onOpenAuth: () => void;
  onQuickBook: () => void;
}

export function Header({
  activePage,
  onNavigate,
  language,
  onChangeLanguage,
  currentUser,
  onOpenAuth,
  onQuickBook,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[language];

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: ActivePage; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'destinations', label: t.nav.destinations },
    { id: 'packages', label: t.nav.packages },
    { id: 'gallery', label: t.nav.gallery },
    { id: 'contact', label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-gutter-md lg:px-gutter-xl pt-2.5 sm:pt-3 print:hidden">
      <div className="max-w-7xl mx-auto rounded-full bg-dark-surface-container-low/90 border border-dark-outline-variant/60 backdrop-blur-md px-3 sm:px-gutter-md lg:px-gutter-lg py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-gutter-md">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary rounded-full whitespace-nowrap cursor-pointer text-left"
        >
          <BrandLogo className="w-8 h-8 sm:w-9 sm:h-9" />
          <span className="font-display text-[15px] sm:text-title-md text-dark-on-surface leading-none whitespace-nowrap">
            Travelerspapua
          </span>
        </button>

        {/* Desktop 5-Item Navigation */}
        <nav
          className="hidden lg:flex items-center gap-gutter-lg"
          aria-label={t.nav.home}
        >
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                  isActive
                    ? 'text-dark-on-surface border-b-2 border-accent'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: 10-Language Selector, Login/Daftar, Booking Sekarang */}
        <div className="flex items-center gap-1.5 sm:gap-gutter-sm shrink-0">
          {/* Compact 10-language selector */}
          <label className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-dark-surface-container/85 border border-dark-outline-variant text-dark-on-surface text-label-sm focus-within:ring-2 focus-within:ring-dark-primary">
            <Globe className="w-3.5 h-3.5 text-dark-primary shrink-0" aria-hidden="true" />
            <span className="sr-only">{t.nav.selectLanguage}</span>
            <select
              aria-label={t.nav.selectLanguage}
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-dark-on-surface font-mono text-label-sm focus:outline-none cursor-pointer pr-1"
            >
              {LANGUAGES.map((lang) => (
                <option
                  key={lang.code}
                  value={lang.code}
                  className="bg-dark-surface-container text-dark-on-surface"
                >
                  {lang.short} · {lang.label}
                </option>
              ))}
            </select>
          </label>

          {/* Login / Daftar or Account Dashboard */}
          <button
            type="button"
            onClick={() => {
              if (currentUser) {
                handleNav('portal');
              } else {
                onOpenAuth();
              }
            }}
            className={`hidden md:inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary ${
              activePage === 'portal'
                ? 'bg-dark-primary text-dark-on-primary border-dark-primary'
                : 'bg-dark-surface-container/80 border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high'
            }`}
          >
            {currentUser ? (
              <>
                <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="max-w-28 truncate">{currentUser.name.split(' ')[0]}</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5 text-dark-primary shrink-0" aria-hidden="true" />
                <span>{t.nav.login}</span>
              </>
            )}
          </button>

          {/* Primary Booking Sekarang CTA */}
          <button
            type="button"
            onClick={onQuickBook}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
          >
            {t.nav.bookNow}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container/80 border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="lg:hidden max-w-7xl mx-auto mt-2 rounded-xl bg-dark-surface-container-low/95 border border-dark-outline-variant/60 backdrop-blur-md p-3.5 flex flex-col gap-2">
          <nav className="flex flex-col gap-1" aria-label={t.nav.home}>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-left font-label text-label-lg py-2 px-2 rounded-lg cursor-pointer ${
                  activePage === item.id
                    ? 'text-accent bg-dark-surface-container/70'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="border-t border-dark-outline-variant/40 pt-2.5 flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface text-label-sm">
              <Globe className="w-3.5 h-3.5 text-dark-primary shrink-0" aria-hidden="true" />
              <select
                aria-label={t.nav.selectLanguage}
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                className="bg-transparent text-dark-on-surface font-mono text-label-sm focus:outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className="bg-dark-surface-container text-dark-on-surface"
                  >
                    {lang.short} · {lang.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (currentUser) {
                  handleNav('portal');
                } else {
                  onOpenAuth();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface font-label text-label-sm cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-dark-primary" aria-hidden="true" />
              <span>{currentUser ? `${t.nav.account} (${currentUser.name.split(' ')[0]})` : t.nav.login}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onQuickBook();
              }}
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-accent text-on-accent font-label text-label-sm cursor-pointer"
            >
              {t.nav.bookNow}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
