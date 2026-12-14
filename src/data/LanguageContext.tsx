import { createContext, ReactNode, useContext, useMemo } from 'react';
import { formatMsg, LanguageCode, TranslationBundle, TRANSLATIONS } from './i18n';
import {
  CONTENT_TRANSLATIONS,
  formatDuration,
  formatPriceUnit,
  localizeDayLabel,
} from './i18nContent';
import { PORTAL_TRANSLATIONS, PortalTranslationBundle } from './i18nPortals';
import {
  BookingStatus,
  CommissionStatus,
  createInitialDatabase,
  Destination,
  GalleryItem,
  PaymentStatus,
  SiteSettings,
  TestimonialItem,
  TravelPackage,
  UserRole,
} from './store';

const SEEDED_BASELINE = createInitialDatabase();

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  ui: TranslationBundle;
  portal: PortalTranslationBundle;
  formatMsg: typeof formatMsg;
  formatDuration: (dur: string) => string;
  formatUnit: (unit: 'pax' | 'paket') => string;
  localizeDestination: (dest: Destination) => Destination;
  localizePackage: (pkg: TravelPackage) => TravelPackage;
  localizeGalleryItem: (item: GalleryItem) => GalleryItem;
  localizeTestimonial: (item: TestimonialItem) => TestimonialItem;
  localizeSetting: (
    field: 'heroHeadline' | 'heroDescription' | 'dampierTitle' | 'dampierQuote' | 'dampierServiceConcept' | 'inquiryTitle' | 'inquirySubtitle' | 'operationalHours' | 'tagline',
    currentValue: string
  ) => string;
  roleLabel: (role: UserRole) => string;
  translateBookingStatus: (status: BookingStatus) => string;
  translatePaymentStatus: (status: PaymentStatus) => string;
  translateCommissionStatus: (status: CommissionStatus) => string;
  translateTripStatus: (status: 'Terjadwal' | 'Berjalan' | 'Selesai') => string;
  translateExpenseCategory: (
    cat: 'BBM & Kapal' | 'Akomodasi' | 'Konsumsi' | 'Operasional Guide' | 'Lainnya'
  ) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  language,
  setLanguage,
  children,
}: {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  children: ReactNode;
}) {
  const value = useMemo<LanguageContextValue>(() => {
    const ui = TRANSLATIONS[language];
    const portal = PORTAL_TRANSLATIONS[language];
    const content = language === 'id' ? null : CONTENT_TRANSLATIONS[language];

    const localizeDestination = (dest: Destination): Destination => {
      if (!content) return dest;
      const tr = content.destinations[dest.id];
      const base = SEEDED_BASELINE.destinations.find((d) => d.id === dest.id);
      if (!tr || !base) return dest;
      return {
        ...dest,
        name: dest.name === base.name ? tr.name : dest.name,
        subtitle: dest.subtitle === base.subtitle ? tr.subtitle : dest.subtitle,
        description: dest.description === base.description ? tr.description : dest.description,
        attractions:
          JSON.stringify(dest.attractions) === JSON.stringify(base.attractions)
            ? tr.attractions
            : dest.attractions,
        activities:
          JSON.stringify(dest.activities) === JSON.stringify(base.activities)
            ? tr.activities
            : dest.activities,
      };
    };

    const localizePackage = (pkg: TravelPackage): TravelPackage => {
      if (!content) return pkg;
      const tr = content.packages[pkg.id];
      const base = SEEDED_BASELINE.packages.find((p) => p.id === pkg.id);
      if (!tr || !base) {
        return {
          ...pkg,
          duration: formatDuration(pkg.duration, language),
          itinerary: pkg.itinerary.map((step) => ({
            ...step,
            day: localizeDayLabel(step.day, language),
          })),
        };
      }
      return {
        ...pkg,
        name: pkg.name === base.name ? tr.name : pkg.name,
        description: pkg.description === base.description ? tr.description : pkg.description,
        duration:
          pkg.duration === base.duration
            ? tr.duration
            : formatDuration(pkg.duration, language),
        facilities:
          JSON.stringify(pkg.facilities) === JSON.stringify(base.facilities)
            ? tr.facilities
            : pkg.facilities,
        included:
          JSON.stringify(pkg.included) === JSON.stringify(base.included)
            ? tr.included
            : pkg.included,
        excluded:
          JSON.stringify(pkg.excluded) === JSON.stringify(base.excluded)
            ? tr.excluded
            : pkg.excluded,
        itinerary:
          JSON.stringify(pkg.itinerary) === JSON.stringify(base.itinerary)
            ? tr.itinerary
            : pkg.itinerary.map((step) => ({
                ...step,
                day: localizeDayLabel(step.day, language),
              })),
      };
    };

    const localizeGalleryItem = (item: GalleryItem): GalleryItem => {
      if (!content) return item;
      const tr = content.gallery[item.id];
      const base = SEEDED_BASELINE.gallery.find((g) => g.id === item.id);
      if (!tr || !base) return item;
      return {
        ...item,
        title: item.title === base.title ? tr.title : item.title,
        caption: item.caption === base.caption ? tr.caption : item.caption,
      };
    };

    const localizeTestimonial = (item: TestimonialItem): TestimonialItem => {
      if (!content) return item;
      const tr = content.testimonials[item.id];
      const base = SEEDED_BASELINE.testimonials.find((t) => t.id === item.id);
      if (!tr || !base) return item;
      return {
        ...item,
        origin: item.origin === base.origin ? tr.origin : item.origin,
        packageName: item.packageName === base.packageName ? tr.packageName : item.packageName,
        quote: item.quote === base.quote ? tr.quote : item.quote,
      };
    };

    const localizeSetting = (
      field: keyof Pick<
        SiteSettings,
        | 'heroHeadline'
        | 'heroDescription'
        | 'dampierTitle'
        | 'dampierQuote'
        | 'dampierServiceConcept'
        | 'inquiryTitle'
        | 'inquirySubtitle'
        | 'operationalHours'
        | 'tagline'
      >,
      currentValue: string
    ): string => {
      if (language === 'id') return currentValue;
      const baseVal = SEEDED_BASELINE.settings[field];
      if (currentValue !== baseVal) return currentValue;
      switch (field) {
        case 'heroHeadline':
          return ui.hero.headline;
        case 'heroDescription':
          return ui.hero.description;
        case 'dampierTitle':
          return ui.dampier.title;
        case 'dampierQuote':
          return ui.dampier.quote;
        case 'dampierServiceConcept':
          return ui.dampier.serviceConcept;
        case 'inquiryTitle':
          return ui.sections.ctaTitle;
        case 'inquirySubtitle':
          return ui.sections.ctaSubtitle;
        case 'operationalHours':
          return ui.footer.defaultHours;
        case 'tagline':
          return ui.footer.defaultTagline;
        default:
          return currentValue;
      }
    };

    return {
      language,
      setLanguage,
      ui,
      portal,
      formatMsg,
      formatDuration: (d) => formatDuration(d, language),
      formatUnit: (u) => formatPriceUnit(u, language),
      localizeDestination,
      localizePackage,
      localizeGalleryItem,
      localizeTestimonial,
      localizeSetting,
      roleLabel: (r) => portal.roles[r],
      translateBookingStatus: (s) => portal.statuses.booking[s],
      translatePaymentStatus: (s) => portal.statuses.payment[s],
      translateCommissionStatus: (s) => portal.statuses.commission[s],
      translateTripStatus: (s) => portal.statuses.trip[s],
      translateExpenseCategory: (c) => portal.statuses.expense[c],
    };
  }, [language, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
