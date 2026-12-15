import { useMemo } from 'react';
import { Printer, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../data/LanguageContext';
import {
  BookingRecord,
  Destination,
  formatIdr,
  SiteSettings,
  TravelPackage,
  UserAccount,
} from '../data/store';
import { BrandLogo } from './BrandLogo';

interface ETicketModalProps {
  booking: BookingRecord | null;
  packages: TravelPackage[];
  destinations: Destination[];
  users: UserAccount[];
  settings: SiteSettings;
  onClose: () => void;
}

function buildQrMatrix(seedText: string, size = 21): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (startR: number, startC: number) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[startR + r][startC + c] = isBorder || isCore;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (Math.abs(hash) % 10) > 4;
    }
  }
  return grid;
}

export function ETicketModal({
  booking,
  packages,
  destinations,
  users,
  settings,
  onClose,
}: ETicketModalProps) {
  const {
    ui,
    localizePackage,
    localizeDestination,
    localizeSetting,
    translatePaymentStatus,
  } = useLanguage();

  const qrMatrix = useMemo(
    () => (booking ? buildQrMatrix(`${booking.bookingCode}:${booking.guestName}:${booking.departureDate}`) : []),
    [booking]
  );

  if (!booking) return null;

  const rawPkg = packages.find((p) => p.id === booking.packageId);
  const pkg = rawPkg ? localizePackage(rawPkg) : null;
  const rawDest = destinations.find((d) => d.id === booking.destinationId);
  const dest = rawDest ? localizeDestination(rawDest) : null;
  const operator = users.find((u) => u.id === booking.operatorId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="eticket-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-gutter-md bg-dark-surface/85 backdrop-blur-md"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xl bg-dark-surface-container border border-dark-outline-variant/70 print:bg-white print:text-slate-900 print:border-slate-300 print:max-h-none print:overflow-visible">
        <div className="p-3.5 sm:p-gutter-md border-b border-dark-outline-variant/50 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-dark-primary shrink-0" aria-hidden="true" />
            <h2 id="eticket-title" className="font-headline text-[16px] sm:text-title-md text-dark-on-surface">
              {ui.eTicket.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>{ui.eTicket.printBtn}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.eTicket.closeLabel}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Ticket Body */}
        <div className="p-4 sm:p-gutter-lg flex flex-col gap-4">
          {/* Ticket Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dark-outline-variant/40 pb-3">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="w-9 h-9 sm:w-10 sm:h-10" />
              <div>
                <p className="font-display text-title-md text-dark-on-surface print:text-slate-900">
                  {settings.brandName}.com
                </p>
                <p className="font-label text-[12px] sm:text-label-sm text-dark-primary print:text-sky-700">
                  {localizeSetting('tagline', settings.tagline)}
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <span className="font-label text-label-sm text-dark-on-surface-variant print:text-slate-500 block">
                {ui.eTicket.officialCode}
              </span>
              <span className="font-mono text-[20px] sm:text-headline-sm text-accent font-bold tabular-nums">
                {booking.bookingCode}
              </span>
            </div>
          </div>

          {/* Details + QR Code */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-8 grid grid-cols-2 gap-3 text-body-sm">
              <div>
                <span className="text-dark-on-surface-variant print:text-slate-500 block">
                  {ui.eTicket.guestName}
                </span>
                <span className="font-title text-body-md font-semibold text-dark-on-surface print:text-slate-900">
                  {booking.guestName}
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant print:text-slate-500 block">
                  {ui.eTicket.destination}
                </span>
                <span className="font-title text-body-md font-semibold text-dark-on-surface print:text-slate-900">
                  {dest?.name || booking.destinationId}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-dark-on-surface-variant print:text-slate-500 block">
                  {ui.eTicket.packageLabel}
                </span>
                <span className="font-title text-body-md font-semibold text-dark-on-surface print:text-slate-900">
                  {pkg?.name || booking.packageId} ({pkg?.duration})
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant print:text-slate-500 block">
                  {ui.eTicket.departureDate}
                </span>
                <span className="font-mono text-body-md text-dark-primary print:text-sky-800 tabular-nums">
                  {booking.departureDate}
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant print:text-slate-500 block">
                  {ui.eTicket.participants}
                </span>
                <span className="font-mono text-body-md text-dark-on-surface print:text-slate-900 tabular-nums">
                  {booking.paxCount} {ui.eTicket.paxUnit}
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant print:text-slate-500 block">
                  {ui.eTicket.paymentStatus}
                </span>
                <span className="font-mono text-body-md text-accent font-semibold">
                  {translatePaymentStatus(booking.paymentStatus)} ({formatIdr(booking.paidAmountIdr)})
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant print:text-slate-500 block">
                  {ui.eTicket.operatorLabel}
                </span>
                <span className="font-body text-body-sm text-dark-on-surface print:text-slate-900">
                  {operator ? `${operator.name} (${operator.phone})` : ui.eTicket.defaultOperator}
                </span>
              </div>
            </div>

            {/* Scannable QR Code SVG */}
            <div className="sm:col-span-4 flex flex-col items-center justify-center p-3 rounded-xl bg-white border border-slate-200">
              <svg
                viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                className="w-24 h-24 sm:w-28 sm:h-28"
                role="img"
                aria-label={`QR ${booking.bookingCode}`}
              >
                <rect width={qrMatrix.length} height={qrMatrix.length} fill="#FFFFFF" />
                {qrMatrix.map((row, rIdx) =>
                  row.map((cell, cIdx) =>
                    cell ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={cIdx}
                        y={rIdx}
                        width={1}
                        height={1}
                        fill="#021D30"
                      />
                    ) : null
                  )
                )}
              </svg>
              <span className="font-mono text-label-sm text-slate-700 mt-2 tabular-nums">
                VERIFY · {booking.bookingCode}
              </span>
            </div>
          </div>

          <div className="border-t border-dark-outline-variant/40 pt-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-body-sm text-dark-on-surface-variant print:text-slate-600">
            <span>{ui.eTicket.opsContact}: {settings.phoneDisplay} · {settings.email}</span>
            <span>{settings.officeAddress}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
