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
    <section className="py-section px-gutter-md lg:px-gutter-xl bg-dark-surface min-h-[80vh]">
      <div className="max-w-7xl mx-auto flex flex-col gap-gutter-xl">
        {/* Header & 4 Destination Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <h1 className="font-display text-headline-lg-mobile md:text-display-lg text-dark-on-surface text-balance">
              {ui.destinationsPage.title}
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              {ui.destinationsPage.subtitle}
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-gutter-sm shrink-0"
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
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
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
          <div className="lg:col-span-6 relative min-h-72 lg:min-h-[440px]">
            <ResilientImage
              src={activeDest.heroImage}
              alt={activeDest.name}
              fallbackTitle={activeDest.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/85 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface/85 border border-dark-outline-variant/60 font-mono text-label-sm text-dark-primary backdrop-blur-md">
                <MapPin className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>{activeDest.name}</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface">
                  {activeDest.name}
                </h2>
                <p className="font-title text-title-md text-dark-primary">
                  {activeDest.subtitle}
                </p>
              </div>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                {activeDest.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-label text-label-lg text-dark-on-surface">
                    {ui.destinationsPage.attractionsTitle}
                  </h3>
                  <ul className="flex flex-col gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
                    {activeDest.attractions.map((attr) => (
                      <li key={attr} className="flex items-start gap-2">
                        <span className="text-accent font-mono">·</span>
                        <span>{attr}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-label text-label-lg text-dark-on-surface">
                    {ui.destinationsPage.activitiesTitle}
                  </h3>
                  <ul className="flex flex-col gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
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

            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs border-t border-dark-outline-variant/40">
              <button
                type="button"
                onClick={() => onViewDestinationPackages(activeDest.id)}
                className="inline-flex items-center justify-center gap-2 h-11 px-gutter-xl rounded-full bg-accent text-on-accent font-label text-label-lg hover:bg-dark-secondary transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{ui.destinationsPage.viewPackagesBtn} ({relatedPackages.length})</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Galeri Foto Wilayah Destinasi */}
        <div className="flex flex-col gap-gutter-md">
          <h3 className="font-headline text-headline-sm text-dark-on-surface">
            {ui.destinationsPage.galleryTitle} {activeDest.name}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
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
                className="group relative aspect-[4/3] rounded-lg overflow-hidden bg-dark-surface-container border border-dark-outline-variant/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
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
        <div className="flex flex-col gap-gutter-md">
          <h3 className="font-headline text-headline-sm text-dark-on-surface">
            {ui.destinationsPage.relatedPackagesTitle} {activeDest.name}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {relatedPackages.map((rawPkg) => {
              const pkg = localizePackage(rawPkg);
              return (
                <article
                  key={pkg.id}
                  className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-44 w-full">
                    <ResilientImage
                      src={pkg.imageUrl}
                      alt={pkg.imageAlt}
                      fallbackTitle={pkg.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full font-label text-label-sm ${
                          pkg.primaryCategory === 'private'
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-accent text-on-accent'
                        }`}
                      >
                        {pkg.primaryCategory === 'private' ? ui.sections.privateTrip : ui.sections.openTrip}
                      </span>
                    </div>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-gutter-sm flex-1 justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2 text-body-sm">
                        <span className="font-mono text-dark-primary tabular-nums">{pkg.duration}</span>
                        <span className="font-mono text-dark-on-surface font-semibold tabular-nums">
                          {formatIdr(pkg.priceIdr)} / {formatUnit(pkg.priceUnit)}
                        </span>
                      </div>
                      <h4 className="font-title text-title-md text-dark-on-surface">
                        {pkg.name}
                      </h4>
                      <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                        {pkg.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenPackageModal(rawPkg)}
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary transition-colors cursor-pointer"
                    >
                      <span>{ui.sections.packageDetail} &amp; {ui.sections.bookNow}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
