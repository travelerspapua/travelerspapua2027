import { useState } from 'react';
import { ArrowRight, Compass, MapPin } from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import {
  Destination,
  DestinationSlug,
  formatIdr,
  GalleryItem,
  TravelPackage,
} from '../data/store';
import { ResilientImage } from './ResilientImage';

interface DestinationsViewProps {
  destinations: Destination[];
  packages: TravelPackage[];
  onViewDestinationPackages: (destId: DestinationSlug) => void;
  onOpenPackageModal: (pkg: TravelPackage) => void;
  onOpenLightbox: (item: GalleryItem) => void;
}

export function DestinationsView({
  destinations,
  packages,
  onViewDestinationPackages,
  onOpenPackageModal,
  onOpenLightbox,
}: DestinationsViewProps) {
  const [selectedSlug, setSelectedSlug] = useState<DestinationSlug>('waigeo');
  const {
    ui,
    formatUnit,
    localizeDestination,
    localizePackage,
  } = useLanguage();

  const rawActiveDest =
    destinations.find((d) => d.id === selectedSlug) || destinations[0];

  if (!rawActiveDest) {
    return (
      <section className="py-section px-gutter-md lg:px-gutter-xl bg-dark-surface min-h-[70vh] flex items-center justify-center">
        <p className="font-body text-body-md text-dark-on-surface-variant">
          {ui.destinationsPage.emptyState}
        </p>
      </section>
    );
  }

  const activeDest = localizeDestination(rawActiveDest);
  const relatedPackages = packages.filter(
    (pkg) => pkg.destinationId === activeDest.id
  );

  return (
    <section className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface min-h-[80vh]">
      <div className="max-w-7xl mx-auto flex flex-col gap-5 sm:gap-gutter-lg">
        {/* Header & 4 Destination Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-gutter-md">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <h1 className="font-display text-[24px] leading-[30px] sm:text-headline-lg md:text-display-lg text-dark-on-surface text-balance">
              {ui.destinationsPage.title}
            </h1>
            <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
              {ui.destinationsPage.subtitle}
            </p>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap shrink-0"
            role="tablist"
            aria-label={ui.destinationsPage.title}
          >
            {destinations.map((rawDest) => {
              const dest = localizeDestination(rawDest);
              return (
                <button
                  key={dest.id}
                  type="button"
                  role="tab"
                  aria-selected={activeDest.id === dest.id}
                  onClick={() => setSelectedSlug(dest.id)}
                  className={`px-3 py-1.5 rounded-full font-label text-[12px] sm:text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeDest.id === dest.id
                      ? 'bg-accent text-on-accent'
                      : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:border-dark-primary'
                  }`}
                >
                  {dest.name.split('&')[0].split('(')[0].trim()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Destination Showcase */}
        <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative h-44 sm:h-56 lg:h-auto lg:min-h-[290px]">
            <ResilientImage
              src={activeDest.heroImage}
              alt={activeDest.name}
              fallbackTitle={activeDest.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/85 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dark-surface/85 border border-dark-outline-variant/60 font-mono text-[11px] sm:text-label-sm text-dark-primary backdrop-blur-md">
                <MapPin className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                <span>{activeDest.name}</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 p-4 sm:p-gutter-lg flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-headline text-[20px] leading-[26px] sm:text-headline-lg text-dark-on-surface">
                  {activeDest.name}
                </h2>
                <p className="font-title text-body-md sm:text-title-md text-dark-primary">
                  {activeDest.subtitle}
                </p>
              </div>
              <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
                {activeDest.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="flex flex-col gap-1">
                  <h3 className="font-label text-label-sm sm:text-label-lg text-dark-on-surface">
                    {ui.destinationsPage.attractionsTitle}
                  </h3>
                  <ul className="flex flex-col gap-1 font-body text-body-sm text-dark-on-surface-variant">
                    {activeDest.attractions.map((attr) => (
                      <li key={attr} className="flex items-start gap-2">
                        <span className="text-accent font-mono">·</span>
                        <span>{attr}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="font-label text-label-sm sm:text-label-lg text-dark-on-surface">
                    {ui.destinationsPage.activitiesTitle}
                  </h3>
                  <ul className="flex flex-col gap-1 font-body text-body-sm text-dark-on-surface-variant">
                    {activeDest.activities.map((act) => (
                      <li key={act} className="flex items-start gap-2">
                        <Compass className="w-3.5 h-3.5 text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-dark-outline-variant/40">
              <button
                type="button"
                onClick={() => onViewDestinationPackages(activeDest.id)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-5 rounded-full bg-accent text-on-accent font-label text-label-sm sm:text-label-lg hover:bg-dark-secondary transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{ui.destinationsPage.viewPackagesBtn} ({relatedPackages.length})</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Galeri Foto Wilayah Destinasi */}
        <div className="flex flex-col gap-3">
          <h3 className="font-headline text-[18px] sm:text-headline-sm text-dark-on-surface">
            {ui.destinationsPage.galleryTitle} {activeDest.name}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-gutter-sm">
            {activeDest.gallery.map((imgUrl, idx) => (
              <button
                key={`${activeDest.id}-gal-${idx}`}
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    id: `${activeDest.id}-${idx}`,
                    destinationId: activeDest.id,
                    category: 'destinasi',
                    title: `${activeDest.name} — ${idx + 1}`,
                    caption: activeDest.subtitle,
                    imageUrl: imgUrl,
                  })
                }
                className="group relative h-24 sm:h-32 rounded-lg overflow-hidden bg-dark-surface-container border border-dark-outline-variant/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
              >
                <ResilientImage
                  src={imgUrl}
                  alt={`${activeDest.name} ${idx + 1}`}
                  fallbackTitle={activeDest.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Paket Trip Terkait */}
        <div className="flex flex-col gap-3">
          <h3 className="font-headline text-[18px] sm:text-headline-sm text-dark-on-surface">
            {ui.destinationsPage.relatedPackagesTitle} {activeDest.name}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-gutter-md">
            {relatedPackages.map((rawPkg) => {
              const pkg = localizePackage(rawPkg);
              return (
                <article
                  key={pkg.id}
                  className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-32 sm:h-36 w-full">
                    <ResilientImage
                      src={pkg.imageUrl}
                      alt={pkg.imageAlt}
                      fallbackTitle={pkg.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-[11px] ${
                          pkg.primaryCategory === 'private'
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-accent text-on-accent'
                        }`}
                      >
                        {pkg.primaryCategory === 'private' ? ui.sections.privateTrip : ui.sections.openTrip}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 sm:p-gutter-md flex flex-col gap-2.5 flex-1 justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2 text-[12px] sm:text-body-sm">
                        <span className="font-mono text-dark-primary tabular-nums">{pkg.duration}</span>
                        <span className="font-mono text-dark-on-surface font-semibold tabular-nums">
                          {formatIdr(pkg.priceIdr)} / {formatUnit(pkg.priceUnit)}
                        </span>
                      </div>
                      <h4 className="font-title text-[15px] sm:text-title-md text-dark-on-surface">
                        {pkg.name}
                      </h4>
                      <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                        {pkg.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenPackageModal(rawPkg)}
                      className="w-full mt-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-accent text-on-accent font-label text-[12px] sm:text-label-sm hover:bg-dark-secondary transition-colors cursor-pointer"
                    >
                      <span>{ui.sections.packageDetail} &amp; {ui.sections.bookNow}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
