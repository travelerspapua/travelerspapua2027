import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, PlayCircle, X } from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import { Destination, DestinationSlug, GalleryItem, SiteSettings } from '../data/store';
import { ResilientImage } from './ResilientImage';

interface GalleryViewProps {
  destinations: Destination[];
  gallery: GalleryItem[];
  settings: SiteSettings;
  lightboxItem: GalleryItem | null;
  onOpenLightbox: (item: GalleryItem) => void;
  onCloseLightbox: () => void;
}

export function GalleryView({
  destinations,
  gallery,
  settings,
  lightboxItem,
  onOpenLightbox,
  onCloseLightbox,
}: GalleryViewProps) {
  const [destFilter, setDestFilter] = useState<'all' | DestinationSlug>('all');
  const { ui, localizeDestination, localizeGalleryItem } = useLanguage();

  const filtered =
    destFilter === 'all'
      ? gallery
      : gallery.filter((item) => item.destinationId === destFilter);

  const destTabs: { id: 'all' | DestinationSlug; label: string }[] = [
    { id: 'all', label: `${ui.sections.allLabel} (${gallery.length})` },
    ...destinations.map((rawDest) => {
      const d = localizeDestination(rawDest);
      return {
        id: d.id,
        label: d.name.split('&')[0].split('(')[0].trim(),
      };
    }),
  ];

  const categoryLabels = ui.galleryPage.categories;

  const getDestShortName = (destId: string) => {
    const rawDest = destinations.find((d) => d.id === destId);
    if (!rawDest) return destId;
    return localizeDestination(rawDest).name.split('&')[0].split('(')[0].trim();
  };

  return (
    <section className="py-7 sm:py-11 px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface min-h-[80vh]">
      <div className="max-w-7xl mx-auto flex flex-col gap-5 sm:gap-gutter-lg">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-gutter-md">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <h1 className="font-display text-[24px] leading-[30px] sm:text-headline-lg md:text-display-lg text-dark-on-surface text-balance">
              {ui.galleryPage.title}
            </h1>
            <p className="font-body text-body-sm sm:text-body-md text-dark-on-surface-variant text-pretty">
              {ui.galleryPage.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0 sm:flex-wrap shrink-0">
            {destTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDestFilter(tab.id)}
                className={`px-3 py-1.5 rounded-full font-label text-[12px] sm:text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  destFilter === tab.id
                    ? 'bg-accent text-on-accent'
                    : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:border-dark-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* YouTube Video Highlight Banner */}
        <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-3.5 sm:p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center shrink-0">
              <PlayCircle className="w-5 h-5 text-accent" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-0.5">
              <h2 className="font-title text-[15px] sm:text-title-md text-dark-on-surface">
                {ui.galleryPage.youtubeTitle}
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                {ui.galleryPage.youtubeDesc}
              </p>
            </div>
          </div>
          <a
            href={settings.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-on-accent font-label text-[12px] sm:text-label-sm hover:bg-dark-secondary transition-colors whitespace-nowrap shrink-0"
          >
            <span>{ui.galleryPage.openYoutube}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Responsive Photo Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-gutter-md">
          {filtered.map((rawItem) => {
            const item = localizeGalleryItem(rawItem);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenLightbox(rawItem)}
                className="group relative flex flex-col justify-between text-left overflow-hidden rounded-lg bg-dark-surface-container border border-dark-outline-variant/50 h-32 sm:h-44 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
              >
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="relative z-10 p-2 sm:p-2.5 flex items-center justify-between gap-1 w-full">
                  <span className="px-2 py-0.5 rounded-full bg-dark-surface/80 border border-dark-outline-variant/50 backdrop-blur-md font-label text-[10px] sm:text-[11px] text-dark-primary truncate max-w-[70%]">
                    {getDestShortName(item.destinationId)}
                  </span>
                  {item.videoUrl && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-on-accent font-label text-[10px] sm:text-[11px] shrink-0">
                      <PlayCircle className="w-3 h-3" aria-hidden="true" />
                      <span className="hidden sm:inline">{ui.galleryPage.videoBadge}</span>
                    </span>
                  )}
                </div>
                <div className="relative z-10 mt-auto w-full p-2 sm:p-3 bg-gradient-to-t from-dark-surface via-dark-surface/90 to-transparent pt-7 flex flex-col gap-0.5">
                  <span className="font-mono text-[10px] sm:text-[11px] text-accent">
                    {categoryLabels[item.category]}
                  </span>
                  <h3 className="font-title text-[13px] leading-[17px] sm:text-body-md font-semibold text-dark-on-surface line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="hidden sm:line-clamp-1 font-body text-[11px] sm:text-body-sm text-dark-on-surface-variant">
                    {item.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <LightboxModal
          items={filtered.length > 0 ? filtered : gallery}
          current={lightboxItem}
          onSelect={onOpenLightbox}
          onClose={onCloseLightbox}
        />
      )}
    </section>
  );
}

interface LightboxModalProps {
  items: GalleryItem[];
  current: GalleryItem;
  onSelect: (item: GalleryItem) => void;
  onClose: () => void;
}

export function LightboxModal({
  items,
  current,
  onSelect,
  onClose,
}: LightboxModalProps) {
  const { ui, localizeGalleryItem } = useLanguage();
  const localizedCurrent = localizeGalleryItem(current);
  const currentIndex = items.findIndex((i) => i.id === current.id);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;

  const goPrev = () => {
    const prevIdx = (safeIndex - 1 + items.length) % items.length;
    onSelect(items[prevIdx]);
  };

  const goNext = () => {
    const nextIdx = (safeIndex + 1) % items.length;
    onSelect(items[nextIdx]);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        const prevIdx = (safeIndex - 1 + items.length) % items.length;
        onSelect(items[prevIdx]);
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        const nextIdx = (safeIndex + 1) % items.length;
        onSelect(items[nextIdx]);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [items, safeIndex, onClose, onSelect]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={localizedCurrent.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-gutter-md bg-dark-surface/92 backdrop-blur-md"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-xl bg-dark-surface-container border border-dark-outline-variant/70 flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label={ui.galleryPage.closeLightbox}
          className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface/85 border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="relative aspect-[16/10] max-h-[55vh] w-full bg-dark-surface">
          <ResilientImage
            src={localizedCurrent.imageUrl}
            alt={localizedCurrent.title}
            fallbackTitle={localizedCurrent.title}
            className="w-full h-full object-cover"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label={ui.galleryPage.prevPhoto}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-dark-surface/80 border border-dark-outline-variant text-dark-on-surface flex items-center justify-center hover:bg-dark-surface-container-high cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={ui.galleryPage.nextPhoto}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-dark-surface/80 border border-dark-outline-variant text-dark-on-surface flex items-center justify-center hover:bg-dark-surface-container-high cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <div className="p-3.5 sm:p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 text-label-sm text-dark-primary capitalize">
              <span>{localizedCurrent.destinationId}</span>
              <span aria-hidden="true">·</span>
              <span>{ui.galleryPage.categories[localizedCurrent.category]}</span>
            </div>
            <h3 className="font-title text-title-md text-dark-on-surface">
              {localizedCurrent.title}
            </h3>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              {localizedCurrent.caption}
            </p>
          </div>
          {localizedCurrent.videoUrl && (
            <a
              href={localizedCurrent.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary whitespace-nowrap shrink-0"
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
              <span>{ui.galleryPage.watchOnYoutube}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
