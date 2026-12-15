import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import {
  BookingRecord,
  Destination,
  formatIdr,
  SiteSettings,
  TravelPackage,
  UserAccount,
} from '../data/store';
import { ResilientImage } from './ResilientImage';

interface TripModalProps {
  pkg: TravelPackage | null;
  destinations: Destination[];
  settings: SiteSettings;
  currentUser: UserAccount | null;
  onClose: () => void;
  onCreateBooking: (input: {
    pkg: TravelPackage;
    scheduleId: string;
    paxCount: number;
    guestName: string;
    guestPhone: string;
    guestEmail: string;
    notes?: string;
  }) =>
    | Promise<{ ok: boolean; error?: string; booking?: BookingRecord }>
    | { ok: boolean; error?: string; booking?: BookingRecord };
  onGoToPortal: () => void;
}

export function TripModal({
  pkg,
  destinations,
  settings,
  currentUser,
  onClose,
  onCreateBooking,
  onGoToPortal,
}: TripModalProps) {
  const {
    ui,
    formatMsg,
    formatUnit,
    localizePackage,
    localizeDestination,
    translateBookingStatus,
    translatePaymentStatus,
  } = useLanguage();

  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [pax, setPax] = useState(2);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<BookingRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!pkg) return;
    setErrorMsg(null);
    setCreatedBooking(null);
    const firstOpen = pkg.schedules.find((s) => s.maxCapacity - s.bookedPax > 0) || pkg.schedules[0];
    setSelectedScheduleId(firstOpen ? firstOpen.id : '');
    setPax(pkg.primaryCategory === 'private' ? Math.min(4, pkg.maxParticipants) : 2);
    if (currentUser) {
      setName(currentUser.name);
      setPhone(currentUser.phone);
      setEmail(currentUser.email);
    } else {
      setName('');
      setPhone('');
      setEmail('');
    }
    setNotes('');
  }, [pkg, currentUser]);

  useEffect(() => {
    if (!pkg) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [pkg, onClose]);

  const activeSchedule = useMemo(
    () => pkg?.schedules.find((s) => s.id === selectedScheduleId) || pkg?.schedules[0],
    [pkg, selectedScheduleId]
  );

  const remainingSeats = activeSchedule
    ? Math.max(0, activeSchedule.maxCapacity - activeSchedule.bookedPax)
    : 0;

  const estimatedTotal = useMemo(() => {
    if (!pkg) return 0;
    const validPax = Math.max(1, pax);
    return pkg.priceUnit === 'pax' ? pkg.priceIdr * validPax : pkg.priceIdr;
  }, [pkg, pax]);

  if (!pkg) return null;

  const displayPkg = localizePackage(pkg);
  const rawDest = destinations.find((d) => d.id === pkg.destinationId);
  const destName = rawDest ? localizeDestination(rawDest).name : pkg.destinationId;
  const isPrivate = displayPkg.primaryCategory === 'private';
  const dpAmount = Math.round((estimatedTotal * settings.defaultDpPercent) / 100);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!activeSchedule) {
      setErrorMsg(ui.tripModal.errNoSchedule);
      return;
    }
    if (remainingSeats <= 0) {
      setErrorMsg(ui.tripModal.errFull);
      return;
    }
    if (pax > remainingSeats) {
      setErrorMsg(formatMsg(ui.tripModal.errExceeds, { pax, left: remainingSeats }));
      return;
    }
    if (!name.trim() || !phone.trim()) {
      setErrorMsg(ui.tripModal.errMissingContact);
      return;
    }

    setSubmitting(true);
    try {
      const result = await onCreateBooking({
        pkg,
        scheduleId: activeSchedule.id,
        paxCount: pax,
        guestName: name.trim(),
        guestPhone: phone.trim(),
        guestEmail: email.trim() || 'tamu@travelerspapua.com',
        notes: notes.trim(),
      });

      if (!result.ok || !result.booking) {
        setErrorMsg(result.error || ui.tripModal.errGeneric);
        return;
      }

      setCreatedBooking(result.booking);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-trip-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-gutter-md bg-dark-surface/85 backdrop-blur-md"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-dark-surface-container border border-dark-outline-variant/70 grid grid-cols-1 lg:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label={ui.tripModal.closeLabel}
          className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface/85 border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Left Column: Detail, Itinerary, Included & Excluded */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="relative h-36 sm:h-44 w-full overflow-hidden shrink-0">
            <ResilientImage
              src={displayPkg.imageUrl}
              alt={displayPkg.imageAlt}
              fallbackTitle={displayPkg.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container via-dark-surface/40 to-transparent" />
            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-12">
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-[11px] sm:text-label-sm ${
                  isPrivate
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'bg-accent text-on-accent'
                }`}
              >
                {isPrivate ? ui.sections.privateTrip : ui.sections.openTrip}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-dark-surface/85 border border-dark-outline-variant/60 backdrop-blur-md font-mono text-[11px] sm:text-label-sm text-dark-on-surface tabular-nums">
                {displayPkg.duration} · {formatIdr(displayPkg.priceIdr)} / {formatUnit(displayPkg.priceUnit)}
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-gutter-lg flex flex-col gap-3.5">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[12px] sm:text-label-sm text-dark-primary">
                {destName} · {formatMsg(ui.tripModal.maxParticipants, { n: displayPkg.maxParticipants })}
              </span>
              <h2 id="modal-trip-title" className="font-headline text-[19px] sm:text-headline-sm text-dark-on-surface">
                {displayPkg.name}
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                {displayPkg.description}
              </p>
            </div>

            {/* Itinerary */}
            <div className="flex flex-col gap-1.5">
              <h3 className="font-label text-label-sm sm:text-label-lg text-dark-on-surface">
                {ui.tripModal.itineraryTitle}
              </h3>
              <ul className="flex flex-col gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
                {displayPkg.itinerary.map((item, idx) => (
                  <li key={`${item.day}-${idx}`} className="flex items-start gap-2.5">
                    <span className="font-mono text-[12px] sm:text-label-sm text-accent shrink-0 min-w-12 pt-0.5">
                      {item.day}
                    </span>
                    <span>{item.description}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Termasuk & Tidak Termasuk */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-dark-outline-variant/40">
              <div className="flex flex-col gap-1">
                <h4 className="font-label text-label-sm text-dark-primary">
                  {ui.tripModal.includedTitle}
                </h4>
                <ul className="flex flex-col gap-1 font-body text-body-sm text-dark-on-surface-variant">
                  {displayPkg.included.map((inc, idx) => (
                    <li key={`${inc}-${idx}`} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="font-label text-label-sm text-dark-secondary">
                  {ui.tripModal.excludedTitle}
                </h4>
                <ul className="flex flex-col gap-1 font-body text-body-sm text-dark-on-surface-variant">
                  {displayPkg.excluded.map((exc, idx) => (
                    <li key={`${exc}-${idx}`} className="flex items-start gap-1.5">
                      <span className="text-dark-secondary font-mono">×</span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Fasilitas */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {displayPkg.facilities.map((fac, idx) => (
                <span
                  key={`${fac}-${idx}`}
                  className="px-2.5 py-0.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant/60 font-label text-[11px] sm:text-label-sm text-dark-on-surface-variant"
                >
                  {fac}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Capacity-Safe Booking Form */}
        <div className="lg:col-span-5 bg-dark-surface-container-low/95 border-t lg:border-t-0 lg:border-l border-dark-outline-variant/50 p-4 sm:p-gutter-lg flex flex-col justify-between gap-3.5">
          {createdBooking ? (
            <div className="flex flex-col gap-gutter-md my-auto">
              <div className="rounded-xl bg-dark-surface-container border border-dark-primary/50 p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-2 text-dark-primary">
                  <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <h3 className="font-headline text-title-md text-dark-on-surface">
                    {ui.tripModal.confirmedTitle}
                  </h3>
                </div>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {ui.tripModal.confirmedDesc}
                </p>
                <div className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-3 flex flex-col gap-1 text-body-sm font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-dark-on-surface-variant">{ui.tripModal.bookingCode}</span>
                    <span className="text-accent font-semibold">{createdBooking.bookingCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-on-surface-variant">{ui.tripModal.bookingStatus}</span>
                    <span className="text-dark-primary">
                      {translateBookingStatus(createdBooking.bookingStatus)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-on-surface-variant">{ui.tripModal.paymentStatus}</span>
                    <span className="text-dark-secondary">
                      {translatePaymentStatus(createdBooking.paymentStatus)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-on-surface-variant">{ui.tripModal.totalBill}</span>
                    <span className="text-dark-on-surface">{formatIdr(createdBooking.totalAmountIdr)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-on-surface-variant">
                      {formatMsg(ui.tripModal.dpLabel, { pct: settings.defaultDpPercent })}
                    </span>
                    <span className="text-dark-primary">{formatIdr(createdBooking.dpAmountIdr)}</span>
                  </div>
                </div>

                <div className="text-body-sm text-dark-on-surface-variant bg-dark-surface-container-low/70 rounded-lg p-3 border border-dark-outline-variant/40">
                  <p className="font-label text-label-sm text-dark-on-surface">
                    {ui.tripModal.manualTransferTitle}
                  </p>
                  <p className="font-mono text-label-sm text-dark-primary mt-1">
                    {settings.bankName} · {settings.bankAccountNumber}
                  </p>
                  <p className="text-body-sm">
                    {ui.tripModal.accountHolderPrefix} {settings.bankAccountHolder}
                  </p>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToPortal();
                    }}
                    className="w-full py-3 px-4 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary transition-colors cursor-pointer"
                  >
                    {ui.tripModal.uploadProofBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 px-4 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface font-label text-label-sm hover:border-dark-primary transition-colors cursor-pointer"
                  >
                    {ui.tripModal.closeBtn}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <h3 className="font-title text-title-md text-dark-on-surface">
                  {ui.tripModal.bookThisTitle}
                </h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {ui.tripModal.bookThisDesc}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm" noValidate>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.tripModal.selectSchedule}
                  </span>
                  <select
                    value={selectedScheduleId}
                    onChange={(e) => setSelectedScheduleId(e.target.value)}
                    className="w-full rounded-full bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md text-dark-on-surface focus:outline-none focus:border-dark-primary"
                  >
                    {pkg.schedules.map((sch) => {
                      const left = Math.max(0, sch.maxCapacity - sch.bookedPax);
                      return (
                        <option key={sch.id} value={sch.id}>
                          {sch.departureDate} —{' '}
                          {left > 0
                            ? formatMsg(ui.tripModal.seatsAvailable, { n: left })
                            : ui.tripModal.fullLabel}
                        </option>
                      );
                    })}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {formatMsg(ui.tripModal.participantsCount, { n: remainingSeats })}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, remainingSeats)}
                    value={pax}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      setPax(Number.isNaN(v) ? 1 : Math.max(1, v));
                    }}
                    className="w-full rounded-full bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md text-dark-on-surface tabular-nums focus:outline-none focus:border-dark-primary"
                  />
                </label>

                <div className="rounded-lg bg-dark-surface-container border border-dark-outline-variant/60 px-gutter-md py-2.5 flex flex-col gap-1 font-mono text-label-sm tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-dark-on-surface-variant">
                      {pkg.priceUnit === 'pax'
                        ? formatMsg(ui.tripModal.totalForPax, { n: pax })
                        : ui.tripModal.totalPackagePrice}
                    </span>
                    <span className="text-dark-on-surface font-semibold">
                      {formatIdr(estimatedTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dark-on-surface-variant">
                      {formatMsg(ui.tripModal.minDp, { pct: settings.defaultDpPercent })}
                    </span>
                    <span className="text-dark-primary">{formatIdr(dpAmount)}</span>
                  </div>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.tripModal.customerName}
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={ui.authModal.fullNamePlaceholder}
                    className="w-full rounded-full bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.tripModal.whatsappNumber}
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+62 812-3456-7890"
                    className="w-full rounded-full bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.tripModal.emailForTicket}
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-full bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.tripModal.specialNotes}
                  </span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={ui.tripModal.notesPlaceholder}
                    className="w-full rounded-full bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
                  />
                </label>

                {errorMsg && (
                  <div className="rounded-lg bg-dark-on-error/30 border border-dark-error/60 p-3 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-dark-error shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="font-body text-body-sm text-dark-on-surface">{errorMsg}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={remainingSeats <= 0 || submitting}
                  className="mt-1 w-full inline-flex items-center justify-center gap-2 h-12 px-gutter-lg rounded-full bg-accent text-on-accent font-label text-label-lg hover:bg-dark-secondary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>
                    {remainingSeats > 0 ? ui.tripModal.confirmBookingBtn : ui.tripModal.capacityFullBtn}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
