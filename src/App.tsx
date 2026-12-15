import { useEffect, useState } from 'react';
import { AdminActions } from './components/AdminFullControl';
import { AuthModal } from './components/AuthModal';
import { ContactView } from './components/ContactView';
import { DestinationsView } from './components/DestinationsView';
import { ETicketModal } from './components/ETicketModal';
import { Footer } from './components/Footer';
import { GalleryView, LightboxModal } from './components/GalleryView';
import { ActivePage, Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { InquirySubmissionPayload } from './components/InquirySection';
import { PackagesView } from './components/PackagesView';
import { PortalView } from './components/PortalView';
import { PrivacyModal } from './components/PrivacyModal';
import { TripModal } from './components/TripModal';
import {
  apiAction,
  apiLogin,
  apiLogout,
  apiRegister,
  claimMysqlAdmin,
  fetchBootstrap,
  fetchServerStatus,
  ServerStatus,
  setupMysqlInstall,
} from './data/api';
import { LanguageCode, LANGUAGES, TRANSLATIONS, formatMsg } from './data/i18n';
import { LanguageProvider } from './data/LanguageContext';
import { PORTAL_TRANSLATIONS } from './data/i18nPortals';
import {
  AppDatabase,
  BookingRecord,
  BookingStatus,
  CommissionStatus,
  Destination,
  DestinationSlug,
  GalleryItem,
  generateBookingCode,
  loadDatabase,
  PaymentStatus,
  resetDatabase,
  saveDatabase,
  SiteSettings,
  TestimonialItem,
  TravelPackage,
  UserAccount,
  UserRole,
} from './data/store';

export default function App() {
  const [db, setDb] = useState<AppDatabase>(() => loadDatabase());
  const [serverStatus, setServerStatus] = useState<ServerStatus>({
    mode: 'local',
    configured: false,
    hasAdminPassword: false,
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [language, setLanguage] = useState<LanguageCode>('id');
  const [packagesDestFilter, setPackagesDestFilter] = useState<'all' | DestinationSlug>('all');

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const [modalPackage, setModalPackage] = useState<TravelPackage | null>(null);
  const [eTicketBooking, setETicketBooking] = useState<BookingRecord | null>(null);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [selectedInquiryCourse, setSelectedInquiryCourse] = useState<string | null>(null);

  const isMysqlMode = serverStatus.mode === 'mysql';

  const refreshMysqlDb = async () => {
    const boot = await fetchBootstrap();
    setDb({
      ...boot.db,
      inquiries: boot.db.inquiries || [],
    });
    setCurrentUser(boot.user);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      const status = await fetchServerStatus();
      if (!active) return;
      setServerStatus(status);
      if (status.mode === 'mysql' && status.configured) {
        try {
          const boot = await fetchBootstrap();
          if (!active) return;
          setDb({
            ...boot.db,
            inquiries: boot.db.inquiries || [],
          });
          setCurrentUser(boot.user);
        } catch (err) {
          if (!active) return;
          setSyncError(err instanceof Error ? err.message : 'Gagal memuat data MySQL.');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (serverStatus.mode === 'local') {
      saveDatabase(db);
    }
  }, [db, serverStatus.mode]);

  useEffect(() => {
    const langMeta = LANGUAGES.find((l) => l.code === language);
    document.documentElement.lang = language;
    document.documentElement.dir = langMeta?.dir || 'ltr';
    const meta = TRANSLATIONS[language].meta;
    document.title = meta.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
  }, [language]);

  const uid = (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  useEffect(() => {
    if (activePage === 'portal' && !currentUser) {
      setActivePage('home');
    }
  }, [activePage, currentUser]);

  const appendLog = (
    database: AppDatabase,
    actor: string,
    role: UserRole,
    action: string
  ) => [
    {
      id: uid('log'),
      actor,
      role,
      action,
      timestamp: new Date().toISOString(),
    },
    ...database.activityLogs,
  ];

  const runMysqlAction = async (action: string, body?: Record<string, unknown>) => {
    setSyncError(null);
    try {
      await apiAction(action, body);
      await refreshMysqlDb();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan perubahan ke MySQL.';
      setSyncError(message);
    }
  };

  const handleCreateBooking = async (input: {
    pkg: TravelPackage;
    scheduleId: string;
    paxCount: number;
    guestName: string;
    guestPhone: string;
    guestEmail: string;
    guestDocumentName?: string;
    notes?: string;
    isPartnerBooking?: boolean;
  }): Promise<{ ok: boolean; error?: string; booking?: BookingRecord }> => {
    if (isMysqlMode) {
      if (!serverStatus.configured) {
        return {
          ok: false,
          error: 'Database MySQL cPanel belum dihubungkan. Buka menu Login untuk menyelesaikan setup.',
        };
      }
      try {
        const res = await apiAction<{ ok: true; booking: BookingRecord }>('create_booking', {
          packageId: input.pkg.id,
          scheduleId: input.scheduleId,
          paxCount: input.paxCount,
          guestName: input.guestName,
          guestPhone: input.guestPhone,
          guestEmail: input.guestEmail,
          guestDocumentName: input.guestDocumentName,
          notes: input.notes,
        });
        await refreshMysqlDb();
        return { ok: true, booking: res.booking };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Gagal memproses booking ke MySQL.',
        };
      }
    }

    const targetPkg = db.packages.find((p) => p.id === input.pkg.id);
    const targetSch = targetPkg?.schedules.find((s) => s.id === input.scheduleId);
    const appErrors = PORTAL_TRANSLATIONS[language].appErrors;
    if (!targetPkg || !targetSch) {
      return { ok: false, error: appErrors.scheduleNotFound };
    }

    const remaining = targetSch.maxCapacity - targetSch.bookedPax;
    if (remaining < input.paxCount) {
      return {
        ok: false,
        error: formatMsg(appErrors.seatsInsufficient, {
          seats: Math.max(0, remaining),
        }),
      };
    }

    const totalAmountIdr =
      targetPkg.priceUnit === 'pax'
        ? targetPkg.priceIdr * input.paxCount
        : targetPkg.priceIdr;
    const dpAmountIdr = Math.round(
      (totalAmountIdr * db.settings.defaultDpPercent) / 100
    );

    const newBooking: BookingRecord = {
      id: uid('bk'),
      bookingCode: generateBookingCode(),
      packageId: targetPkg.id,
      scheduleId: targetSch.id,
      destinationId: targetPkg.destinationId,
      userId: currentUser?.id || 'u-guest-1',
      partnerId:
        currentUser?.role === 'partner' || input.isPartnerBooking
          ? currentUser?.id || 'u-partner-1'
          : undefined,
      operatorId: targetSch.operatorId,
      guestName: input.guestName,
      guestPhone: input.guestPhone,
      guestEmail: input.guestEmail,
      guestDocumentName: input.guestDocumentName,
      departureDate: targetSch.departureDate,
      paxCount: input.paxCount,
      totalAmountIdr,
      dpAmountIdr,
      paidAmountIdr: 0,
      bookingStatus: 'Confirmed',
      paymentStatus: 'Unpaid',
      notes: input.notes,
      createdAt: new Date().toISOString(),
    };

    setDb((prev) => {
      const updatedPackages = prev.packages.map((p) =>
        p.id !== targetPkg.id
          ? p
          : {
              ...p,
              schedules: p.schedules.map((s) =>
                s.id !== targetSch.id
                  ? s
                  : {
                      ...s,
                      bookedPax: s.bookedPax + input.paxCount,
                      status: (s.bookedPax + input.paxCount >= s.maxCapacity
                        ? 'Full'
                        : 'Open') as 'Open' | 'Full' | 'Completed',
                    }
              ),
            }
      );

      const nextCommissions = newBooking.partnerId
        ? [
            {
              id: uid('com'),
              partnerId: newBooking.partnerId,
              partnerName: currentUser?.name || appErrors.partnerFallback,
              bookingId: newBooking.id,
              bookingCode: newBooking.bookingCode,
              packageName: targetPkg.name,
              nominalIdr: targetPkg.partnerCommissionIdr,
              status: 'pending' as CommissionStatus,
              createdAt: new Date().toISOString(),
            },
            ...prev.commissions,
          ]
        : prev.commissions;

      return {
        ...prev,
        packages: updatedPackages,
        bookings: [newBooking, ...prev.bookings],
        commissions: nextCommissions,
        notifications: [
          {
            id: uid('notif'),
            userId: newBooking.userId,
            title: `Booking ${newBooking.bookingCode} Dikonfirmasi`,
            message: `Kursi untuk ${targetPkg.name} (${targetSch.departureDate}) telah diamankan. Silakan unggah bukti pembayaran DP/Pelunasan.`,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        activityLogs: appendLog(
          prev,
          input.guestName,
          currentUser?.role || 'guest',
          `Membuat booking ${newBooking.bookingCode} (${targetPkg.name}, ${input.paxCount} pax)`
        ),
      };
    });

    return { ok: true, booking: newBooking };
  };

  const handleSubmitInquiry = async (payload: InquirySubmissionPayload) => {
    if (isMysqlMode && serverStatus.configured) {
      try {
        await apiAction('create_inquiry', {
          refCode: payload.refCode,
          name: payload.name,
          phone: payload.phone,
          email: payload.email || '',
          packageName: payload.packageName,
          message: payload.message || '',
          source: payload.source,
        });
        if (currentUser?.role === 'admin') {
          await refreshMysqlDb();
        }
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Gagal mengirim pesan ke server.');
      }
      return;
    }

    setDb((prev) => ({
      ...prev,
      inquiries: [
        {
          id: uid('inq'),
          refCode: payload.refCode,
          name: payload.name,
          phone: payload.phone,
          email: payload.email || '',
          packageName: payload.packageName,
          message: payload.message || '',
          source: payload.source,
          createdAt: new Date().toISOString(),
        },
        ...(prev.inquiries || []),
      ].slice(0, 100),
      activityLogs: appendLog(
        prev,
        payload.name,
        'guest',
        `Mengirim pesan/konsultasi (${payload.refCode}): ${payload.packageName}`
      ),
    }));
  };

  const handleSubmitPaymentProof = (input: {
    bookingId: string;
    paymentType: 'DP' | 'Pelunasan';
    amountIdr: number;
    bankName: string;
    senderName: string;
    proofFileName: string;
  }) => {
    if (isMysqlMode) {
      void runMysqlAction('submit_payment_proof', {
        bookingId: input.bookingId,
        paymentType: input.paymentType,
        amountIdr: input.amountIdr,
        bankName: input.bankName,
        senderName: input.senderName,
        proofFileName: input.proofFileName,
      });
      return;
    }

    const booking = db.bookings.find((b) => b.id === input.bookingId);
    if (!booking) return;

    setDb((prev) => ({
      ...prev,
      payments: [
        {
          id: uid('pay'),
          bookingId: booking.id,
          bookingCode: booking.bookingCode,
          paymentType: input.paymentType,
          amountIdr: input.amountIdr,
          bankName: input.bankName,
          senderName: input.senderName,
          proofFileName: input.proofFileName,
          verified: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.payments,
      ],
      activityLogs: appendLog(
        prev,
        currentUser?.name || input.senderName,
        currentUser?.role || 'guest',
        `Mengunggah bukti ${input.paymentType} untuk ${booking.bookingCode} (${input.proofFileName})`
      ),
    }));
  };

  const handleVerifyPayment = (paymentId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('verify_payment', { paymentId });
      return;
    }

    const payment = db.payments.find((p) => p.id === paymentId);
    if (!payment || payment.verified) return;

    setDb((prev) => {
      const targetBooking = prev.bookings.find((b) => b.id === payment.bookingId);
      const updatedPayments = prev.payments.map((p) =>
        p.id === paymentId
          ? { ...p, verified: true, verifiedBy: currentUser?.name || 'Admin' }
          : p
      );

      const updatedBookings = prev.bookings.map((b) => {
        if (b.id !== payment.bookingId) return b;
        const newPaid = b.paidAmountIdr + payment.amountIdr;
        const nextPayStatus =
          newPaid >= b.totalAmountIdr ? 'Paid' : newPaid > 0 ? 'DP' : 'Unpaid';
        return {
          ...b,
          paidAmountIdr: newPaid,
          paymentStatus: nextPayStatus as BookingRecord['paymentStatus'],
        };
      });

      return {
        ...prev,
        payments: updatedPayments,
        bookings: updatedBookings,
        notifications: [
          {
            id: uid('notif'),
            userId: targetBooking?.userId || 'u-guest-1',
            title: `Pembayaran ${payment.bookingCode} Diverifikasi`,
            message: `Admin telah memverifikasi transfer ${payment.paymentType} sebesar Rp ${payment.amountIdr.toLocaleString('id-ID')}.`,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          currentUser?.role || 'admin',
          `Memverifikasi pembayaran ${payment.paymentType} untuk ${payment.bookingCode}`
        ),
      };
    });
  };

  const handleDeletePayment = (paymentId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('delete_payment', { paymentId });
      return;
    }

    setDb((prev) => ({
      ...prev,
      payments: prev.payments.filter((p) => p.id !== paymentId),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        currentUser?.role || 'admin',
        `Menghapus catatan pembayaran ${paymentId}`
      ),
    }));
  };

  const handleUpdateBooking = (
    bookingId: string,
    patch: { bookingStatus?: BookingStatus; paymentStatus?: PaymentStatus }
  ) => {
    if (isMysqlMode) {
      void runMysqlAction('update_booking', { bookingId, ...patch });
      return;
    }

    setDb((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;

      const wasCancelled = target.bookingStatus === 'Cancelled';
      const willCancel =
        patch.bookingStatus !== undefined
          ? patch.bookingStatus === 'Cancelled'
          : wasCancelled;

      let updatedPackages = prev.packages;
      if (wasCancelled !== willCancel) {
        const delta = willCancel ? -target.paxCount : target.paxCount;
        updatedPackages = prev.packages.map((p) =>
          p.id !== target.packageId
            ? p
            : {
                ...p,
                schedules: p.schedules.map((s) => {
                  if (s.id !== target.scheduleId) return s;
                  const nextBooked = Math.min(
                    s.maxCapacity,
                    Math.max(0, s.bookedPax + delta)
                  );
                  return {
                    ...s,
                    bookedPax: nextBooked,
                    status: (nextBooked >= s.maxCapacity ? 'Full' : 'Open') as
                      | 'Open'
                      | 'Full'
                      | 'Completed',
                  };
                }),
              }
        );
      }

      const updatedBookings = prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        let nextPaid = b.paidAmountIdr;
        if (patch.paymentStatus === 'Paid') {
          nextPaid = b.totalAmountIdr;
        } else if (patch.paymentStatus === 'Unpaid' || patch.paymentStatus === 'Refund') {
          nextPaid = 0;
        } else if (patch.paymentStatus === 'DP' && nextPaid === 0) {
          nextPaid = b.dpAmountIdr;
        }
        return { ...b, ...patch, paidAmountIdr: nextPaid };
      });

      return {
        ...prev,
        packages: updatedPackages,
        bookings: updatedBookings,
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          currentUser?.role || 'admin',
          `Memperbarui booking ${target.bookingCode}`
        ),
      };
    });
  };

  const handleDeleteBooking = (bookingId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('delete_booking', { bookingId });
      return;
    }

    setDb((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      const updatedPackages = target
        ? prev.packages.map((p) =>
            p.id !== target.packageId
              ? p
              : {
                  ...p,
                  schedules: p.schedules.map((s) =>
                    s.id !== target.scheduleId
                      ? s
                      : {
                          ...s,
                          bookedPax: Math.max(0, s.bookedPax - target.paxCount),
                          status: 'Open' as const,
                        }
                  ),
                }
          )
        : prev.packages;

      return {
        ...prev,
        packages: updatedPackages,
        bookings: prev.bookings.filter((b) => b.id !== bookingId),
        payments: prev.payments.filter((p) => p.bookingId !== bookingId),
        commissions: prev.commissions.filter((c) => c.bookingId !== bookingId),
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          'admin',
          `Menghapus booking ${target?.bookingCode || bookingId}`
        ),
      };
    });
  };

  const handleUpsertPackage = (pkg: TravelPackage) => {
    if (isMysqlMode) {
      void runMysqlAction('upsert_package', { pkg });
      return;
    }

    setDb((prev) => {
      const exists = prev.packages.some((p) => p.id === pkg.id);
      return {
        ...prev,
        packages: exists
          ? prev.packages.map((p) => (p.id === pkg.id ? pkg : p))
          : [pkg, ...prev.packages],
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          'admin',
          `${exists ? 'Memperbarui' : 'Menambah'} paket trip "${pkg.name}"`
        ),
      };
    });
  };

  const handleDeletePackage = (packageId: string) => {
    if (modalPackage?.id === packageId) {
      setModalPackage(null);
    }
    if (isMysqlMode) {
      void runMysqlAction('delete_package', { packageId });
      return;
    }

    setDb((prev) => {
      const target = prev.packages.find((p) => p.id === packageId);
      return {
        ...prev,
        packages: prev.packages.filter((p) => p.id !== packageId),
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          currentUser?.role || 'admin',
          `Menghapus paket trip "${target?.name || packageId}"`
        ),
      };
    });
  };

  const handleAddSchedule = (
    packageId: string,
    departureDate: string,
    maxCapacity: number
  ) => {
    if (!packageId || !departureDate) return;
    if (isMysqlMode) {
      void runMysqlAction('add_schedule', { packageId, departureDate, maxCapacity });
      return;
    }

    setDb((prev) => ({
      ...prev,
      packages: prev.packages.map((p) =>
        p.id !== packageId
          ? p
          : {
              ...p,
              schedules: [
                ...p.schedules,
                {
                  id: uid('sch'),
                  departureDate,
                  maxCapacity,
                  bookedPax: 0,
                  operatorId: 'u-op-1',
                  status: 'Open',
                },
              ],
            }
      ),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        currentUser?.role || 'admin',
        `Menambah jadwal ${departureDate} untuk paket ${packageId}`
      ),
    }));
  };

  const handleDeleteSchedule = (packageId: string, scheduleId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('delete_schedule', { packageId, scheduleId });
      return;
    }

    setDb((prev) => ({
      ...prev,
      packages: prev.packages.map((p) =>
        p.id !== packageId
          ? p
          : {
              ...p,
              schedules: p.schedules.filter((s) => s.id !== scheduleId),
            }
      ),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        currentUser?.role || 'admin',
        `Menghapus jadwal ${scheduleId} pada paket ${packageId}`
      ),
    }));
  };

  const handleUpsertDestination = (dest: Destination) => {
    if (isMysqlMode) {
      void runMysqlAction('upsert_destination', { dest });
      return;
    }

    setDb((prev) => {
      const exists = prev.destinations.some((d) => d.id === dest.id);
      return {
        ...prev,
        destinations: exists
          ? prev.destinations.map((d) => (d.id === dest.id ? dest : d))
          : [...prev.destinations, dest],
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          currentUser?.role || 'admin',
          `${exists ? 'Memperbarui' : 'Menambah'} destinasi "${dest.name}"`
        ),
      };
    });
  };

  const handleDeleteDestination = (destId: string) => {
    if (packagesDestFilter === destId) {
      setPackagesDestFilter('all');
    }
    if (isMysqlMode) {
      void runMysqlAction('delete_destination', { destId });
      return;
    }

    setDb((prev) => ({
      ...prev,
      destinations: prev.destinations.filter((d) => d.id !== destId),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        currentUser?.role || 'admin',
        `Menghapus destinasi ${destId}`
      ),
    }));
  };

  const handleUpsertGalleryItem = (item: GalleryItem) => {
    if (isMysqlMode) {
      void runMysqlAction('upsert_gallery', { item });
      return;
    }

    setDb((prev) => {
      const exists = prev.gallery.some((g) => g.id === item.id);
      return {
        ...prev,
        gallery: exists
          ? prev.gallery.map((g) => (g.id === item.id ? item : g))
          : [item, ...prev.gallery],
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          'admin',
          `${exists ? 'Memperbarui' : 'Menambahkan'} item galeri "${item.title}"`
        ),
      };
    });
  };

  const handleDeleteGalleryItem = (itemId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('delete_gallery', { itemId });
      return;
    }

    setDb((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== itemId),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        'admin',
        `Menghapus item galeri ${itemId}`
      ),
    }));
  };

  const handleUpsertTestimonial = (item: TestimonialItem) => {
    if (isMysqlMode) {
      void runMysqlAction('upsert_testimonial', { item });
      return;
    }

    setDb((prev) => {
      const exists = prev.testimonials.some((t) => t.id === item.id);
      return {
        ...prev,
        testimonials: exists
          ? prev.testimonials.map((t) => (t.id === item.id ? item : t))
          : [item, ...prev.testimonials],
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          'admin',
          `Menambahkan testimoni dari "${item.name}"`
        ),
      };
    });
  };

  const handleDeleteTestimonial = (itemId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('delete_testimonial', { itemId });
      return;
    }

    setDb((prev) => ({
      ...prev,
      testimonials: prev.testimonials.filter((t) => t.id !== itemId),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        'admin',
        `Menghapus testimoni ${itemId}`
      ),
    }));
  };

  const handleUpsertUser = (user: UserAccount & { password?: string }) => {
    if (isMysqlMode) {
      void runMysqlAction('upsert_user', { user });
      return;
    }

    const { password: _unusedPassword, ...cleanUser } = user;
    setDb((prev) => {
      const exists = prev.users.some((u) => u.id === cleanUser.id);
      return {
        ...prev,
        users: exists
          ? prev.users.map((u) => (u.id === cleanUser.id ? cleanUser : u))
          : [...prev.users, cleanUser],
        activityLogs: appendLog(
          prev,
          currentUser?.name || 'Admin',
          'admin',
          `${exists ? 'Memperbarui' : 'Menambah'} akun ${cleanUser.name} (${cleanUser.role})`
        ),
      };
    });
  };

  const handleDeleteUser = (userId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('delete_user', { userId });
      return;
    }

    setDb((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        'admin',
        `Menghapus akun pengguna ${userId}`
      ),
    }));
  };

  const handleUpdateCommission = (
    commissionId: string,
    patch: { status?: CommissionStatus; nominalIdr?: number }
  ) => {
    if (isMysqlMode) {
      void runMysqlAction('update_commission', { commissionId, ...patch });
      return;
    }

    setDb((prev) => ({
      ...prev,
      commissions: prev.commissions.map((c) =>
        c.id === commissionId
          ? {
              ...c,
              ...patch,
              paidAt: patch.status === 'paid' ? new Date().toISOString() : c.paidAt,
            }
          : c
      ),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        'admin',
        `Memperbarui komisi mitra ${commissionId}`
      ),
    }));
  };

  const handleDeleteCommission = (commissionId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('delete_commission', { commissionId });
      return;
    }

    setDb((prev) => ({
      ...prev,
      commissions: prev.commissions.filter((c) => c.id !== commissionId),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        'admin',
        `Menghapus catatan komisi ${commissionId}`
      ),
    }));
  };

  const handleAddExpense = (input: {
    title: string;
    category: 'BBM & Kapal' | 'Akomodasi' | 'Konsumsi' | 'Operasional Guide' | 'Lainnya';
    amountIdr: number;
    date: string;
  }) => {
    if (isMysqlMode) {
      void runMysqlAction('add_expense', { ...input });
      return;
    }

    setDb((prev) => ({
      ...prev,
      expenses: [
        {
          id: uid('exp'),
          ...input,
        },
        ...prev.expenses,
      ],
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        currentUser?.role || 'admin',
        `Mencatat pengeluaran "${input.title}"`
      ),
    }));
  };

  const handleDeleteExpense = (expenseId: string) => {
    if (isMysqlMode) {
      void runMysqlAction('delete_expense', { expenseId });
      return;
    }

    setDb((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== expenseId),
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        currentUser?.role || 'admin',
        `Menghapus pengeluaran ${expenseId}`
      ),
    }));
  };

  const handleSubmitTripReport = (input: {
    scheduleId: string;
    packageName: string;
    departureDate: string;
    totalGuests: number;
    tripStatus: 'Terjadwal' | 'Berjalan' | 'Selesai';
    summary: string;
  }) => {
    if (isMysqlMode) {
      void runMysqlAction('submit_trip_report', { ...input });
      return;
    }

    setDb((prev) => ({
      ...prev,
      tripReports: [
        {
          id: uid('rep'),
          ...input,
          operatorName: currentUser?.name || 'Operator',
          createdAt: new Date().toISOString(),
        },
        ...prev.tripReports,
      ],
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Operator',
        currentUser?.role || 'operator',
        `Mengirim laporan perjalanan ${input.packageName} (${input.tripStatus})`
      ),
    }));
  };

  const handleUpdateSettings = (newSettings: SiteSettings) => {
    if (isMysqlMode) {
      void runMysqlAction('update_settings', { settings: newSettings });
      return;
    }

    setDb((prev) => ({
      ...prev,
      settings: newSettings,
      activityLogs: appendLog(
        prev,
        currentUser?.name || 'Admin',
        currentUser?.role || 'admin',
        'Memperbarui seluruh konfigurasi dan konten website'
      ),
    }));
  };

  const handleResetDatabase = () => {
    if (isMysqlMode) {
      void runMysqlAction('reset_database', {});
      return;
    }

    const fresh = resetDatabase();
    setDb(fresh);
    const freshAdmin = fresh.users.find((u) => u.role === 'admin') || null;
    if (currentUser?.role === 'admin' && freshAdmin) {
      setCurrentUser(freshAdmin);
    }
  };

  const handleRegisterUser = (input: {
    name: string;
    email: string;
    phone: string;
    role: 'guest' | 'partner';
    organization?: string;
  }): UserAccount => {
    const newUser: UserAccount = {
      id: uid(`u-${input.role}`),
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      organization: input.organization,
    };
    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));
    return newUser;
  };

  const handleRemoteLogin = async (identifier: string, password: string): Promise<UserAccount> => {
    const res = await apiLogin(identifier, password);
    await refreshMysqlDb();
    return res.user;
  };

  const handleRemoteRegister = async (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'guest' | 'partner';
    organization?: string;
  }): Promise<UserAccount> => {
    const res = await apiRegister(input);
    await refreshMysqlDb();
    return res.user;
  };

  const handleSetupMysql = async (input: {
    dbHost: string;
    dbPort: string;
    dbName: string;
    dbUser: string;
    dbPass: string;
    adminName: string;
    adminEmail: string;
    adminPassword: string;
  }): Promise<UserAccount> => {
    const res = await setupMysqlInstall(input);
    const nextStatus = await fetchServerStatus();
    setServerStatus(nextStatus);
    await refreshMysqlDb();
    return res.user;
  };

  const handleClaimAdmin = async (input: {
    adminName: string;
    adminEmail: string;
    adminPassword: string;
  }): Promise<UserAccount> => {
    const res = await claimMysqlAdmin(input);
    const nextStatus = await fetchServerStatus();
    setServerStatus(nextStatus);
    await refreshMysqlDb();
    return res.user;
  };

  const handleLogout = async () => {
    if (isMysqlMode) {
      await apiLogout();
      setCurrentUser(null);
      setActivePage('home');
      try {
        await refreshMysqlDb();
      } catch {
        // Ignore refresh error on logout
      }
      return;
    }
    setCurrentUser(null);
    setActivePage('home');
  };

  const handleSwitchRole = (role: UserRole) => {
    if (isMysqlMode) return;
    const matched = db.users.find((u) => u.role === role);
    if (matched) setCurrentUser(matched);
  };

  const adminActions: AdminActions = {
    onOpenETicket: (b) => setETicketBooking(b),
    onVerifyPayment: handleVerifyPayment,
    onDeletePayment: handleDeletePayment,
    onUpdateBooking: handleUpdateBooking,
    onDeleteBooking: handleDeleteBooking,
    onUpsertPackage: handleUpsertPackage,
    onDeletePackage: handleDeletePackage,
    onAddSchedule: handleAddSchedule,
    onDeleteSchedule: handleDeleteSchedule,
    onUpsertDestination: handleUpsertDestination,
    onDeleteDestination: handleDeleteDestination,
    onUpsertGalleryItem: handleUpsertGalleryItem,
    onDeleteGalleryItem: handleDeleteGalleryItem,
    onUpsertTestimonial: handleUpsertTestimonial,
    onDeleteTestimonial: handleDeleteTestimonial,
    onUpsertUser: handleUpsertUser,
    onDeleteUser: handleDeleteUser,
    onUpdateCommission: handleUpdateCommission,
    onDeleteCommission: handleDeleteCommission,
    onAddExpense: handleAddExpense,
    onDeleteExpense: handleDeleteExpense,
    onUpdateSettings: handleUpdateSettings,
    onResetDatabase: handleResetDatabase,
  };

  return (
    <LanguageProvider language={language} setLanguage={setLanguage}>
    <div className="min-h-screen flex flex-col bg-dark-surface text-dark-on-surface overflow-x-clip">
      <Header
        activePage={activePage}
        onNavigate={setActivePage}
        language={language}
        onChangeLanguage={setLanguage}
        currentUser={currentUser}
        onOpenAuth={() => setAuthOpen(true)}
        onQuickBook={() => {
          setActivePage('packages');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {syncError && (
        <div
          role="alert"
          className="bg-dark-surface-container border-b border-dark-error/60 px-gutter-md lg:px-gutter-xl py-2.5 flex items-center justify-between gap-4 text-body-sm text-dark-error"
        >
          <span>{syncError}</span>
          <button
            type="button"
            onClick={() => setSyncError(null)}
            className="font-label text-label-sm underline cursor-pointer shrink-0"
          >
            {TRANSLATIONS[language].tripModal.closeBtn}
          </button>
        </div>
      )}

      <main id="top" className="flex-1 flex flex-col print:hidden">
        {activePage === 'home' && (
          <HomeView
            language={language}
            settings={db.settings}
            destinations={db.destinations}
            packages={db.packages}
            testimonials={db.testimonials}
            gallery={db.gallery}
            selectedInquiryCourse={selectedInquiryCourse}
            onClearInquiryCourse={() => setSelectedInquiryCourse(null)}
            onSubmitInquiry={handleSubmitInquiry}
            onNavigate={setActivePage}
            onSelectDestinationForPackages={(destSlug) => {
              setPackagesDestFilter(destSlug);
              setActivePage('packages');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPackageModal={(pkg) => {
              setSelectedInquiryCourse(pkg.name);
              setModalPackage(pkg);
            }}
            onOpenLightbox={(item) => setLightboxItem(item)}
          />
        )}

        {activePage === 'destinations' && (
          <DestinationsView
            destinations={db.destinations}
            packages={db.packages}
            onViewDestinationPackages={(destSlug) => {
              setPackagesDestFilter(destSlug);
              setActivePage('packages');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPackageModal={(pkg) => setModalPackage(pkg)}
            onOpenLightbox={(item) => setLightboxItem(item)}
          />
        )}

        {activePage === 'packages' && (
          <PackagesView
            destinations={db.destinations}
            packages={db.packages}
            initialDestinationFilter={packagesDestFilter}
            onDestinationFilterChange={setPackagesDestFilter}
            onOpenPackageModal={(pkg) => setModalPackage(pkg)}
          />
        )}

        {activePage === 'gallery' && (
          <GalleryView
            gallery={db.gallery}
            destinations={db.destinations}
            settings={db.settings}
            lightboxItem={lightboxItem}
            onOpenLightbox={(item) => setLightboxItem(item)}
            onCloseLightbox={() => setLightboxItem(null)}
          />
        )}

        {activePage === 'contact' && (
          <ContactView settings={db.settings} onSubmitInquiry={handleSubmitInquiry} />
        )}

        {activePage === 'portal' && currentUser && (
          <PortalView
            db={db}
            currentUser={currentUser}
            isMysqlMode={isMysqlMode}
            onSwitchRole={handleSwitchRole}
            onLogout={() => void handleLogout()}
            onOpenETicket={(b) => setETicketBooking(b)}
            onSubmitPaymentProof={handleSubmitPaymentProof}
            onSubmitTripReport={handleSubmitTripReport}
            onPartnerCreateBooking={(input) =>
              handleCreateBooking({ ...input, isPartnerBooking: true })
            }
            adminActions={adminActions}
          />
        )}
      </main>

      {/* Lightbox when opened from Home or Destinations */}
      {lightboxItem && activePage !== 'gallery' && (
        <LightboxModal
          items={db.gallery}
          current={lightboxItem}
          onSelect={(item) => setLightboxItem(item)}
          onClose={() => setLightboxItem(null)}
        />
      )}

      <Footer
        settings={db.settings}
        onNavigate={setActivePage}
        onOpenPrivacy={() => setPrivacyOpen(true)}
      />

      <TripModal
        pkg={modalPackage}
        destinations={db.destinations}
        settings={db.settings}
        currentUser={currentUser}
        onClose={() => setModalPackage(null)}
        onCreateBooking={handleCreateBooking}
        onGoToPortal={() => {
          if (isMysqlMode && !currentUser) {
            setAuthOpen(true);
            return;
          }
          if (!currentUser) {
            const defaultGuest = db.users.find((u) => u.role === 'guest') || null;
            setCurrentUser(defaultGuest);
          }
          setActivePage('portal');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <ETicketModal
        booking={eTicketBooking}
        packages={db.packages}
        destinations={db.destinations}
        users={db.users}
        settings={db.settings}
        onClose={() => setETicketBooking(null)}
      />

      <AuthModal
        open={authOpen}
        users={db.users}
        serverStatus={serverStatus}
        onClose={() => setAuthOpen(false)}
        onLogin={(user) => {
          setCurrentUser(user);
          setActivePage('portal');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onRegister={handleRegisterUser}
        onRemoteLogin={handleRemoteLogin}
        onRemoteRegister={handleRemoteRegister}
        onSetupMysql={handleSetupMysql}
        onClaimAdmin={handleClaimAdmin}
      />

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
    </LanguageProvider>
  );
}

