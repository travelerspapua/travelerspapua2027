import { useState } from 'react';
import {
  Anchor,
  ArrowRight,
  Compass,
  Home as HomeIcon,
  PlayCircle,
  Quote,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LanguageCode } from '../data/i18n';
import { useLanguage } from '../data/LanguageContext';
import {
  Destination,
  DestinationSlug,
  formatIdr,
  GalleryItem,
  HERO_IMAGE,
  PackageCategory,
  SiteSettings,
  TestimonialItem,
  TravelPackage,
} from '../data/store';
import { ActivePage } from './Header';
import { InquirySection, InquirySubmissionPayload } from './InquirySection';
import { ResilientImage } from './ResilientImage';

interface HomeViewProps {
  language: LanguageCode;
  settings: SiteSettings;
  destinations: Destination[];
  packages: TravelPackage[];
  testimonials: TestimonialItem[];
  gallery: GalleryItem[];
  selectedInquiryCourse: string | null;
  onClearInquiryCourse: () => void;
  onSubmitInquiry?: (payload: InquirySubmissionPayload) => void | Promise<void>;
  onNavigate: (page: ActivePage) => void;
  onSelectDestinationForPackages: (dest: DestinationSlug) => void;
  onOpenPackageModal: (pkg: TravelPackage) => void;
  onOpenLightbox: (item: GalleryItem) => void;
}

export function HomeView({
  settings,
  destinations,
  packages,
  testimonials,
  gallery,
  selectedInquiryCourse,
  onClearInquiryCourse,
  onSubmitInquiry,
  onNavigate,
  onSelectDestinationForPackages,
  onOpenPackageModal,
  onOpenLightbox,
}: HomeViewProps) {
  const [packageFilter, setPackageFilter] = useState<'all' | PackageCategory>('all');
  const {
    ui,
    formatMsg,
    localizeDestination,
    localizePackage,
    localizeGalleryItem,
    localizeTestimonial,
    localizeSetting,
  } = useLanguage();

  const filteredPackages =
    packageFilter === 'all'
      ? packages
      : packages.filter((pkg) => pkg.categories.includes(packageFilter));

  const filterTabs: { id: 'all' | PackageCategory; label: string }[] = [
    { id: 'all', label: `${ui.sections.allLabel} (${packages.length})` },
    { id: 'open', label: ui.sections.openTrip },
    { id: 'private', label: ui.sections.privateTrip },
    { id: 'oneday', label: ui.sections.oneDayTrip },
    { id: 'multiday', label: ui.sections.multiDayTrip },
  ];

  const pillarIcons = [Anchor, HomeIcon, Users, ShieldCheck];
  const servicePillars = ui.dampier.pillars.map((pillar, idx) => ({
    icon: pillarIcons[idx % pillarIcons.length],
    title: pillar.title,
    description: pillar.description,
  }));

  const localizedSelectedCourse = selectedInquiryCourse
    ? (() => {
        const matchedPkg = packages.find(
          (p) => p.id === selectedInquiryCourse || p.name === selectedInquiryCourse
        );
        return matchedPkg ? localizePackage(matchedPkg).name : selectedInquiryCourse;
      })()
    : null;

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <section className="relative -mt-16 pt-20 sm:pt-24 pb-7 sm:pb-10 px-3.5 sm:px-gutter-md lg:px-gutter-xl min-h-[380px] sm:min-h-[450px] lg:min-h-[500px] flex items-center overflow-hidden">
        <ResilientImage
          src={settings.heroImageUrl || HERO_IMAGE.url}
          alt={HERO_IMAGE.alt}
          fallbackTitle={localizeSetting('heroHeadline', settings.heroHeadline)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dark-surface/95 via-dark-surface/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-dark-surface to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full py-4 sm:py-6">
          <article className="w-full max-w-lg rounded-xl bg-dark-surface-container/75 border border-dark-outline-variant/60 backdrop-blur-md p-4 sm:p-gutter-lg flex flex-col gap-3 sm:gap-4">
            <header className="flex flex-col gap-1.5">
              <h1 className="font-display text-[26px] leading-[32px] sm:text-[36px] sm:leading-[42px] lg:text-[42px] lg:leading-[48px] font-bold tracking-tight text-dark-on-surface text-balance">
                {localizeSetting('heroHeadline', settings.heroHeadline)}
              </h1>
            </header>

            <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty max-w-prose">
              {localizeSetting('heroDescription', settings.heroDescription)}
            </p>

            <footer className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('packages')}
                className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-4 sm:px-6 rounded-full bg-accent text-on-accent font-label text-label-sm sm:text-label-lg transition-colors duration-150 hover:bg-dark-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary active:scale-95 whitespace-nowrap cursor-pointer"
              >
                <span>{ui.hero.bookBtn}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('destinations')}
                className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-4 sm:px-5 rounded-full bg-dark-surface-container-low/90 border border-dark-outline-variant text-dark-on-surface font-label text-label-sm sm:text-label-lg transition-colors duration-150 hover:border-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-4 h-4 text-dark-primary" aria-hidden="true" />
                <span>{ui.hero.exploreBtn}</span>
              </button>
            </footer>
          </article>
        </div>
      </section>

      {/* 2. Destinasi Unggulan (4 Wilayah Utama) */}
      <section className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface">
        <div className="max-w-7xl mx-auto flex flex-col gap-5 sm:gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-gutter-md">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <h2 className="font-headline text-[22px] leading-[28px] sm:text-headline-lg text-dark-on-surface text-balance">
                {ui.sections.featuredDestinations}
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
                {ui.sections.featuredDestinationsSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('destinations')}
              className="self-start md:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface font-label text-label-sm hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{ui.sections.allFourRegions}</span>
              <ArrowRight className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-gutter-md items-stretch">
            {destinations.map((rawDest) => {
              const dest = localizeDestination(rawDest);
              return (
                <article
                  key={dest.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-lg bg-dark-surface-container border border-dark-outline-variant/50 h-40 sm:h-48 lg:h-52 transition-colors duration-300 hover:border-dark-primary/60"
                >
                  <ResilientImage
                    src={dest.heroImage}
                    alt={dest.name}
                    fallbackTitle={dest.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="relative z-10 p-2 sm:p-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-dark-surface/80 border border-dark-outline-variant/50 backdrop-blur-md font-mono text-[10px] sm:text-label-sm text-dark-primary">
                      {dest.attractions.length} {ui.sections.attractionsCount}
                    </span>
                  </div>
                  <div className="relative z-10 mt-auto p-2.5 sm:p-3.5 bg-gradient-to-t from-dark-surface via-dark-surface/90 to-transparent pt-8 flex flex-col gap-0.5 sm:gap-1">
                    <h3 className="font-title text-[14px] leading-[18px] sm:text-title-md text-dark-on-surface line-clamp-1">
                      {dest.name}
                    </h3>
                    <p className="hidden sm:line-clamp-1 font-body text-body-sm text-dark-on-surface-variant">
                      {dest.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectDestinationForPackages(dest.id)}
                      className="mt-0.5 self-start inline-flex items-center gap-1 text-[11px] sm:text-label-sm font-label text-accent hover:text-dark-secondary transition-colors cursor-pointer"
                    >
                      <span>{ui.sections.viewPackages}</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Paket Trip Populer */}
      <section id="packages" className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface-container-low/40 border-y border-dark-outline-variant/30">
        <div className="max-w-7xl mx-auto flex flex-col gap-5 sm:gap-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-gutter-md">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <h2 className="font-headline text-[22px] leading-[28px] sm:text-headline-lg text-dark-on-surface text-balance">
                {ui.sections.popularPackages}
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
                {ui.sections.popularPackagesSub}
              </p>
            </div>

            {/* Category Filter Pills */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap shrink-0"
              role="tablist"
              aria-label={ui.sections.popularPackages}
            >
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={packageFilter === tab.id}
                  onClick={() => setPackageFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-full font-label text-[12px] sm:text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    packageFilter === tab.id
                      ? 'bg-accent text-on-accent'
                      : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:border-dark-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 12 Raja Ampat Package Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-gutter-md items-stretch">
            {filteredPackages.map((rawPkg) => {
              const pkg = localizePackage(rawPkg);
              const rawDest = destinations.find((d) => d.id === rawPkg.destinationId);
              const destLabel = rawDest ? localizeDestination(rawDest).name : rawPkg.destinationId;
              const isPrivate = pkg.primaryCategory === 'private';
              const nextSchedule = pkg.schedules[0];
              const seatsLeft = nextSchedule
                ? Math.max(0, nextSchedule.maxCapacity - nextSchedule.bookedPax)
                : pkg.maxParticipants;
              return (
                <article
                  key={pkg.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-lg bg-dark-surface-container border border-dark-outline-variant/50 min-h-[220px] sm:min-h-[240px] transition-colors duration-300 hover:border-dark-primary/60"
                >
                  <ResilientImage
                    src={pkg.imageUrl}
                    alt={pkg.imageAlt}
                    fallbackTitle={pkg.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="relative z-10 w-full flex flex-wrap items-center justify-between gap-1.5 p-2.5 sm:p-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-[11px] whitespace-nowrap ${
                        isPrivate
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-accent text-on-accent'
                      }`}
                    >
                      {isPrivate ? ui.sections.privateTrip : ui.sections.openTrip}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-dark-surface/85 border border-dark-outline-variant/50 backdrop-blur-md font-mono text-[11px] text-dark-on-surface tabular-nums whitespace-nowrap">
                      {pkg.duration} / {formatIdr(pkg.priceIdr).replace('Rp', 'Rp ').replace(',00', '')}
                    </span>
                  </div>

                  <div className="relative z-10 mt-auto w-full p-3 sm:p-3.5 bg-gradient-to-t from-dark-surface via-dark-surface/95 to-transparent pt-10 flex flex-col gap-2">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-1.5 text-[11px] sm:text-body-sm text-dark-primary">
                        <span className="truncate">{destLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums whitespace-nowrap">
                          {formatMsg(ui.sections.quotaLeft, { n: seatsLeft })}
                        </span>
                      </div>
                      <h3 className="font-title text-[15px] leading-[20px] sm:text-title-md text-dark-on-surface line-clamp-1">
                        {pkg.name}
                      </h3>
                      <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                        {pkg.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => onOpenPackageModal(rawPkg)}
                        className="flex-1 inline-flex items-center justify-center px-2.5 py-1.5 rounded-full bg-accent text-on-accent font-label text-[12px] sm:text-label-sm hover:bg-dark-secondary transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {ui.sections.bookNow}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenPackageModal(rawPkg)}
                        className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-full bg-dark-surface-container-high/90 border border-dark-outline-variant text-dark-on-surface font-label text-[12px] sm:text-label-sm hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {ui.sections.packageDetail}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. INTI LAYANAN DAMPIER & Keunggulan Layanan */}
      <section className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-4 sm:p-gutter-lg lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-gutter-lg items-center">
            <div className="lg:col-span-6 flex flex-col gap-2.5 sm:gap-3">
              <span className="font-mono text-[11px] sm:text-label-sm text-accent tracking-wider uppercase">
                {ui.dampier.badge}
              </span>
              <h2 className="font-headline text-[22px] leading-[28px] sm:text-headline-lg text-dark-on-surface text-balance">
                {localizeSetting('dampierTitle', settings.dampierTitle)}
              </h2>
              <p className="font-title text-body-md sm:text-title-md text-dark-primary text-pretty">
                “{localizeSetting('dampierQuote', settings.dampierQuote)}”
              </p>
              <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
                {localizeSetting('dampierServiceConcept', settings.dampierServiceConcept)}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary transition-colors whitespace-nowrap"
                >
                  <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{ui.dampier.watchYoutube}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-label text-label-sm hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{ui.dampier.consultBtn}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-2.5 sm:gap-gutter-sm">
              {servicePillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/50 p-3 sm:p-gutter-md flex flex-col gap-1"
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-accent" aria-hidden="true" />
                    <h3 className="font-title text-[13px] sm:text-body-md font-semibold text-dark-on-surface">
                      {pillar.title}
                    </h3>
                    <p className="font-body text-[11px] sm:text-body-sm text-dark-on-surface-variant">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Testimoni Wisatawan */}
      <section className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface-container-low/40 border-t border-dark-outline-variant/30">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 sm:gap-gutter-lg">
          <div className="flex flex-col gap-1 max-w-2xl">
            <h2 className="font-headline text-[22px] leading-[28px] sm:text-headline-lg text-dark-on-surface text-balance">
              {ui.sections.testimonialsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-gutter-md items-stretch">
            {testimonials.map((rawItem) => {
              const item = localizeTestimonial(rawItem);
              return (
                <article
                  key={item.id}
                  className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-4 sm:p-gutter-md flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-2">
                    <Quote className="w-5 h-5 text-accent/80" aria-hidden="true" />
                    <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
                      “{item.quote}”
                    </p>
                  </div>
                  <div className="border-t border-dark-outline-variant/40 pt-2 flex flex-col gap-0.5">
                    <span className="font-title text-body-md font-semibold text-dark-on-surface">
                      {item.name}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 text-body-sm text-dark-primary">
                      <span>{item.origin}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.packageName}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Preview Galeri Foto */}
      <section className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 sm:gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
            <h2 className="font-headline text-[22px] leading-[28px] sm:text-headline-lg text-dark-on-surface text-balance">
              {ui.sections.galleryPreviewTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface font-label text-label-sm hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{ui.sections.openFullGallery}</span>
              <ArrowRight className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-gutter-sm">
            {gallery.slice(0, 4).map((rawItem) => {
              const item = localizeGalleryItem(rawItem);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenLightbox(rawItem)}
                  className="group relative h-28 sm:h-36 overflow-hidden rounded-lg bg-dark-surface-container border border-dark-outline-variant/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
                >
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-dark-surface via-dark-surface/80 to-transparent text-left">
                    <span className="font-label text-[11px] sm:text-label-sm text-dark-on-surface block truncate">
                      {item.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Ajakan Booking / Konsultasi */}
      <InquirySection
        settings={settings}
        selectedCourse={localizedSelectedCourse}
        onClearSelectedCourse={onClearInquiryCourse}
        onSubmitInquiry={onSubmitInquiry}
      />
    </div>
  );
}
