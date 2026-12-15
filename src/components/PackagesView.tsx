import { useState } from 'react';
import { Calendar, CheckCircle2, Users } from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import {
  Destination,
  DestinationSlug,
  formatIdr,
  PackageCategory,
  TravelPackage,
} from '../data/store';
import { ResilientImage } from './ResilientImage';

interface PackagesViewProps {
  destinations: Destination[];
  packages: TravelPackage[];
  initialDestinationFilter: 'all' | DestinationSlug;
  onDestinationFilterChange: (dest: 'all' | DestinationSlug) => void;
  onOpenPackageModal: (pkg: TravelPackage) => void;
}

export function PackagesView({
  destinations,
  packages,
  initialDestinationFilter,
  onDestinationFilterChange,
  onOpenPackageModal,
}: PackagesViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | PackageCategory>('all');
  const {
    ui,
    formatMsg,
    formatUnit,
    localizeDestination,
    localizePackage,
  } = useLanguage();

  const filtered = packages.filter((pkg) => {
    const matchesCat =
      categoryFilter === 'all' || pkg.categories.includes(categoryFilter);
    const matchesDest =
      initialDestinationFilter === 'all' ||
      pkg.destinationId === initialDestinationFilter;
    return matchesCat && matchesDest;
  });

  const categories: { id: 'all' | PackageCategory; label: string }[] = [
    { id: 'all', label: ui.packagesPage.allCategories },
    { id: 'open', label: ui.sections.openTrip },
    { id: 'private', label: ui.sections.privateTrip },
    { id: 'oneday', label: ui.sections.oneDayTrip },
    { id: 'multiday', label: ui.sections.multiDayTrip },
  ];

  const getDestName = (slug: DestinationSlug) => {
    const found = destinations.find((d) => d.id === slug);
    return found ? localizeDestination(found).name : slug;
  };

  return (
    <section className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface min-h-[80vh]">
      <div className="max-w-7xl mx-auto flex flex-col gap-5 sm:gap-gutter-lg">
        {/* Heading */}
        <div className="flex flex-col gap-1.5 max-w-3xl">
          <h1 className="font-display text-[24px] leading-[30px] sm:text-headline-lg md:text-display-lg text-dark-on-surface text-balance">
            {ui.packagesPage.title}
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
            {ui.packagesPage.subtitle}
          </p>
        </div>

        {/* Filters Row */}
        <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-3 sm:p-gutter-md flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-gutter-md">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0 sm:flex-wrap" role="tablist" aria-label={ui.packagesPage.title}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={categoryFilter === cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-full font-label text-[12px] sm:text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  categoryFilter === cat.id
                    ? 'bg-accent text-on-accent'
                    : 'bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant hover:border-dark-primary'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0 sm:flex-wrap">
            <button
              type="button"
              onClick={() => onDestinationFilterChange('all')}
              className={`px-2.5 py-1.5 rounded-full font-label text-[12px] sm:text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                initialDestinationFilter === 'all'
                  ? 'bg-dark-primary text-dark-on-primary'
                  : 'bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant hover:border-dark-primary'
              }`}
            >
              {ui.packagesPage.allRegions}
            </button>
            {destinations.map((rawDest) => {
              const dest = localizeDestination(rawDest);
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => onDestinationFilterChange(dest.id)}
                  className={`px-2.5 py-1.5 rounded-full font-label text-[12px] sm:text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    initialDestinationFilter === dest.id
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant hover:border-dark-primary'
                  }`}
                >
                  {dest.name.split('&')[0].split('(')[0].trim()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Packages Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-title text-title-md text-dark-on-surface">
              {ui.packagesPage.emptyFilter}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                onDestinationFilterChange('all');
              }}
              className="px-gutter-lg py-2 rounded-full bg-accent text-on-accent font-label text-label-sm cursor-pointer"
            >
              {ui.packagesPage.showAllPackages}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-gutter-md items-stretch">
            {filtered.map((rawPkg) => {
              const pkg = localizePackage(rawPkg);
              const isPrivate = pkg.primaryCategory === 'private';
              const nextSchedule = pkg.schedules.find((s) => s.status === 'Open') || pkg.schedules[0];
              const remainingSeats = nextSchedule
                ? Math.max(0, nextSchedule.maxCapacity - nextSchedule.bookedPax)
                : pkg.maxParticipants;

              return (
                <article
                  key={pkg.id}
                  className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 overflow-hidden flex flex-col justify-between transition-colors hover:border-dark-primary/60"
                >
                  <div>
                    <div className="relative h-36 sm:h-40 w-full overflow-hidden">
                      <ResilientImage
                        src={pkg.imageUrl}
                        alt={pkg.imageAlt}
                        fallbackTitle={pkg.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container via-transparent to-transparent" />
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-[11px] whitespace-nowrap ${
                            isPrivate
                              ? 'bg-dark-primary text-dark-on-primary'
                              : 'bg-accent text-on-accent'
                          }`}
                        >
                          {isPrivate ? ui.sections.privateTrip : ui.sections.openTrip}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-dark-surface/85 border border-dark-outline-variant/50 backdrop-blur-md font-mono text-[11px] text-dark-on-surface tabular-nums whitespace-nowrap">
                          {pkg.duration}
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 sm:p-gutter-md flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-dark-primary">
                        <span>{getDestName(pkg.destinationId)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {pkg.categories.includes('oneday')
                            ? ui.sections.oneDayTrip
                            : ui.sections.multiDayTrip}
                        </span>
                      </div>

                      <h2 className="font-headline text-[15px] leading-[20px] sm:text-title-md text-dark-on-surface line-clamp-1">
                        {pkg.name}
                      </h2>

                      <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                        {pkg.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[12px] text-dark-on-surface-variant font-mono tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                          <span>{formatMsg(ui.packagesPage.maxPeople, { n: pkg.maxParticipants })}</span>
                        </span>
                        {nextSchedule && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-dark-primary" aria-hidden="true" />
                            <span>
                              {nextSchedule.departureDate} ({remainingSeats} {ui.packagesPage.seatsUnit})
                            </span>
                          </span>
                        )}
                      </div>

                      <ul className="flex flex-col gap-1 pt-0.5 text-[12px] sm:text-body-sm text-dark-on-surface-variant">
                        {pkg.facilities.slice(0, 3).map((fac) => (
                          <li key={fac} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-dark-primary shrink-0" aria-hidden="true" />
                            <span className="truncate">{fac}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-3.5 sm:p-gutter-md pt-0 flex flex-col gap-2.5">
                    <div className="border-t border-dark-outline-variant/40 pt-2 flex items-baseline justify-between gap-2">
                      <span className="font-label text-[11px] sm:text-label-sm text-dark-on-surface-variant">
                        {ui.packagesPage.startingFrom}
                      </span>
                      <span className="font-mono text-[15px] sm:text-title-md text-dark-primary font-semibold tabular-nums">
                        {formatIdr(pkg.priceIdr)}{' '}
                        <span className="text-[11px] sm:text-body-sm font-normal text-dark-on-surface-variant">
                          / {formatUnit(pkg.priceUnit)}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenPackageModal(rawPkg)}
                        className="flex-1 py-2 px-3 rounded-full bg-accent text-on-accent font-label text-[12px] sm:text-label-sm hover:bg-dark-secondary transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {ui.sections.bookNow}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenPackageModal(rawPkg)}
                        className="py-2 px-3 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-label text-[12px] sm:text-label-sm hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {ui.sections.packageDetail}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
