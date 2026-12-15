import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  ImagePlus,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { localizeDayLabel } from '../data/i18nContent';
import { useLanguage } from '../data/LanguageContext';
import {
  AppDatabase,
  BookingRecord,
  BookingStatus,
  CommissionStatus,
  Destination,
  formatIdr,
  GalleryItem,
  PackageCategory,
  PaymentStatus,
  readAndCompressImageFile,
  SiteSettings,
  TestimonialItem,
  TravelPackage,
  UserAccount,
  UserRole,
} from '../data/store';
import { ResilientImage } from './ResilientImage';

export interface AdminActions {
  onOpenETicket: (booking: BookingRecord) => void;
  onVerifyPayment: (paymentId: string) => void;
  onDeletePayment: (paymentId: string) => void;
  onUpdateBooking: (
    bookingId: string,
    patch: { bookingStatus?: BookingStatus; paymentStatus?: PaymentStatus }
  ) => void;
  onDeleteBooking: (bookingId: string) => void;
  onUpsertPackage: (pkg: TravelPackage) => void;
  onDeletePackage: (packageId: string) => void;
  onAddSchedule: (packageId: string, departureDate: string, maxCapacity: number) => void;
  onDeleteSchedule: (packageId: string, scheduleId: string) => void;
  onUpsertDestination: (dest: Destination) => void;
  onDeleteDestination: (destId: string) => void;
  onUpsertGalleryItem: (item: GalleryItem) => void;
  onDeleteGalleryItem: (itemId: string) => void;
  onUpsertTestimonial: (item: TestimonialItem) => void;
  onDeleteTestimonial: (itemId: string) => void;
  onUpsertUser: (user: UserAccount & { password?: string }) => void;
  onDeleteUser: (userId: string) => void;
  onUpdateCommission: (
    commissionId: string,
    patch: { status?: CommissionStatus; nominalIdr?: number }
  ) => void;
  onDeleteCommission: (commissionId: string) => void;
  onAddExpense: (input: {
    title: string;
    category: 'BBM & Kapal' | 'Akomodasi' | 'Konsumsi' | 'Operasional Guide' | 'Lainnya';
    amountIdr: number;
    date: string;
  }) => void;
  onDeleteExpense: (expenseId: string) => void;
  onUpdateSettings: (newSettings: SiteSettings) => void;
  onResetDatabase: () => void;
}

interface AdminFullControlProps {
  db: AppDatabase;
  currentUser: UserAccount;
  actions: AdminActions;
}

export function AdminFullControl({
  db,
  currentUser,
  actions,
}: AdminFullControlProps) {
  const {
    language,
    ui,
    portal: pt,
    formatMsg,
    formatUnit,
    localizeDestination,
    localizePackage,
    localizeGalleryItem,
    localizeTestimonial,
    roleLabel,
    translateBookingStatus,
    translatePaymentStatus,
    translateCommissionStatus,
    translateExpenseCategory,
  } = useLanguage();

  const [adminTab, setAdminTab] = useState<
    'overview' | 'bookings' | 'packages' | 'content' | 'finance' | 'settings'
  >('packages');

  // Package Editor State
  const [pkgCatFilter, setPkgCatFilter] = useState<'all' | PackageCategory>('all');
  const [editingPackage, setEditingPackage] = useState<TravelPackage | null>(null);
  const [newSchPkgId, setNewSchPkgId] = useState(db.packages[0]?.id || '');
  const [newSchDate, setNewSchDate] = useState('2027-01-15');
  const [newSchCap, setNewSchCap] = useState(12);

  // Destination Editor State
  const [editingDest, setEditingDest] = useState<Destination | null>(null);

  // Gallery Creator State
  const [galDestId, setGalDestId] = useState(db.destinations[0]?.id || 'waigeo');
  const [galCat, setGalCat] = useState<GalleryItem['category']>('destinasi');
  const [galTitle, setGalTitle] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galImageUrl, setGalImageUrl] = useState('');
  const [galVideoUrl, setGalVideoUrl] = useState('');

  // Testimonial Creator State
  const [testName, setTestName] = useState('');
  const [testOrigin, setTestOrigin] = useState('');
  const [testPkgName, setTestPkgName] = useState('');
  const [testQuote, setTestQuote] = useState('');

  // User Creator State
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userRole, setUserRole] = useState<UserRole>('operator');
  const [userOrg, setUserOrg] = useState('');
  const [userPassword, setUserPassword] = useState('');

  // Expense & Report Filters
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<
    'BBM & Kapal' | 'Akomodasi' | 'Konsumsi' | 'Operasional Guide' | 'Lainnya'
  >('BBM & Kapal');
  const [expAmount, setExpAmount] = useState('');
  const [reportFilterStatus, setReportFilterStatus] = useState<'all' | BookingStatus>('all');
  const [reportFilterPkg, setReportFilterPkg] = useState<'all' | string>('all');

  // Settings Draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(db.settings);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setSettingsDraft(db.settings);
  }, [db.settings]);

  useEffect(() => {
    if (db.packages.length > 0 && !db.packages.some((p) => p.id === newSchPkgId)) {
      setNewSchPkgId(db.packages[0].id);
    } else if (db.packages.length === 0 && newSchPkgId) {
      setNewSchPkgId('');
    }
  }, [db.packages, newSchPkgId]);

  useEffect(() => {
    if (db.destinations.length > 0 && !db.destinations.some((d) => d.id === galDestId)) {
      setGalDestId(db.destinations[0].id);
    }
  }, [db.destinations, galDestId]);

  const canReleaseTicket = (b: BookingRecord) => {
    if (b.bookingStatus === 'Cancelled') return false;
    if (db.settings.ticketReleaseRule === 'Paid') return b.paymentStatus === 'Paid';
    return b.paymentStatus === 'DP' || b.paymentStatus === 'Paid';
  };

  const categoryLabels: Record<PackageCategory, string> = {
    open: ui.sections.openTrip,
    private: ui.sections.privateTrip,
    oneday: ui.sections.oneDayTrip,
    multiday: ui.sections.multiDayTrip,
  };

  const financeMetrics = useMemo(() => {
    const verifiedPayments = db.payments.filter((p) => p.verified);
    const totalRevenue = verifiedPayments.reduce((sum, p) => sum + p.amountIdr, 0);
    const totalDp = verifiedPayments
      .filter((p) => p.paymentType === 'DP')
      .reduce((sum, p) => sum + p.amountIdr, 0);
    const totalPelunasan = verifiedPayments
      .filter((p) => p.paymentType === 'Pelunasan')
      .reduce((sum, p) => sum + p.amountIdr, 0);
    const totalExpenses = db.expenses.reduce((sum, e) => sum + e.amountIdr, 0);
    const totalCommissionsPaid = db.commissions
      .filter((c) => c.status === 'paid' || c.status === 'approved')
      .reduce((sum, c) => sum + c.nominalIdr, 0);
    const netProfit = totalRevenue - totalExpenses - totalCommissionsPaid;
    return {
      totalRevenue,
      totalDp,
      totalPelunasan,
      totalExpenses,
      totalCommissionsPaid,
      netProfit,
    };
  }, [db.payments, db.expenses, db.commissions]);

  const bookingsByDestination = useMemo(
    () =>
      db.destinations.map((dest) => ({
        slug: dest.id,
        label: localizeDestination(dest).name,
        count: db.bookings.filter((b) => b.destinationId === dest.id).length,
        revenue: db.bookings
          .filter((b) => b.destinationId === dest.id)
          .reduce((s, b) => s + b.paidAmountIdr, 0),
      })),
    [db.destinations, db.bookings, localizeDestination]
  );

  const filteredPackages =
    pkgCatFilter === 'all'
      ? db.packages
      : db.packages.filter((p) => p.categories.includes(pkgCatFilter));

  const filteredReportBookings = db.bookings.filter((b) => {
    const okStatus = reportFilterStatus === 'all' || b.bookingStatus === reportFilterStatus;
    const okPkg = reportFilterPkg === 'all' || b.packageId === reportFilterPkg;
    return okStatus && okPkg;
  });

  const exportCsvReport = () => {
    const rows = [
      pt.admin.finance.csvHeaders,
      ...filteredReportBookings.map((b) => {
        const rawPkg = db.packages.find((p) => p.id === b.packageId);
        return [
          b.bookingCode,
          b.guestName,
          rawPkg ? localizePackage(rawPkg).name : b.packageId,
          b.departureDate,
          String(b.paxCount),
          String(b.totalAmountIdr),
          String(b.paidAmountIdr),
          translateBookingStatus(b.bookingStatus),
          translatePaymentStatus(b.paymentStatus),
        ];
      }),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-travelerspapua-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openNewPackageEditor = () => {
    setEditingPackage({
      id: `pkg-${Date.now()}`,
      destinationId: db.destinations[0]?.id || 'waigeo',
      categories: ['open', 'multiday'],
      primaryCategory: 'open',
      name: '',
      description: '',
      duration: '3H2M',
      priceIdr: 5500000,
      priceUnit: 'pax',
      maxParticipants: 12,
      partnerCommissionIdr: db.settings.defaultPartnerCommissionIdr,
      imageUrl: db.packages[0]?.imageUrl || db.settings.heroImageUrl,
      imageAlt: 'Paket Wisata Raja Ampat',
      facilities: ['Speedboat & BBM', 'Penginapan & Makan', 'Alat Snorkeling', 'Guide Lokal'],
      included: ['Transportasi laut PP', 'Akomodasi & makan selama trip', 'Pemandu lokal'],
      excluded: ['Tiket pesawat ke Sorong', 'PIN Konservasi Raja Ampat'],
      itinerary: [
        { day: localizeDayLabel('Hari 1', language), description: 'Penjemputan Bandara DEO Sorong dan check-in penginapan.' },
        { day: localizeDayLabel('Hari 2', language), description: 'Eksplorasi spot utama, snorkeling, dan dokumentasi.' },
      ],
      schedules: [
        {
          id: `sch-${Date.now()}`,
          departureDate: '2027-01-10',
          maxCapacity: 12,
          bookedPax: 0,
          operatorId: 'u-op-1',
          status: 'Open',
        },
      ],
    });
  };

  const openNewDestinationEditor = () => {
    setEditingDest({
      id: `dest-${Date.now()}`,
      name: '',
      subtitle: '',
      description: '',
      heroImage: db.settings.heroImageUrl,
      gallery: [db.settings.heroImageUrl],
      attractions: ['Spot Panorama Utama'],
      activities: ['Snorkeling & Island Hopping'],
    });
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readAndCompressImageFile(file);
    setGalImageUrl(dataUrl);
  };

  const handleHeroImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: 'heroImageUrl' | 'inquiryImageUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readAndCompressImageFile(file);
    setSettingsDraft((prev) => ({ ...prev, [field]: dataUrl }));
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-gutter-lg">
      {/* Admin Sub-tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap print:hidden">
        {(
          [
            { id: 'overview', label: pt.admin.tabs.overview },
            { id: 'packages', label: pt.admin.tabs.packages },
            { id: 'content', label: pt.admin.tabs.content },
            { id: 'bookings', label: pt.admin.tabs.bookings },
            { id: 'finance', label: pt.admin.tabs.finance },
            { id: 'settings', label: pt.admin.tabs.settings },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAdminTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-full font-label text-[12px] sm:text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              adminTab === tab.id
                ? 'bg-accent text-on-accent'
                : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:border-dark-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW */}
      {adminTab === 'overview' && (
        <div className="flex flex-col gap-4 sm:gap-gutter-lg">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-gutter-md">
            <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-3.5 sm:p-gutter-md">
              <span className="font-label text-[11px] sm:text-label-sm text-dark-on-surface-variant">
                {pt.admin.overview.verifiedRevenue}
              </span>
              <p className="font-mono text-[16px] sm:text-headline-sm text-dark-primary tabular-nums mt-1">
                {formatIdr(financeMetrics.totalRevenue)}
              </p>
            </div>
            <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-3.5 sm:p-gutter-md">
              <span className="font-label text-[11px] sm:text-label-sm text-dark-on-surface-variant">
                {pt.admin.overview.totalExpenses}
              </span>
              <p className="font-mono text-[16px] sm:text-headline-sm text-dark-secondary tabular-nums mt-1">
                {formatIdr(financeMetrics.totalExpenses)}
              </p>
            </div>
            <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-3.5 sm:p-gutter-md">
              <span className="font-label text-[11px] sm:text-label-sm text-dark-on-surface-variant">
                {pt.admin.overview.netProfit}
              </span>
              <p className="font-mono text-[16px] sm:text-headline-sm text-dark-on-surface tabular-nums mt-1">
                {formatIdr(financeMetrics.netProfit)}
              </p>
            </div>
            <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-3.5 sm:p-gutter-md">
              <span className="font-label text-[11px] sm:text-label-sm text-dark-on-surface-variant">
                {pt.admin.overview.totalPkgBooking}
              </span>
              <p className="font-mono text-[16px] sm:text-headline-sm text-accent tabular-nums mt-1">
                {db.packages.length} {pt.admin.overview.pkgUnit} · {db.bookings.length}{' '}
                {pt.admin.overview.bookingUnit}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <div className="lg:col-span-7 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.overview.destChartTitle}
              </h2>
              <div className="flex flex-col gap-3">
                {bookingsByDestination.map((item) => {
                  const maxRev = Math.max(1, ...bookingsByDestination.map((d) => d.revenue));
                  const pct = Math.round((item.revenue / maxRev) * 100);
                  return (
                    <div key={item.slug} className="flex flex-col gap-1">
                      <div className="flex justify-between text-body-sm font-mono tabular-nums">
                        <span className="font-body text-dark-on-surface">
                          {item.label} ({item.count} {pt.admin.overview.bookingCountUnit})
                        </span>
                        <span className="text-dark-primary">{formatIdr(item.revenue)}</span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-dark-surface-container-low overflow-hidden">
                        <div
                          className="h-full rounded-full bg-accent transition-all duration-300"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-3 font-mono text-body-sm tabular-nums">
              <h2 className="font-headline text-title-md text-dark-on-surface font-sans">
                {pt.admin.overview.cashFlowTitle}
              </h2>
              <div className="flex justify-between py-2 border-b border-dark-outline-variant/40">
                <span className="text-dark-on-surface-variant">{pt.admin.overview.dpReceipts}</span>
                <span className="text-dark-on-surface">{formatIdr(financeMetrics.totalDp)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-dark-outline-variant/40">
                <span className="text-dark-on-surface-variant">{pt.admin.overview.settlementReceipts}</span>
                <span className="text-dark-on-surface">{formatIdr(financeMetrics.totalPelunasan)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-dark-outline-variant/40">
                <span className="text-dark-on-surface-variant">{pt.admin.overview.partnerCommissions}</span>
                <span className="text-dark-secondary">-{formatIdr(financeMetrics.totalCommissionsPaid)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-dark-outline-variant/40">
                <span className="text-dark-on-surface-variant">{pt.admin.overview.tripExpenses}</span>
                <span className="text-dark-secondary">-{formatIdr(financeMetrics.totalExpenses)}</span>
              </div>
              <div className="flex justify-between pt-2 text-title-md font-semibold">
                <span className="text-dark-on-surface">{pt.admin.overview.netProfitRow}</span>
                <span className="text-dark-primary">{formatIdr(financeMetrics.netProfit)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. PACKAGES FULL CRUD + UPLOAD PHOTO + ALL CATEGORIES + COMMISSION */}
      {adminTab === 'packages' && (
        <div className="flex flex-col gap-gutter-lg">
          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: formatMsg(pt.admin.packages.allCount, { count: db.packages.length }) },
                  { id: 'open', label: ui.sections.openTrip },
                  { id: 'private', label: ui.sections.privateTrip },
                  { id: 'oneday', label: ui.sections.oneDayTrip },
                  { id: 'multiday', label: ui.sections.multiDayTrip },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setPkgCatFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${
                    pkgCatFilter === cat.id
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openNewPackageEditor}
              className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{pt.admin.packages.addNewBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Package Cards List */}
            <div className="lg:col-span-8 flex flex-col gap-3">
              {filteredPackages.map((pkg) => {
                const locPkg = localizePackage(pkg);
                const rawDest = db.destinations.find((d) => d.id === pkg.destinationId);
                const destLabel = rawDest ? localizeDestination(rawDest).name : pkg.destinationId;
                return (
                  <div
                    key={pkg.id}
                    className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-3.5 sm:p-gutter-md flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 h-14 sm:w-20 sm:h-16 rounded-lg overflow-hidden shrink-0 border border-dark-outline-variant/50">
                        <ResilientImage
                          src={pkg.imageUrl}
                          alt={pkg.imageAlt}
                          fallbackTitle={locPkg.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-label-sm font-mono">
                          <span className="text-accent uppercase">
                            {pkg.categories.map((c) => categoryLabels[c]).join(' · ')}
                          </span>
                          <span className="text-dark-on-surface-variant">·</span>
                          <span className="text-dark-primary">{destLabel}</span>
                        </div>
                        <h3 className="font-title text-title-md text-dark-on-surface">{locPkg.name}</h3>
                        <p className="font-mono text-body-sm text-dark-on-surface-variant tabular-nums">
                          {formatIdr(pkg.priceIdr)} / {formatUnit(pkg.priceUnit)} · {locPkg.duration} ·{' '}
                          {pt.admin.packages.commissionLabel}:{' '}
                          <span className="text-dark-primary">{formatIdr(pkg.partnerCommissionIdr)}</span>
                        </p>
                        <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-1">
                          {locPkg.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => setEditingPackage(JSON.parse(JSON.stringify(pkg)))}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-sm cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{pt.admin.packages.editPhotoBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => actions.onDeletePackage(pkg.id)}
                        aria-label={formatMsg(pt.admin.packages.deletePkgAria, { name: locPkg.name })}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-error hover:border-dark-error cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Schedule Manager */}
            <div className="lg:col-span-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
              <h3 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.packages.manageSchedulesTitle}
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  actions.onAddSchedule(newSchPkgId, newSchDate, newSchCap);
                }}
                className="flex flex-col gap-2.5"
              >
                <select
                  value={newSchPkgId}
                  onChange={(e) => setNewSchPkgId(e.target.value)}
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                >
                  {db.packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {localizePackage(p).name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={newSchDate}
                    onChange={(e) => setNewSchDate(e.target.value)}
                    className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 font-mono text-body-sm text-dark-on-surface"
                  />
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newSchCap}
                    onChange={(e) => setNewSchCap(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 font-mono text-body-sm text-dark-on-surface tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2.5 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer"
                >
                  {pt.admin.packages.addScheduleBtn}
                </button>
              </form>

              <div className="border-t border-dark-outline-variant/40 pt-3 flex flex-col gap-2 max-h-72 overflow-y-auto">
                {(db.packages.find((p) => p.id === newSchPkgId)?.schedules || []).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-lg bg-dark-surface-container-low px-3 py-2 text-body-sm font-mono tabular-nums"
                  >
                    <span>
                      {s.departureDate} ({s.bookedPax}/{s.maxCapacity})
                    </span>
                    <button
                      type="button"
                      onClick={() => actions.onDeleteSchedule(newSchPkgId, s.id)}
                      aria-label={pt.admin.packages.deleteScheduleAria}
                      className="text-dark-error hover:opacity-80 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. DESTINATIONS, GALLERY & TESTIMONIALS CRUD */}
      {adminTab === 'content' && (
        <div className="flex flex-col gap-gutter-xl">
          {/* Destinations */}
          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.content.manageDestTitle}
              </h2>
              <button
                type="button"
                onClick={openNewDestinationEditor}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-on-accent font-label text-label-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{pt.admin.content.addDestBtn}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {db.destinations.map((dest) => {
                const locDest = localizeDestination(dest);
                return (
                  <div
                    key={dest.id}
                    className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/60 p-gutter-md flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                        <ResilientImage
                          src={dest.heroImage}
                          alt={locDest.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-title text-body-md font-semibold text-dark-on-surface">
                          {locDest.name}
                        </h3>
                        <p className="text-body-sm text-dark-on-surface-variant line-clamp-1">
                          {formatMsg(pt.admin.content.objectsCount, { count: dest.attractions.length })} ·{' '}
                          {formatMsg(pt.admin.content.activitiesCount, { count: dest.activities.length })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingDest(JSON.parse(JSON.stringify(dest)))}
                        className="px-3 py-1.5 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-sm cursor-pointer"
                      >
                        {pt.admin.content.editBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => actions.onDeleteDestination(dest.id)}
                        aria-label={formatMsg(pt.admin.content.deleteDestAria, { name: locDest.name })}
                        className="p-2 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-error cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gallery Upload & Delete */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <div className="lg:col-span-5 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-3">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.content.uploadMediaTitle}
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!galTitle.trim() || !galImageUrl.trim()) return;
                  actions.onUpsertGalleryItem({
                    id: `gal-${Date.now()}`,
                    destinationId: galDestId,
                    category: galCat,
                    title: galTitle.trim(),
                    caption: galCaption.trim() || galTitle.trim(),
                    imageUrl: galImageUrl.trim(),
                    videoUrl: galVideoUrl.trim() || undefined,
                  });
                  setGalTitle('');
                  setGalCaption('');
                  setGalImageUrl('');
                  setGalVideoUrl('');
                }}
                className="flex flex-col gap-2.5"
              >
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={galDestId}
                    onChange={(e) => setGalDestId(e.target.value)}
                    className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 text-body-sm text-dark-on-surface"
                  >
                    {db.destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {localizeDestination(d).name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={galCat}
                    onChange={(e) => setGalCat(e.target.value as GalleryItem['category'])}
                    className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 text-body-sm text-dark-on-surface"
                  >
                    <option value="destinasi">{ui.galleryPage.categories.destinasi}</option>
                    <option value="snorkeling">{ui.galleryPage.categories.snorkeling}</option>
                    <option value="diving">{ui.galleryPage.categories.diving}</option>
                    <option value="perjalanan">{ui.galleryPage.categories.perjalanan}</option>
                    <option value="homestay">{ui.galleryPage.categories.homestay}</option>
                    <option value="tamu">{ui.galleryPage.categories.tamu}</option>
                    <option value="video">{ui.galleryPage.categories.video}</option>
                  </select>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {pt.admin.content.uploadPhotoLabel}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleGalleryUpload}
                    className="text-body-sm text-dark-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-dark-surface-container-high file:text-dark-primary cursor-pointer"
                  />
                </label>

                <input
                  type="text"
                  placeholder={pt.admin.content.orPhotoUrlPlaceholder}
                  value={galImageUrl}
                  onChange={(e) => setGalImageUrl(e.target.value)}
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
                <input
                  type="text"
                  placeholder={pt.admin.content.titlePlaceholder}
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
                <input
                  type="text"
                  placeholder={pt.admin.content.captionPlaceholder}
                  value={galCaption}
                  onChange={(e) => setGalCaption(e.target.value)}
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
                <input
                  type="url"
                  placeholder={pt.admin.content.youtubePlaceholder}
                  value={galVideoUrl}
                  onChange={(e) => setGalVideoUrl(e.target.value)}
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer"
                >
                  {pt.admin.content.saveGalleryBtn}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-3">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {formatMsg(pt.admin.content.mediaListTitle, { count: db.gallery.length })}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                {db.gallery.map((g) => {
                  const locG = localizeGalleryItem(g);
                  return (
                    <div
                      key={g.id}
                      className="relative rounded-lg overflow-hidden border border-dark-outline-variant/50 aspect-[4/3] group"
                    >
                      <ResilientImage
                        src={g.imageUrl}
                        alt={locG.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => actions.onDeleteGalleryItem(g.id)}
                        aria-label={formatMsg(pt.admin.content.deleteItemAria, { title: locG.title })}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-dark-surface/85 text-dark-error flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <div className="absolute inset-x-0 bottom-0 p-2 bg-dark-surface/85 text-body-sm truncate">
                        {locG.title}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Testimonials CRUD */}
          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-4">
            <h2 className="font-headline text-title-md text-dark-on-surface">
              {pt.admin.content.manageTestiTitle}
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!testName.trim() || !testQuote.trim()) return;
                actions.onUpsertTestimonial({
                  id: `test-${Date.now()}`,
                  name: testName.trim(),
                  origin: testOrigin.trim() || 'Indonesia',
                  packageName: testPkgName.trim() || 'Trip Raja Ampat',
                  quote: testQuote.trim(),
                });
                setTestName('');
                setTestOrigin('');
                setTestPkgName('');
                setTestQuote('');
              }}
              className="grid grid-cols-1 sm:grid-cols-4 gap-2"
            >
              <input
                type="text"
                placeholder={pt.admin.content.touristNamePlaceholder}
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
              />
              <input
                type="text"
                placeholder={pt.admin.content.originPlaceholder}
                value={testOrigin}
                onChange={(e) => setTestOrigin(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
              />
              <input
                type="text"
                placeholder={pt.admin.content.pkgTakenPlaceholder}
                value={testPkgName}
                onChange={(e) => setTestPkgName(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
              />
              <button
                type="submit"
                className="rounded-full bg-accent text-on-accent font-label text-label-sm py-2 cursor-pointer"
              >
                {pt.admin.content.addTestiBtn}
              </button>
              <input
                type="text"
                placeholder={pt.admin.content.quotePlaceholder}
                value={testQuote}
                onChange={(e) => setTestQuote(e.target.value)}
                className="sm:col-span-4 rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
              />
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {db.testimonials.map((item) => {
                const locT = localizeTestimonial(item);
                return (
                  <div
                    key={item.id}
                    className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/50 p-3 flex flex-col justify-between gap-2"
                  >
                    <p className="text-body-sm text-dark-on-surface-variant">“{locT.quote}”</p>
                    <div className="flex items-center justify-between pt-2 border-t border-dark-outline-variant/40">
                      <div>
                        <span className="font-semibold text-body-sm block text-dark-on-surface">
                          {item.name}
                        </span>
                        <span className="text-label-sm text-dark-primary">{locT.origin}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => actions.onDeleteTestimonial(item.id)}
                        aria-label={formatMsg(pt.admin.content.deleteTestiAria, { name: item.name })}
                        className="text-dark-error p-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. BOOKINGS & VERIFIKASI PEMBAYARAN */}
      {adminTab === 'bookings' && (
        <div className="flex flex-col gap-gutter-lg">
          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-md text-dark-on-surface">
              {pt.admin.bookings.verifyPayTitle}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-dark-outline-variant/50 text-dark-on-surface-variant">
                    <th className="py-2 pr-3">{pt.admin.bookings.colCode}</th>
                    <th className="py-2 pr-3">{pt.admin.bookings.colType}</th>
                    <th className="py-2 pr-3">{pt.admin.bookings.colSender}</th>
                    <th className="py-2 pr-3">{pt.admin.bookings.colAmount}</th>
                    <th className="py-2 pr-3">{pt.admin.bookings.colProof}</th>
                    <th className="py-2">{pt.admin.bookings.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-outline-variant/30 font-mono tabular-nums">
                  {db.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-3 text-accent">{p.bookingCode}</td>
                      <td className="py-2.5 pr-3 font-body">{pt.statuses.payType[p.paymentType]}</td>
                      <td className="py-2.5 pr-3 font-body text-dark-on-surface">
                        {p.senderName} ({p.bankName})
                      </td>
                      <td className="py-2.5 pr-3 text-dark-primary">{formatIdr(p.amountIdr)}</td>
                      <td className="py-2.5 pr-3 font-body text-dark-on-surface-variant">
                        {p.proofFileName}
                      </td>
                      <td className="py-2.5 flex items-center gap-2">
                        {p.verified ? (
                          <span className="inline-flex items-center gap-1 text-dark-primary">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>{pt.admin.bookings.verifiedBadge}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => actions.onVerifyPayment(p.id)}
                            className="px-3 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm cursor-pointer"
                          >
                            {pt.admin.bookings.verifyBtn}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => actions.onDeletePayment(p.id)}
                          aria-label={pt.admin.bookings.deletePayAria}
                          className="p-1.5 text-dark-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-md text-dark-on-surface">
              {pt.admin.bookings.allBookingsTitle}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-dark-outline-variant/50 text-dark-on-surface-variant">
                    <th className="py-2 pr-3">{pt.admin.bookings.colCode}</th>
                    <th className="py-2 pr-3">{pt.admin.bookings.colGuest}</th>
                    <th className="py-2 pr-3">{pt.admin.bookings.colPkgDate}</th>
                    <th className="py-2 pr-3">{pt.admin.bookings.colPayStatus}</th>
                    <th className="py-2 pr-3">{pt.admin.bookings.colBookingStatus}</th>
                    <th className="py-2">{pt.admin.bookings.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-outline-variant/30">
                  {db.bookings.map((b) => {
                    const rawPkg = db.packages.find((p) => p.id === b.packageId);
                    const locPkg = rawPkg ? localizePackage(rawPkg) : null;
                    return (
                      <tr key={b.id}>
                        <td className="py-2.5 pr-3 font-mono text-accent">{b.bookingCode}</td>
                        <td className="py-2.5 pr-3">
                          <span className="block font-medium text-dark-on-surface">{b.guestName}</span>
                          <span className="font-mono text-label-sm text-dark-on-surface-variant">{b.guestPhone}</span>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span className="block text-dark-on-surface">{locPkg?.name || b.packageId}</span>
                          <span className="font-mono text-label-sm text-dark-primary tabular-nums">
                            {b.departureDate} · {b.paxCount} {pt.portal.guest.paxUnit} · {formatIdr(b.totalAmountIdr)}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">
                          <select
                            value={b.paymentStatus}
                            onChange={(e) =>
                              actions.onUpdateBooking(b.id, {
                                paymentStatus: e.target.value as PaymentStatus,
                              })
                            }
                            className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-2.5 py-1 font-mono text-label-sm text-dark-primary"
                          >
                            <option value="Unpaid">{translatePaymentStatus('Unpaid')}</option>
                            <option value="DP">{translatePaymentStatus('DP')}</option>
                            <option value="Paid">{translatePaymentStatus('Paid')}</option>
                            <option value="Refund">{translatePaymentStatus('Refund')}</option>
                          </select>
                        </td>
                        <td className="py-2.5 pr-3">
                          <select
                            value={b.bookingStatus}
                            onChange={(e) =>
                              actions.onUpdateBooking(b.id, {
                                bookingStatus: e.target.value as BookingStatus,
                              })
                            }
                            className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-2.5 py-1 font-label text-label-sm text-dark-on-surface"
                          >
                            <option value="Pending">{translateBookingStatus('Pending')}</option>
                            <option value="Confirmed">{translateBookingStatus('Confirmed')}</option>
                            <option value="Completed">{translateBookingStatus('Completed')}</option>
                            <option value="Cancelled">{translateBookingStatus('Cancelled')}</option>
                          </select>
                        </td>
                        <td className="py-2.5 flex items-center gap-2">
                          {canReleaseTicket(b) && (
                            <button
                              type="button"
                              onClick={() => actions.onOpenETicket(b)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-sm cursor-pointer"
                            >
                              <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{pt.admin.bookings.eTicketBtn}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => actions.onDeleteBooking(b.id)}
                            aria-label={formatMsg(pt.admin.bookings.deleteBookingAria, { code: b.bookingCode })}
                            className="p-1.5 text-dark-error cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {(db.inquiries?.length || 0) > 0 && (
            <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.bookings.inquiriesTitle} ({db.inquiries?.length || 0})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-dark-outline-variant/50 text-dark-on-surface-variant">
                      <th className="py-2 pr-3">{pt.admin.bookings.colCode}</th>
                      <th className="py-2 pr-3">{pt.admin.bookings.colGuest}</th>
                      <th className="py-2 pr-3">{pt.admin.bookings.colPkgDate}</th>
                      <th className="py-2">{pt.admin.bookings.inquiriesColMsg}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-outline-variant/30">
                    {(db.inquiries || []).map((inq) => (
                      <tr key={inq.id}>
                        <td className="py-2.5 pr-3 font-mono text-accent">{inq.refCode}</td>
                        <td className="py-2.5 pr-3">
                          <span className="block font-medium text-dark-on-surface">{inq.name}</span>
                          <span className="font-mono text-label-sm text-dark-on-surface-variant">
                            {inq.phone}
                            {inq.email ? ` · ${inq.email}` : ''}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span className="block text-dark-on-surface">{inq.packageName}</span>
                          <span className="font-mono text-label-sm text-dark-primary">
                            {inq.createdAt.slice(0, 10)}
                          </span>
                        </td>
                        <td className="py-2.5 text-dark-on-surface-variant">
                          {inq.message || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. COMMISSIONS, FINANCE, REPORTS & USERS */}
      {adminTab === 'finance' && (
        <div className="flex flex-col gap-gutter-lg">
          {/* Report Export Bar */}
          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={reportFilterStatus}
                onChange={(e) => setReportFilterStatus(e.target.value as 'all' | BookingStatus)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3.5 py-2 font-label text-label-sm text-dark-on-surface"
              >
                <option value="all">{pt.admin.finance.allStatuses}</option>
                <option value="Pending">{translateBookingStatus('Pending')}</option>
                <option value="Confirmed">{translateBookingStatus('Confirmed')}</option>
                <option value="Completed">{translateBookingStatus('Completed')}</option>
                <option value="Cancelled">{translateBookingStatus('Cancelled')}</option>
              </select>
              <select
                value={reportFilterPkg}
                onChange={(e) => setReportFilterPkg(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3.5 py-2 font-label text-label-sm text-dark-on-surface"
              >
                <option value="all">{pt.admin.finance.allPackages}</option>
                {db.packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {localizePackage(p).name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={exportCsvReport}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-sm cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{pt.admin.finance.exportCsvBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-on-accent font-label text-label-sm cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{pt.admin.finance.printPdfBtn}</span>
              </button>
            </div>
          </div>

          {/* Partner Commissions & Expenses */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <div className="lg:col-span-7 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-3">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.finance.manageCommTitle}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-dark-outline-variant/50 text-dark-on-surface-variant">
                      <th className="py-2 pr-3">{pt.admin.finance.colPartner}</th>
                      <th className="py-2 pr-3">{pt.admin.finance.colCode}</th>
                      <th className="py-2 pr-3">{pt.admin.finance.colNominal}</th>
                      <th className="py-2 pr-3">{pt.admin.finance.colStatus}</th>
                      <th className="py-2">{pt.admin.finance.colDelete}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-outline-variant/30 font-mono tabular-nums">
                    {db.commissions.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-3 font-body text-dark-on-surface">{c.partnerName}</td>
                        <td className="py-2.5 pr-3 text-accent">{c.bookingCode}</td>
                        <td className="py-2.5 pr-3">
                          <input
                            type="number"
                            min={0}
                            value={c.nominalIdr}
                            onChange={(e) =>
                              actions.onUpdateCommission(c.id, {
                                nominalIdr: Math.max(0, parseInt(e.target.value, 10) || 0),
                              })
                            }
                            className="w-28 rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-2.5 py-1 text-dark-primary tabular-nums"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <select
                            value={c.status}
                            onChange={(e) =>
                              actions.onUpdateCommission(c.id, {
                                status: e.target.value as CommissionStatus,
                              })
                            }
                            className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-2.5 py-1 text-label-sm text-dark-on-surface"
                          >
                            <option value="pending">{translateCommissionStatus('pending')}</option>
                            <option value="approved">{translateCommissionStatus('approved')}</option>
                            <option value="paid">{translateCommissionStatus('paid')}</option>
                          </select>
                        </td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            onClick={() => actions.onDeleteCommission(c.id)}
                            aria-label={pt.admin.finance.deleteCommAria}
                            className="p-1.5 text-dark-error cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-3">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.finance.expensesTitle}
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = parseInt(expAmount, 10);
                  if (!expTitle.trim() || !amt) return;
                  actions.onAddExpense({
                    title: expTitle.trim(),
                    category: expCategory,
                    amountIdr: amt,
                    date: new Date().toISOString().slice(0, 10),
                  });
                  setExpTitle('');
                  setExpAmount('');
                }}
                className="flex flex-col gap-2"
              >
                <input
                  type="text"
                  placeholder={pt.admin.finance.expDescPlaceholder}
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={expCategory}
                    onChange={(e) =>
                      setExpCategory(
                        e.target.value as
                          | 'BBM & Kapal'
                          | 'Akomodasi'
                          | 'Konsumsi'
                          | 'Operasional Guide'
                          | 'Lainnya'
                      )
                    }
                    className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 text-body-sm text-dark-on-surface"
                  >
                    <option value="BBM & Kapal">{translateExpenseCategory('BBM & Kapal')}</option>
                    <option value="Akomodasi">{translateExpenseCategory('Akomodasi')}</option>
                    <option value="Konsumsi">{translateExpenseCategory('Konsumsi')}</option>
                    <option value="Operasional Guide">{translateExpenseCategory('Operasional Guide')}</option>
                    <option value="Lainnya">{translateExpenseCategory('Lainnya')}</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    placeholder={pt.admin.finance.expAmountPlaceholder}
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2 rounded-full bg-accent text-on-accent font-label text-label-sm cursor-pointer"
                >
                  {pt.admin.finance.addExpBtn}
                </button>
              </form>

              <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pt-2 border-t border-dark-outline-variant/40">
                {db.expenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between text-body-sm bg-dark-surface-container-low px-3 py-2 rounded-lg"
                  >
                    <div>
                      <span className="block text-dark-on-surface">{exp.title}</span>
                      <span className="font-mono text-label-sm text-dark-secondary tabular-nums">
                        {formatIdr(exp.amountIdr)} · {exp.date}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => actions.onDeleteExpense(exp.id)}
                      aria-label={pt.admin.finance.deleteExpAria}
                      className="text-dark-error p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* User Accounts Full CRUD */}
          <div className="rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-4">
            <h2 className="font-headline text-title-md text-dark-on-surface">
              {pt.admin.finance.manageUsersTitle}
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!userName.trim() || !userEmail.trim()) return;
                actions.onUpsertUser({
                  id: `u-${userRole}-${Date.now()}`,
                  name: userName.trim(),
                  email: userEmail.trim(),
                  phone: userPhone.trim() || '+62 812 0000 0000',
                  role: userRole,
                  organization: userOrg.trim() || undefined,
                  password: userPassword.trim() || undefined,
                });
                setUserName('');
                setUserEmail('');
                setUserPhone('');
                setUserOrg('');
                setUserPassword('');
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2"
            >
              <input
                type="text"
                placeholder={pt.admin.finance.fullNamePlaceholder}
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3.5 py-2 text-body-sm text-dark-on-surface"
              />
              <input
                type="email"
                placeholder={pt.admin.finance.emailPlaceholder}
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3.5 py-2 text-body-sm text-dark-on-surface"
              />
              <input
                type="tel"
                placeholder={pt.admin.finance.phonePlaceholder}
                value={userPhone}
                onChange={(e) => setUserPhone(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3.5 py-2 font-mono text-body-sm text-dark-on-surface"
              />
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value as UserRole)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 text-body-sm text-dark-on-surface"
              >
                <option value="admin">{roleLabel('admin')}</option>
                <option value="operator">{roleLabel('operator')}</option>
                <option value="partner">{roleLabel('partner')}</option>
                <option value="guest">{roleLabel('guest')}</option>
              </select>
              <input
                type="text"
                placeholder={pt.admin.finance.orgPlaceholder}
                value={userOrg}
                onChange={(e) => setUserOrg(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3.5 py-2 text-body-sm text-dark-on-surface"
              />
              <input
                type="password"
                minLength={6}
                placeholder={pt.admin.finance.passwordOptionalPlaceholder}
                value={userPassword}
                onChange={(e) => setUserPassword(e.target.value)}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3.5 py-2 text-body-sm text-dark-on-surface"
              />
              <button
                type="submit"
                className="rounded-full bg-accent text-on-accent font-label text-label-sm py-2 cursor-pointer"
              >
                {pt.admin.finance.addUserBtn}
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-dark-outline-variant/50 text-dark-on-surface-variant">
                    <th className="py-2 pr-3">{pt.admin.finance.colName}</th>
                    <th className="py-2 pr-3">{pt.admin.finance.colEmailPhone}</th>
                    <th className="py-2 pr-3">{pt.admin.finance.colRole}</th>
                    <th className="py-2">{pt.admin.finance.colDelete}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-outline-variant/30">
                  {db.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2 pr-3 font-medium text-dark-on-surface">
                        {u.name}
                        {u.organization && (
                          <span className="block text-label-sm text-dark-on-surface-variant">
                            {u.organization}
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3 font-mono text-label-sm text-dark-on-surface-variant">
                        {u.email} · {u.phone}
                      </td>
                      <td className="py-2 pr-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            actions.onUpsertUser({ ...u, role: e.target.value as UserRole })
                          }
                          className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-1 font-label text-label-sm text-dark-primary"
                        >
                          <option value="admin">{roleLabel('admin')}</option>
                          <option value="operator">{roleLabel('operator')}</option>
                          <option value="partner">{roleLabel('partner')}</option>
                          <option value="guest">{roleLabel('guest')}</option>
                        </select>
                      </td>
                      <td className="py-2">
                        {u.id !== currentUser.id ? (
                          <button
                            type="button"
                            onClick={() => actions.onDeleteUser(u.id)}
                            aria-label={formatMsg(pt.admin.content.deleteItemAria, { title: u.name })}
                            className="p-1.5 text-dark-error cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        ) : (
                          <span className="text-label-sm text-dark-primary">{pt.admin.finance.activeAccount}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. EDIT SEMUA DETAIL WEB, KOMISI DEFAULT, REKENING & AUDIT LOG */}
      {adminTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-8 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.settings.title}
              </h2>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-label-sm text-dark-secondary cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pt.admin.settings.resetDefaultBtn}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      actions.onResetDatabase();
                      setConfirmReset(false);
                      setSettingsMsg(pt.admin.settings.resetDoneMsg);
                    }}
                    className="px-3 py-1.5 rounded-full bg-dark-error text-dark-on-error font-label text-label-sm cursor-pointer"
                  >
                    {pt.admin.settings.confirmResetBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-full bg-dark-surface-container-low text-label-sm cursor-pointer"
                  >
                    {pt.admin.settings.cancelBtn}
                  </button>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                actions.onUpdateSettings(settingsDraft);
                setSettingsMsg(pt.admin.settings.saveDoneMsg);
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {/* Hero Section */}
              <div className="sm:col-span-2 border-b border-dark-outline-variant/40 pb-3 flex flex-col gap-2">
                <h3 className="font-label text-label-lg text-accent">
                  {pt.admin.settings.heroSectionTitle}
                </h3>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-dark-on-surface-variant">
                    {pt.admin.settings.heroHeadlineLabel}
                  </span>
                  <input
                    type="text"
                    value={settingsDraft.heroHeadline}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })
                    }
                    className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-dark-on-surface-variant">
                    {pt.admin.settings.heroDescLabel}
                  </span>
                  <textarea
                    rows={2}
                    value={settingsDraft.heroDescription}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroDescription: e.target.value })
                    }
                    className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-3 text-body-sm text-dark-on-surface"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-dark-surface-container-high text-dark-primary font-label text-label-sm cursor-pointer">
                    <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    <span>{pt.admin.settings.uploadHeroBtn}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleHeroImageUpload(e, 'heroImageUrl')}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder={pt.admin.settings.orHeroUrlPlaceholder}
                    value={settingsDraft.heroImageUrl}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroImageUrl: e.target.value })
                    }
                    className="flex-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                  />
                </div>
              </div>

              {/* INTI LAYANAN DAMPIER */}
              <div className="sm:col-span-2 border-b border-dark-outline-variant/40 pb-3 flex flex-col gap-2">
                <h3 className="font-label text-label-lg text-accent">
                  {pt.admin.settings.dampierSectionTitle}
                </h3>
                <input
                  type="text"
                  value={settingsDraft.dampierTitle}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, dampierTitle: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
                <textarea
                  rows={2}
                  value={settingsDraft.dampierQuote}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, dampierQuote: e.target.value })
                  }
                  className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-3 text-body-sm text-dark-on-surface"
                />
                <textarea
                  rows={2}
                  value={settingsDraft.dampierServiceConcept}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, dampierServiceConcept: e.target.value })
                  }
                  className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-3 text-body-sm text-dark-on-surface"
                />
              </div>

              {/* Brand, Contacts, Bank & Commission */}
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.brandNameLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.brandName}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, brandName: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.taglineLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.tagline}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })}
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.whatsappLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.phoneDisplayLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.phoneDisplay}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, phoneDisplay: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.emailLabel}
                </span>
                <input
                  type="email"
                  value={settingsDraft.email}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.hoursLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.operationalHours}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, operationalHours: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.officeAddressLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.officeAddress}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, officeAddress: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.bankNameLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.bankName}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, bankName: e.target.value })}
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.accountNumberLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.bankAccountNumber}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, bankAccountNumber: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.accountHolderLabel}
                </span>
                <input
                  type="text"
                  value={settingsDraft.bankAccountHolder}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, bankAccountHolder: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.defaultCommissionLabel}
                </span>
                <input
                  type="number"
                  value={settingsDraft.defaultPartnerCommissionIdr}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      defaultPartnerCommissionIdr: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.minDpLabel}
                </span>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={settingsDraft.defaultDpPercent}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      defaultDpPercent: Math.min(100, Math.max(10, parseInt(e.target.value, 10) || 30)),
                    })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 font-mono text-body-sm text-dark-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.ticketRuleLabel}
                </span>
                <select
                  value={settingsDraft.ticketReleaseRule}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      ticketReleaseRule: e.target.value as 'DP' | 'Paid',
                    })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                >
                  <option value="DP">{pt.statuses.ticketRule.DP}</option>
                  <option value="Paid">{pt.statuses.ticketRule.Paid}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.youtubeUrlLabel}
                </span>
                <input
                  type="url"
                  value={settingsDraft.youtubeUrl}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, youtubeUrl: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-dark-on-surface-variant">
                  {pt.admin.settings.instagramUrlLabel}
                </span>
                <input
                  type="url"
                  value={settingsDraft.instagramUrl}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })
                  }
                  className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
                />
              </label>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer"
                >
                  {pt.admin.settings.saveAllBtn}
                </button>
                {settingsMsg && (
                  <span className="text-body-sm text-dark-primary">{settingsMsg}</span>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-dark-primary" aria-hidden="true" />
              <h2 className="font-headline text-title-md text-dark-on-surface">
                {pt.admin.settings.auditLogTitle}
              </h2>
            </div>
            <div className="flex flex-col gap-2 max-h-[540px] overflow-y-auto">
              {db.activityLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/40 p-3 flex flex-col gap-0.5"
                >
                  <div className="flex justify-between font-mono text-label-sm text-dark-primary">
                    <span>
                      {log.actor} ({roleLabel(log.role)})
                    </span>
                    <span>{log.timestamp.slice(0, 10)}</span>
                  </div>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">{log.action}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FULL PACKAGE EDITOR MODAL (Photo Upload, Categories, Description, Commission, Itinerary) */}
      {editingPackage && (
        <PackageEditorModal
          initialPkg={editingPackage}
          destinations={db.destinations}
          onClose={() => setEditingPackage(null)}
          onSave={(updated) => {
            actions.onUpsertPackage(updated);
            setEditingPackage(null);
          }}
        />
      )}

      {/* FULL DESTINATION EDITOR MODAL */}
      {editingDest && (
        <DestinationEditorModal
          initialDest={editingDest}
          onClose={() => setEditingDest(null)}
          onSave={(updated) => {
            actions.onUpsertDestination(updated);
            setEditingDest(null);
          }}
        />
      )}
    </div>
  );
}

function PackageEditorModal({
  initialPkg,
  destinations,
  onClose,
  onSave,
}: {
  initialPkg: TravelPackage;
  destinations: Destination[];
  onClose: () => void;
  onSave: (pkg: TravelPackage) => void;
}) {
  const { language, ui, portal: pt, localizeDestination } = useLanguage();
  const [pkg, setPkg] = useState<TravelPackage>(initialPkg);
  const [facilitiesText, setFacilitiesText] = useState(initialPkg.facilities.join('\n'));
  const [includedText, setIncludedText] = useState(initialPkg.included.join('\n'));
  const [excludedText, setExcludedText] = useState(initialPkg.excluded.join('\n'));
  const [error, setError] = useState<string | null>(null);

  const toggleCategory = (cat: PackageCategory) => {
    setPkg((prev) => {
      const exists = prev.categories.includes(cat);
      const next = exists
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat];
      const safeNext: PackageCategory[] = next.length > 0 ? next : ['open'];
      const nextPrimary = safeNext.includes('private')
        ? 'private'
        : safeNext.includes('open')
        ? 'open'
        : prev.primaryCategory;
      return {
        ...prev,
        categories: safeNext,
        primaryCategory: nextPrimary,
      };
    });
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readAndCompressImageFile(file);
    setPkg((prev) => ({ ...prev, imageUrl: dataUrl }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pkg.name.trim() || !pkg.description.trim()) {
      setError(pt.admin.pkgEditor.errRequired);
      return;
    }
    onSave({
      ...pkg,
      name: pkg.name.trim(),
      description: pkg.description.trim(),
      imageAlt: pkg.imageAlt.trim() || pkg.name.trim(),
      facilities: facilitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
      included: includedText.split('\n').map((s) => s.trim()).filter(Boolean),
      excluded: excludedText.split('\n').map((s) => s.trim()).filter(Boolean),
      itinerary: pkg.itinerary.filter((i) => i.day.trim() || i.description.trim()),
    });
  };

  const allCategories: { id: PackageCategory; label: string }[] = [
    { id: 'open', label: ui.sections.openTrip },
    { id: 'private', label: ui.sections.privateTrip },
    { id: 'oneday', label: ui.sections.oneDayTrip },
    { id: 'multiday', label: ui.sections.multiDayTrip },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-gutter-md bg-dark-surface/85 backdrop-blur-md"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-xl bg-dark-surface-container border border-dark-outline-variant/70 p-4 sm:p-gutter-lg flex flex-col gap-3.5">
        <div className="flex items-center justify-between border-b border-dark-outline-variant/40 pb-3">
          <h3 className="font-headline text-headline-sm text-dark-on-surface">
            {pt.admin.pkgEditor.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={pt.admin.pkgEditor.closeAria}
            className="w-9 h-9 rounded-full bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {/* Upload Foto Trip */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-4 h-28 sm:h-28 rounded-lg overflow-hidden border border-dark-outline-variant/60">
              <ResilientImage
                src={pkg.imageUrl}
                alt={pkg.name || pt.admin.pkgEditor.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-8 flex flex-col gap-2">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.photoLabel}
              </span>
              <label className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-sm cursor-pointer">
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                <span>{pt.admin.pkgEditor.uploadPhotoBtn}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={pkg.imageUrl}
                onChange={(e) => setPkg({ ...pkg, imageUrl: e.target.value })}
                placeholder={pt.admin.pkgEditor.photoUrlPlaceholder}
                className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.pkgNameLabel}
              </span>
              <input
                type="text"
                value={pkg.name}
                onChange={(e) => setPkg({ ...pkg, name: e.target.value })}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.destRegionLabel}
              </span>
              <select
                value={pkg.destinationId}
                onChange={(e) => setPkg({ ...pkg, destinationId: e.target.value })}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {localizeDestination(d).name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* All Categories Multi-Select */}
          <div className="flex flex-col gap-1.5">
            <span className="text-label-sm text-dark-on-surface-variant">
              {pt.admin.pkgEditor.categoriesLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((cat) => {
                const active = pkg.categories.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${
                      active
                        ? 'bg-accent text-on-accent'
                        : 'bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pricing, Duration, Capacity, Commission */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.priceLabel}
              </span>
              <input
                type="number"
                min={0}
                value={pkg.priceIdr}
                onChange={(e) =>
                  setPkg({ ...pkg, priceIdr: Math.max(0, parseInt(e.target.value, 10) || 0) })
                }
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 font-mono text-body-sm text-dark-on-surface tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.unitLabel}
              </span>
              <select
                value={pkg.priceUnit}
                onChange={(e) => setPkg({ ...pkg, priceUnit: e.target.value as 'pax' | 'paket' })}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 text-body-sm text-dark-on-surface"
              >
                <option value="pax">{pt.admin.pkgEditor.perPax}</option>
                <option value="paket">{pt.admin.pkgEditor.perPkg}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.durationLabel}
              </span>
              <input
                type="text"
                value={pkg.duration}
                onChange={(e) => setPkg({ ...pkg, duration: e.target.value })}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 font-mono text-body-sm text-dark-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.maxPaxLabel}
              </span>
              <input
                type="number"
                min={1}
                value={pkg.maxParticipants}
                onChange={(e) =>
                  setPkg({
                    ...pkg,
                    maxParticipants: Math.max(1, parseInt(e.target.value, 10) || 1),
                  })
                }
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 font-mono text-body-sm text-dark-on-surface tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-primary">
                {pt.admin.pkgEditor.partnerCommLabel}
              </span>
              <input
                type="number"
                min={0}
                value={pkg.partnerCommissionIdr}
                onChange={(e) =>
                  setPkg({
                    ...pkg,
                    partnerCommissionIdr: Math.max(0, parseInt(e.target.value, 10) || 0),
                  })
                }
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 font-mono text-body-sm text-dark-primary tabular-nums"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-dark-on-surface-variant">
              {pt.admin.pkgEditor.descLabel}
            </span>
            <textarea
              rows={3}
              value={pkg.description}
              onChange={(e) => setPkg({ ...pkg, description: e.target.value })}
              className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-3 text-body-sm text-dark-on-surface"
            />
          </label>

          {/* Itinerary Builder */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.itineraryLabel}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPkg((prev) => ({
                    ...prev,
                    itinerary: [
                      ...prev.itinerary,
                      { day: localizeDayLabel(`Hari ${prev.itinerary.length + 1}`, language), description: '' },
                    ],
                  }))
                }
                className="text-label-sm text-dark-primary hover:underline cursor-pointer"
              >
                {pt.admin.pkgEditor.addDayBtn}
              </button>
            </div>
            {pkg.itinerary.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.day}
                  onChange={(e) => {
                    const next = [...pkg.itinerary];
                    next[idx] = { ...next[idx], day: e.target.value };
                    setPkg({ ...pkg, itinerary: next });
                  }}
                  className="w-24 rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-1.5 font-mono text-body-sm text-accent"
                />
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => {
                    const next = [...pkg.itinerary];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setPkg({ ...pkg, itinerary: next });
                  }}
                  placeholder={pt.admin.pkgEditor.activityPlaceholder}
                  className="flex-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-3 py-1.5 text-body-sm text-dark-on-surface"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPkg({
                      ...pkg,
                      itinerary: pkg.itinerary.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-dark-error cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.pkgEditor.facilitiesLabel}
              </span>
              <textarea
                rows={4}
                value={facilitiesText}
                onChange={(e) => setFacilitiesText(e.target.value)}
                className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-2.5 text-body-sm text-dark-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-primary">
                {pt.admin.pkgEditor.includedLabel}
              </span>
              <textarea
                rows={4}
                value={includedText}
                onChange={(e) => setIncludedText(e.target.value)}
                className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-2.5 text-body-sm text-dark-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-secondary">
                {pt.admin.pkgEditor.excludedLabel}
              </span>
              <textarea
                rows={4}
                value={excludedText}
                onChange={(e) => setExcludedText(e.target.value)}
                className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-2.5 text-body-sm text-dark-on-surface"
              />
            </label>
          </div>

          {error && <p className="text-body-sm text-dark-error">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-label text-label-sm cursor-pointer"
            >
              {pt.admin.pkgEditor.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-accent text-on-accent font-label text-label-sm hover:bg-dark-secondary cursor-pointer"
            >
              {pt.admin.pkgEditor.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DestinationEditorModal({
  initialDest,
  onClose,
  onSave,
}: {
  initialDest: Destination;
  onClose: () => void;
  onSave: (dest: Destination) => void;
}) {
  const { portal: pt } = useLanguage();
  const [dest, setDest] = useState<Destination>(initialDest);
  const [attractionsText, setAttractionsText] = useState(initialDest.attractions.join('\n'));
  const [activitiesText, setActivitiesText] = useState(initialDest.activities.join('\n'));
  const [destError, setDestError] = useState<string | null>(null);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readAndCompressImageFile(file);
    setDest((prev) => ({
      ...prev,
      heroImage: dataUrl,
      gallery: [dataUrl, ...prev.gallery.filter((g) => g !== dataUrl)],
    }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-gutter-md bg-dark-surface/85 backdrop-blur-md"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xl bg-dark-surface-container border border-dark-outline-variant/70 p-4 sm:p-gutter-lg flex flex-col gap-3.5">
        <div className="flex items-center justify-between border-b border-dark-outline-variant/40 pb-3">
          <h3 className="font-headline text-headline-sm text-dark-on-surface">
            {pt.admin.destEditor.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={pt.admin.destEditor.closeAria}
            className="w-9 h-9 rounded-full bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!dest.name.trim()) {
              setDestError(pt.admin.destEditor.namePlaceholder);
              return;
            }
            setDestError(null);
            onSave({
              ...dest,
              name: dest.name.trim(),
              attractions: attractionsText.split('\n').map((s) => s.trim()).filter(Boolean),
              activities: activitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
            });
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-24 h-16 rounded-lg overflow-hidden shrink-0">
              <ResilientImage
                src={dest.heroImage}
                alt={dest.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <label className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-sm cursor-pointer">
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                <span>{pt.admin.destEditor.uploadPhotoBtn}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={dest.heroImage}
                onChange={(e) => setDest({ ...dest, heroImage: e.target.value })}
                placeholder={pt.admin.destEditor.heroUrlPlaceholder}
                className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-1.5 text-body-sm text-dark-on-surface"
              />
            </div>
          </div>

          <input
            type="text"
            placeholder={pt.admin.destEditor.namePlaceholder}
            value={dest.name}
            onChange={(e) => setDest({ ...dest, name: e.target.value })}
            className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
          />
          <input
            type="text"
            placeholder={pt.admin.destEditor.subtitlePlaceholder}
            value={dest.subtitle}
            onChange={(e) => setDest({ ...dest, subtitle: e.target.value })}
            className="rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2 text-body-sm text-dark-on-surface"
          />
          <textarea
            rows={3}
            placeholder={pt.admin.destEditor.descPlaceholder}
            value={dest.description}
            onChange={(e) => setDest({ ...dest, description: e.target.value })}
            className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-3 text-body-sm text-dark-on-surface"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.destEditor.attractionsLabel}
              </span>
              <textarea
                rows={4}
                value={attractionsText}
                onChange={(e) => setAttractionsText(e.target.value)}
                className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-2.5 text-body-sm text-dark-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-dark-on-surface-variant">
                {pt.admin.destEditor.activitiesLabel}
              </span>
              <textarea
                rows={4}
                value={activitiesText}
                onChange={(e) => setActivitiesText(e.target.value)}
                className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-2.5 text-body-sm text-dark-on-surface"
              />
            </label>
          </div>

          {destError && <p className="text-body-sm text-dark-error">{destError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-label text-label-sm cursor-pointer"
            >
              {pt.admin.destEditor.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full bg-accent text-on-accent font-label text-label-sm cursor-pointer"
            >
              {pt.admin.destEditor.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
