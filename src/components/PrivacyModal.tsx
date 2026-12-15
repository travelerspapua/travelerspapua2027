import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  const { ui } = useLanguage();

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-gutter-md bg-dark-surface/85 backdrop-blur-md"
    >
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-dark-surface-container border border-dark-outline-variant/70 p-4 sm:p-gutter-lg flex flex-col gap-3.5">
        <button
          type="button"
          onClick={onClose}
          aria-label={ui.privacy.closeLabel}
          className="absolute top-4 right-4 inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface/80 border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-gutter-sm">
          <ShieldCheck className="w-6 h-6 text-dark-primary shrink-0" aria-hidden="true" />
          <h2
            id="privacy-modal-title"
            className="font-headline text-headline-sm text-dark-on-surface"
          >
            {ui.privacy.title}
          </h2>
        </div>

        <div className="flex flex-col gap-gutter-sm font-body text-body-sm text-dark-on-surface-variant">
          <p>{ui.privacy.p1}</p>
          <p>{ui.privacy.p2}</p>
          <p>{ui.privacy.p3}</p>
        </div>

        <div className="pt-gutter-xs flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded-full bg-accent text-on-accent font-label text-label-lg hover:bg-dark-secondary transition-colors duration-150 cursor-pointer"
          >
            {ui.privacy.ackBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
