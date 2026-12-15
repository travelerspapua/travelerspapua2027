import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  LogOut,
  MessageCircle,
  QrCode,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import {
  AppDatabase,
  BookingRecord,
  formatIdr,
  TravelPackage,
  UserAccount,
  UserRole,
} from '../data/store';
import { AdminActions, AdminFullControl } from './AdminFullControl';

interface PortalViewProps {
  db: AppDatabase;
  currentUser: UserAccount;
  isMysqlMode?: boolean;
  onSwitchRole: (role: UserRole) => void;
  onLogout: () => void;
  onOpenETicket: (booking: BookingRecord) => void;
  onSubmitPaymentProof: (input: {
    bookingId: string;
    paymentType: 'DP' | 'Pelunasan';
    amountIdr: number;
    bankName: string;
    senderName: string;
    proofFileName: string;
  }) => void;
  onSubmitTripReport: (input: {
    scheduleId: string;
    packageName: string;
    departureDate: string;
    totalGuests: number;
    tripStatus: 'Terjadwal' | 'Berjalan' | 'Selesai';
    summary: string;
  }) => void;
  onPartnerCreateBooking: (input: {
    pkg: TravelPackage;
    scheduleId: string;
    paxCount: number;
    guestName: string;
    guestPhone: string;
    guestEmail: string;
    guestDocumentName?: string;
  }) =>
    | Promise<{ ok: boolean; error?: string; booking?: BookingRecord }>
    | { ok: boolean; error?: string; booking?: BookingRecord };
  adminActions: AdminActions;
}

export function PortalView({
  db,
  currentUser,
  isMysqlMode = false,
  onSwitchRole,
  onLogout,
  onOpenETicket,
  onSubmitPaymentProof,
  onSubmitTripReport,
  onPartnerCreateBooking,
  adminActions,
}: PortalViewProps) {
  const {
    portal: pt,
    formatMsg,
    roleLabel,
    localizePackage,
    translateBookingStatus,
    translatePaymentStatus,
    translateCommissionStatus,
    translateTripStatus,
  } = useLanguage();

  // Guest payment proof state
  const [payBookingId, setPayBookingId] = useState('');
  const [payType, setPayType] = useState<'DP' | 'Pelunasan'>('DP');
  const [payAmount, setPayAmount] = useState('');
  const [payBank, setPayBank] = useState('Bank Mandiri');
  const [paySender, setPaySender] = useState(currentUser.name);
  const [payFileName, setPayFileName] = useState('');
  const [payMsg, setPayMsg] = useState<string | null>(null);

  // Operator state
  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [opTripStatus, setOpTripStatus] = useState<'Terjadwal' | 'Berjalan' | 'Selesai'>('Berjalan');
  const [opSummary, setOpSummary] = useState('');
  const [opMsg, setOpMsg] = useState<string | null>(null);

  // Partner state
  const [ptPkgId, setPtPkgId] = useState(db.packages[0]?.id || '');
  const [ptScheduleId, setPtScheduleId] = useState(db.packages[0]?.schedules[0]?.id || '');
  const [ptPax, setPtPax] = useState(2);
  const [ptGuestName, setPtGuestName] = useState('');
  const [ptGuestPhone, setPtGuestPhone] = useState('');
  const [ptGuestEmail, setPtGuestEmail] = useState('');
  const [ptDocName, setPtDocName] = useState('');
  const [ptMsg, setPtMsg] = useState<string | null>(null);
  const [ptSubmitting, setPtSubmitting] = useState(false);

  const guestBookings = db.bookings.filter(
    (b) =>
      b.userId === currentUser.id ||
      b.guestEmail.toLowerCase() === currentUser.email.toLowerCase()
  );

  const guestNotifications = db.notifications.filter(
    (n) => n.userId === currentUser.id || !n.userId
  );

  const partnerBookings = db.bookings.filter(
    (b) => b.partnerId === currentUser.id || b.userId === currentUser.id
  );
  const partnerCommissions = db.commissions.filter(
    (c) => c.partnerId === currentUser.id
  );

  const operatorSchedules = db.packages.flatMap((pkg) =>
    pkg.schedules
      .filter((s) => s.operatorId === currentUser.id || currentUser.role === 'admin')
      .map((s) => ({ pkg, schedule: s }))
  );

  useEffect(() => {
    setPaySender(currentUser.name);
    setPayMsg(null);
    setOpMsg(null);
    setPtMsg(null);
  }, [currentUser.id, currentUser.name]);

  useEffect(() => {
    if (guestBookings.length > 0 && !guestBookings.some((b) => b.id === payBookingId)) {
      setPayBookingId(guestBookings[0].id);
    } else if (guestBookings.length === 0 && payBookingId) {
      setPayBookingId('');
    }
  }, [guestBookings, payBookingId]);

  useEffect(() => {
    if (db.packages.length === 0) {
      setPtPkgId('');
      setPtScheduleId('');
      return;
    }
    const activePkg = db.packages.find((p) => p.id === ptPkgId) || db.packages[0];
    if (activePkg.id !== ptPkgId) {
      setPtPkgId(activePkg.id);
    }
    if (
      activePkg.schedules.length > 0 &&
      !activePkg.schedules.some((s) => s.id === ptScheduleId)
    ) {
      setPtScheduleId(activePkg.schedules[0].id);
    } else if (activePkg.schedules.length === 0 && ptScheduleId) {
      setPtScheduleId('');
    }
  }, [db.packages, ptPkgId, ptScheduleId]);

  const canReleaseTicket = (b: BookingRecord) => {
    if (b.bookingStatus === 'Cancelled') return false;
    if (db.settings.ticketReleaseRule === 'Paid') return b.paymentStatus === 'Paid';
    return b.paymentStatus === 'DP' || b.paymentStatus === 'Paid';
  };

  const handleFilePick = (
    e: ChangeEvent<HTMLInputElement>,
    setter: (name: string) => void,
    onError: (msg: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onError(pt.portal.guest.errFileSize);
      return;
    }
    setter(file.name);
  };

  const handleGuestPaySubmit = (e: FormEvent) => {
    e.preventDefault();
    const targetBooking =
      guestBookings.find((b) => b.id === payBookingId) || guestBookings[0];
    if (!targetBooking) {
      setPayMsg(pt.portal.guest.emptyBookings);
      return;
    }

    const amountNum = parseInt(payAmount.replace(/\D/g, ''), 10);
    if (!amountNum || amountNum <= 0 || !payFileName) {
      setPayMsg(pt.portal.guest.errMissingFields);
      return;
    }

    onSubmitPaymentProof({
      bookingId: targetBooking.id,
      paymentType: payType,
      amountIdr: amountNum,
      bankName: payBank.trim() || 'Transfer Bank',
      senderName: paySender.trim() || currentUser.name,
      proofFileName: payFileName,
    });

    setPayAmount('');
    setPayFileName('');
    setPayMsg(pt.portal.guest.successProofMsg);
  };

  return (
    <section className="py-5 sm:py-gutter-xl px-3.5 sm:px-gutter-md lg:px-gutter-xl bg-dark-surface min-h-[85vh]">
      <div className="max-w-7xl mx-auto flex flex-col gap-4 sm:gap-gutter-lg">
        {/* Top Portal Header */}
        <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-4 sm:p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-gutter-md">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="font-mono text-[11px] sm:text-label-sm text-accent uppercase">
              {roleLabel(currentUser.role)}
            </span>
            <h1 className="font-headline text-[20px] sm:text-headline-sm md:text-headline-lg text-dark-on-surface truncate">
              {formatMsg(pt.portal.greeting, { name: currentUser.name })}
            </h1>
            <p className="font-body text-body-sm text-dark-on-surface-variant break-all">
              {currentUser.email} · {currentUser.phone}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 print:hidden">
            {!isMysqlMode &&
              (['guest', 'partner', 'operator', 'admin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onSwitchRole(r)}
                  className={`px-3 py-1.5 rounded-full font-label text-[12px] sm:text-label-sm transition-colors cursor-pointer ${
                    currentUser.role === r
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant hover:border-dark-primary'
                  }`}
                >
                  {roleLabel(r)}
                </button>
              ))}
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-secondary hover:border-dark-secondary font-label text-[12px] sm:text-label-sm cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{pt.portal.logout}</span>
            </button>
          </div>
        </div>

        {/* GUEST / TAMU DASHBOARD */}
        {currentUser.role === 'guest' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-gutter-lg items-start">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-4 sm:p-gutter-lg flex flex-col gap-3">
                <h2 className="font-headline text-title-md text-dark-on-surface">
                  {pt.portal.guest.bookingsTitle}
                </h2>

                {guestBookings.length === 0 ? (
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    {pt.portal.guest.emptyBookings}
                  </p>
                ) : (
                  <div className="flex flex-col gap-gutter-md">
                    {guestBookings.map((b) => {
                      const rawPkg = db.packages.find((p) => p.id === b.packageId);
                      const locPkg = rawPkg ? localizePackage(rawPkg) : null;
                      const ticketReady = canReleaseTicket(b);
                      return (
                        <article
                          key={b.id}
                          className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/60 p-gutter-md flex flex-col gap-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-label-sm text-accent font-semibold">
                              {b.bookingCode}
                            </span>
                            <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm">
                              <span className="px-2.5 py-0.5 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-primary">
                                {pt.portal.guest.bookingBadge}: {translateBookingStatus(b.bookingStatus)}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-secondary">
                                {pt.portal.guest.paymentBadge}: {translatePaymentStatus(b.paymentStatus)}
                              </span>
                            </div>
                          </div>

                          <div>
                            <h3 className="font-title text-body-lg font-semibold text-dark-on-surface">
                              {locPkg?.name || b.packageId}
                            </h3>
                            <p className="font-mono text-body-sm text-dark-on-surface-variant tabular-nums">
                              {pt.portal.guest.departLabel}: {b.departureDate} · {b.paxCount}{' '}
                              {pt.portal.guest.paxUnit} · {pt.portal.guest.paidLabel}{' '}
                              {formatIdr(b.paidAmountIdr)} / {formatIdr(b.totalAmountIdr)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {ticketReady ? (
                              <button
                                type="button"
                                onClick={() => onOpenETicket(b)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer"
                              >
                                <QrCode className="w-4 h-4" aria-hidden="true" />
                                <span>{pt.portal.guest.downloadTicket}</span>
                              </button>
                            ) : (
                              <span className="font-body text-body-sm text-dark-on-surface-variant">
                                {formatMsg(pt.portal.guest.ticketPendingRule, {
                                  rule: pt.statuses.ticketRule[db.settings.ticketReleaseRule],
                                })}
                              </span>
                            )}
                            <a
                              href={`https://wa.me/${db.settings.whatsappNumber}?text=${encodeURIComponent(
                                formatMsg(pt.portal.guest.waBookingText, { code: b.bookingCode })
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface font-label text-label-sm hover:border-dark-primary"
                            >
                              <MessageCircle className="w-4 h-4 text-dark-primary" aria-hidden="true" />
                              <span>{pt.portal.guest.contactAdmin}</span>
                            </a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Notifications */}
              <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-dark-on-surface">
                  {pt.portal.guest.notificationsTitle}
                </h3>
                {guestNotifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/40 p-3 flex flex-col gap-0.5"
                  >
                    <span className="font-label text-label-sm text-dark-primary">{n.title}</span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">{n.message}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Upload Bukti Transfer */}
            <div className="lg:col-span-5 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.portal.guest.manualTransferTitle}
              </h2>
              <div className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/60 p-gutter-md text-body-sm flex flex-col gap-1">
                <span className="font-label text-label-sm text-dark-primary">
                  {pt.portal.guest.officialAccountTitle}
                </span>
                <span className="font-mono text-body-md text-dark-on-surface font-semibold">
                  {db.settings.bankName} — {db.settings.bankAccountNumber}
                </span>
                <span className="text-dark-on-surface-variant">
                  {pt.portal.guest.accountHolderPrefix} {db.settings.bankAccountHolder}
                </span>
              </div>

              <form onSubmit={handleGuestPaySubmit} className="flex flex-col gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.guest.selectBooking}
                  </span>
                  <select
                    value={payBookingId || guestBookings[0]?.id || ''}
                    onChange={(e) => setPayBookingId(e.target.value)}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface"
                  >
                    {guestBookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bookingCode} ({translatePaymentStatus(b.paymentStatus)} —{' '}
                        {pt.portal.guest.remainingLabel}{' '}
                        {formatIdr(Math.max(0, b.totalAmountIdr - b.paidAmountIdr))})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {pt.portal.guest.payTypeLabel}
                    </span>
                    <select
                      value={payType}
                      onChange={(e) => setPayType(e.target.value as 'DP' | 'Pelunasan')}
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 font-body text-body-sm text-dark-on-surface"
                    >
                      <option value="DP">{pt.statuses.payType.DP}</option>
                      <option value="Pelunasan">{pt.statuses.payType.Pelunasan}</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {pt.portal.guest.senderBankLabel}
                    </span>
                    <input
                      type="text"
                      value={payBank}
                      onChange={(e) => setPayBank(e.target.value)}
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 font-body text-body-sm text-dark-on-surface"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.guest.transferAmountLabel}
                  </span>
                  <input
                    type="number"
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="3540000"
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.guest.senderNameLabel}
                  </span>
                  <input
                    type="text"
                    required
                    value={paySender}
                    onChange={(e) => setPaySender(e.target.value)}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-body text-body-sm text-dark-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.guest.uploadLabel}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFilePick(e, setPayFileName, setPayMsg)}
                    className="text-body-sm text-dark-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-dark-surface-container-high file:text-dark-primary file:font-label file:text-label-sm cursor-pointer"
                  />
                  {payFileName && (
                    <span className="font-mono text-label-sm text-dark-primary">
                      {formatMsg(pt.portal.guest.selectedFileLabel, { file: payFileName })}
                    </span>
                  )}
                </label>

                <button
                  type="submit"
                  disabled={guestBookings.length === 0}
                  className="mt-1 w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>{pt.portal.guest.submitProofBtn}</span>
                </button>

                {payMsg && (
                  <p className="rounded-lg bg-dark-surface-container-high border border-dark-outline-variant p-3 font-body text-body-sm text-dark-on-surface">
                    {payMsg}
                  </p>
                )}
              </form>
            </div>
          </div>
        )}

        {/* OPERATOR DASHBOARD */}
        {currentUser.role === 'operator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-7 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.portal.operator.scheduleManifestTitle}
              </h2>
              <div className="flex flex-col gap-gutter-sm">
                {operatorSchedules.map(({ pkg, schedule }) => {
                  const locPkg = localizePackage(pkg);
                  const manifest = db.bookings.filter((b) => b.scheduleId === schedule.id);
                  const isSelected = selectedScheduleId === schedule.id;
                  return (
                    <div
                      key={schedule.id}
                      className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/60 p-gutter-md flex flex-col gap-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-label-sm text-accent tabular-nums">
                            {schedule.departureDate}
                          </span>
                          <h3 className="font-title text-body-md font-semibold text-dark-on-surface">
                            {locPkg.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedScheduleId(schedule.id)}
                          className={`px-3.5 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${
                            isSelected
                              ? 'bg-accent text-on-accent'
                              : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface'
                          }`}
                        >
                          {formatMsg(pt.portal.operator.manifestBtn, {
                            booked: schedule.bookedPax,
                            max: schedule.maxCapacity,
                          })}
                        </button>
                      </div>

                      {isSelected && (
                        <div className="border-t border-dark-outline-variant/40 pt-2 flex flex-col gap-1.5">
                          {manifest.length === 0 ? (
                            <span className="text-body-sm text-dark-on-surface-variant">
                              {pt.portal.operator.emptyManifest}
                            </span>
                          ) : (
                            manifest.map((m) => (
                              <div
                                key={m.id}
                                className="flex flex-wrap items-center justify-between gap-2 text-body-sm bg-dark-surface-container px-3 py-2 rounded-lg"
                              >
                                <span className="font-medium text-dark-on-surface">
                                  {m.guestName} ({m.paxCount} {pt.portal.guest.paxUnit}) · {m.guestPhone}
                                </span>
                                <span className="font-mono text-label-sm text-dark-primary">
                                  {m.bookingCode} · {translatePaymentStatus(m.paymentStatus)}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.portal.operator.updateReportTitle}
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target =
                    operatorSchedules.find((o) => o.schedule.id === selectedScheduleId) ||
                    operatorSchedules[0];
                  if (!target || !opSummary.trim()) {
                    setOpMsg(pt.portal.operator.errMissingReport);
                    return;
                  }
                  onSubmitTripReport({
                    scheduleId: target.schedule.id,
                    packageName: target.pkg.name,
                    departureDate: target.schedule.departureDate,
                    totalGuests: target.schedule.bookedPax,
                    tripStatus: opTripStatus,
                    summary: opSummary.trim(),
                  });
                  setOpSummary('');
                  setOpMsg(pt.portal.operator.successReportMsg);
                }}
                className="flex flex-col gap-gutter-sm"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.operator.tripScheduleLabel}
                  </span>
                  <select
                    value={selectedScheduleId || operatorSchedules[0]?.schedule.id || ''}
                    onChange={(e) => setSelectedScheduleId(e.target.value)}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-body text-body-sm text-dark-on-surface"
                  >
                    {operatorSchedules.map(({ pkg, schedule }) => (
                      <option key={schedule.id} value={schedule.id}>
                        {schedule.departureDate} — {localizePackage(pkg).name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.operator.tripStatusLabel}
                  </span>
                  <select
                    value={opTripStatus}
                    onChange={(e) =>
                      setOpTripStatus(e.target.value as 'Terjadwal' | 'Berjalan' | 'Selesai')
                    }
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-body text-body-sm text-dark-on-surface"
                  >
                    <option value="Terjadwal">{pt.statuses.trip.Terjadwal}</option>
                    <option value="Berjalan">{pt.statuses.trip.Berjalan}</option>
                    <option value="Selesai">{pt.statuses.trip.Selesai}</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.operator.notesLabel}
                  </span>
                  <textarea
                    rows={3}
                    value={opSummary}
                    onChange={(e) => setOpSummary(e.target.value)}
                    placeholder={pt.portal.operator.notesPlaceholder}
                    className="w-full rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-3 font-body text-body-sm text-dark-on-surface"
                  />
                </label>

                <button
                  type="submit"
                  className="py-3 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer"
                >
                  {pt.portal.operator.saveReportBtn}
                </button>
                {opMsg && (
                  <p className="text-body-sm text-dark-primary">{opMsg}</p>
                )}
              </form>

              <div className="border-t border-dark-outline-variant/40 pt-3 flex flex-col gap-2">
                <h3 className="font-label text-label-sm text-dark-on-surface-variant">
                  {pt.portal.operator.recentReportsTitle}
                </h3>
                {db.tripReports.map((rep) => {
                  const matchedPkg = db.packages.find((p) => p.name === rep.packageName);
                  return (
                    <div key={rep.id} className="rounded-lg bg-dark-surface-container-low p-3 text-body-sm">
                      <div className="flex justify-between font-mono text-label-sm text-dark-primary">
                        <span>{rep.departureDate}</span>
                        <span>{translateTripStatus(rep.tripStatus)}</span>
                      </div>
                      <p className="font-medium text-dark-on-surface">
                        {matchedPkg ? localizePackage(matchedPkg).name : rep.packageName}
                      </p>
                      <p className="text-dark-on-surface-variant">{rep.summary}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MITRA / AGEN / AFFILIATE DASHBOARD */}
        {currentUser.role === 'partner' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-5 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.portal.partner.registerGuestTitle}
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const pkg = db.packages.find((p) => p.id === ptPkgId);
                  if (!pkg || !ptGuestName.trim() || !ptGuestPhone.trim()) {
                    setPtMsg(pt.portal.partner.errMissingPartnerFields);
                    return;
                  }
                  setPtSubmitting(true);
                  try {
                    const res = await onPartnerCreateBooking({
                      pkg,
                      scheduleId: ptScheduleId || pkg.schedules[0]?.id || '',
                      paxCount: ptPax,
                      guestName: ptGuestName.trim(),
                      guestPhone: ptGuestPhone.trim(),
                      guestEmail: ptGuestEmail.trim() || 'tamu.mitra@travelerspapua.com',
                      guestDocumentName: ptDocName || undefined,
                    });
                    if (!res.ok) {
                      setPtMsg(res.error || pt.portal.partner.errBookingFail);
                      return;
                    }
                    setPtGuestName('');
                    setPtGuestPhone('');
                    setPtGuestEmail('');
                    setPtDocName('');
                    setPtMsg(
                      formatMsg(pt.portal.partner.successBookingMsg, {
                        code: res.booking?.bookingCode || '',
                        comm: formatIdr(pkg.partnerCommissionIdr),
                      })
                    );
                  } finally {
                    setPtSubmitting(false);
                  }
                }}
                className="flex flex-col gap-gutter-sm"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.partner.tripPkgLabel}
                  </span>
                  <select
                    value={ptPkgId}
                    onChange={(e) => {
                      const nextPkg = db.packages.find((p) => p.id === e.target.value);
                      setPtPkgId(e.target.value);
                      setPtScheduleId(nextPkg?.schedules[0]?.id || '');
                    }}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-body text-body-sm text-dark-on-surface"
                  >
                    {db.packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {localizePackage(p).name} ({pt.portal.partner.commissionShort}:{' '}
                        {formatIdr(p.partnerCommissionIdr)})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.partner.scheduleLabel}
                  </span>
                  <select
                    value={ptScheduleId}
                    onChange={(e) => setPtScheduleId(e.target.value)}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface"
                  >
                    {(db.packages.find((p) => p.id === ptPkgId)?.schedules || []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.departureDate} (
                        {formatMsg(pt.portal.partner.seatsLeftShort, {
                          seats: Math.max(0, s.maxCapacity - s.bookedPax),
                        })}
                        )
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {pt.portal.partner.paxCountLabel}
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={ptPax}
                      onChange={(e) => setPtPax(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {pt.portal.partner.guestWaLabel}
                    </span>
                    <input
                      type="tel"
                      value={ptGuestPhone}
                      onChange={(e) => setPtGuestPhone(e.target.value)}
                      placeholder="+62 812..."
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.partner.guestNameLabel}
                  </span>
                  <input
                    type="text"
                    value={ptGuestName}
                    onChange={(e) => setPtGuestName(e.target.value)}
                    placeholder={pt.portal.partner.guestNamePlaceholder}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-body text-body-sm text-dark-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.partner.guestEmailLabel}
                  </span>
                  <input
                    type="email"
                    value={ptGuestEmail}
                    onChange={(e) => setPtGuestEmail(e.target.value)}
                    placeholder="tamu@email.com"
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-body text-body-sm text-dark-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.partner.guestDocLabel}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFilePick(e, setPtDocName, setPtMsg)}
                    className="text-body-sm text-dark-on-surface-variant file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-dark-surface-container-high file:text-dark-primary cursor-pointer"
                  />
                </label>

                <button
                  type="submit"
                  disabled={ptSubmitting}
                  className="py-3 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer disabled:opacity-50"
                >
                  {pt.portal.partner.createBookingBtn}
                </button>
                {ptMsg && <p className="text-body-sm text-dark-primary">{ptMsg}</p>}
              </form>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              {/* Partner Commission Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-md">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.partner.totalGuestsCard}
                  </span>
                  <p className="font-mono text-headline-sm text-dark-on-surface tabular-nums mt-1">
                    {partnerBookings.length}
                  </p>
                </div>
                <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-md">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.partner.paidCommCard}
                  </span>
                  <p className="font-mono text-headline-sm text-dark-primary tabular-nums mt-1">
                    {formatIdr(
                      partnerCommissions
                        .filter((c) => c.status === 'paid')
                        .reduce((s, c) => s + c.nominalIdr, 0)
                    )}
                  </p>
                </div>
                <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-md">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.portal.partner.pendingCommCard}
                  </span>
                  <p className="font-mono text-headline-sm text-accent tabular-nums mt-1">
                    {formatIdr(
                      partnerCommissions
                        .filter((c) => c.status !== 'paid')
                        .reduce((s, c) => s + c.nominalIdr, 0)
                    )}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-title-md text-dark-on-surface">
                  {pt.portal.partner.commReportTitle}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-body-sm">
                    <thead>
                      <tr className="border-b border-dark-outline-variant/50 text-dark-on-surface-variant">
                        <th className="py-2 pr-3">{pt.portal.partner.colCode}</th>
                        <th className="py-2 pr-3">{pt.portal.partner.colPackage}</th>
                        <th className="py-2 pr-3">{pt.portal.partner.colFixedComm}</th>
                        <th className="py-2">{pt.portal.partner.colStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-outline-variant/30 font-mono tabular-nums">
                      {partnerCommissions.map((c) => {
                        const matchedPkg = db.packages.find((p) => p.name === c.packageName);
                        return (
                          <tr key={c.id}>
                            <td className="py-2.5 pr-3 text-accent">{c.bookingCode}</td>
                            <td className="py-2.5 pr-3 font-body text-dark-on-surface">
                              {matchedPkg ? localizePackage(matchedPkg).name : c.packageName}
                            </td>
                            <td className="py-2.5 pr-3 text-dark-primary">{formatIdr(c.nominalIdr)}</td>
                            <td className="py-2.5 uppercase text-label-sm">
                              {translateCommissionStatus(c.status)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ADMIN FULL-ACCESS STUDIO */}
        {currentUser.role === 'admin' && (
          <AdminFullControl
            db={db}
            currentUser={currentUser}
            actions={adminActions}
          />
        )}
      </div>
    </section>
  );
}
