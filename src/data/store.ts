export type DestinationSlug = string;
export type PackageCategory = 'open' | 'private' | 'oneday' | 'multiday';
export type UserRole = 'admin' | 'operator' | 'guest' | 'partner';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
export type PaymentStatus = 'Unpaid' | 'DP' | 'Paid' | 'Refund';
export type CommissionStatus = 'pending' | 'approved' | 'paid';

export interface Destination {
  id: DestinationSlug;
  name: string;
  subtitle: string;
  description: string;
  heroImage: string;
  gallery: string[];
  attractions: string[];
  activities: string[];
}

export interface ItineraryDay {
  day: string;
  description: string;
}

export interface PackageSchedule {
  id: string;
  departureDate: string;
  maxCapacity: number;
  bookedPax: number;
  operatorId: string;
  status: 'Open' | 'Full' | 'Completed';
}

export interface TravelPackage {
  id: string;
  destinationId: DestinationSlug;
  categories: PackageCategory[];
  primaryCategory: 'open' | 'private';
  name: string;
  description: string;
  duration: string;
  priceIdr: number;
  priceUnit: 'pax' | 'paket';
  maxParticipants: number;
  partnerCommissionIdr: number;
  imageUrl: string;
  imageAlt: string;
  facilities: string[];
  included: string[];
  excluded: string[];
  itinerary: ItineraryDay[];
  schedules: PackageSchedule[];
}

export interface GalleryItem {
  id: string;
  destinationId: DestinationSlug;
  category: 'destinasi' | 'snorkeling' | 'diving' | 'perjalanan' | 'homestay' | 'tamu' | 'video';
  title: string;
  caption: string;
  imageUrl: string;
  videoUrl?: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  origin: string;
  packageName: string;
  quote: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  organization?: string;
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  packageId: string;
  scheduleId: string;
  destinationId: DestinationSlug;
  userId: string;
  partnerId?: string;
  operatorId: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  guestDocumentName?: string;
  departureDate: string;
  paxCount: number;
  totalAmountIdr: number;
  dpAmountIdr: number;
  paidAmountIdr: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  notes?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  bookingCode: string;
  paymentType: 'DP' | 'Pelunasan';
  amountIdr: number;
  bankName: string;
  senderName: string;
  proofFileName: string;
  proofPreviewUrl?: string;
  verified: boolean;
  verifiedBy?: string;
  createdAt: string;
}

export interface CommissionRecord {
  id: string;
  partnerId: string;
  partnerName: string;
  bookingId: string;
  bookingCode: string;
  packageName: string;
  nominalIdr: number;
  status: CommissionStatus;
  createdAt: string;
  paidAt?: string;
}

export interface ExpenseRecord {
  id: string;
  title: string;
  category: 'BBM & Kapal' | 'Akomodasi' | 'Konsumsi' | 'Operasional Guide' | 'Lainnya';
  amountIdr: number;
  date: string;
}

export interface TripReportRecord {
  id: string;
  scheduleId: string;
  packageName: string;
  operatorName: string;
  departureDate: string;
  totalGuests: number;
  tripStatus: 'Terjadwal' | 'Berjalan' | 'Selesai';
  summary: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  role: UserRole;
  action: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface InquiryRecord {
  id: string;
  refCode: string;
  name: string;
  phone: string;
  email?: string;
  packageName: string;
  message?: string;
  source: 'inquiry' | 'contact';
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  phoneDisplay: string;
  email: string;
  officeAddress: string;
  operationalHours: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  youtubeUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  ticketReleaseRule: 'DP' | 'Paid';
  defaultDpPercent: number;
  defaultPartnerCommissionIdr: number;
  heroHeadline: string;
  heroDescription: string;
  heroImageUrl: string;
  dampierTitle: string;
  dampierQuote: string;
  dampierServiceConcept: string;
  inquiryTitle: string;
  inquirySubtitle: string;
  inquiryImageUrl: string;
}

export interface AppDatabase {
  settings: SiteSettings;
  destinations: Destination[];
  packages: TravelPackage[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  users: UserAccount[];
  bookings: BookingRecord[];
  payments: PaymentRecord[];
  commissions: CommissionRecord[];
  expenses: ExpenseRecord[];
  tripReports: TripReportRecord[];
  notifications: NotificationItem[];
  activityLogs: ActivityLog[];
  inquiries?: InquiryRecord[];
}

export const HERO_IMAGE = {
  url: 'https://lh3.googleusercontent.com/aida/ALJJyrDADB5ILKt8nu1lM4pMBkAzN2j0OjdKuPeBWZiw9V7yWHPKgmWoBSf6mwSGpEVqmwFWaeLcBrlT8Cs2ixVcJohenhFhDZ4Q_MkM7kYb-yZb7FSg-m6TbJHSTkV0as63ZFZ4xHOI6cjfSQlRwmq7IVBOufFI58hWF8luLEB-gSK2Jo7IViTKPoELEcyvACarVkOQ59KXxcznZpk2eP-NaGwE9MRzW_BYkXr7wo5QvGX26sg-HQ',
  alt: 'Panorama gugusan pulau karst Piaynemo Raja Ampat dan laguna biru toska',
};

export const INQUIRY_BACKDROP_IMAGE = {
  url: 'https://lh3.googleusercontent.com/aida/ALJJyrCgVMFv-OmbQ1WZblhG5KW2wRxvZaj-kQKlxkSoYRi6glhCDu-tsdxdwRTiu6XMZ0sekLioAZpqfCQQYo5XNUqg2tg9OCm8FCyCbrt3qeP393FkDu4DuZhgzk9hQBLzXXVOOq4BlAoAT5bNtSf-qHzUKgKcjWZcWyLmHcp36qOS6u--BSML87eFkU3Jzpcn91wFX1coaT7gDBwmVASeGnQTpdZOxOIdVeuh92lywhkFBoQVv6I',
  alt: 'Pemandangan laut tenang di kepulauan Raja Ampat saat senja',
};

const IMG = {
  piaynemo:
    'https://lh3.googleusercontent.com/aida/ALJJyrCBcKqR5hU330y0Q26pDTETJHLUEMqknzge0I3cMZYyDutSFkCglgk4QfGUSyS05GRac56GoBw_5XnlVZnb8FZKyu51f0vxGIVzRvZkVx1TLGaWmRKw9K-SGBBjVLzVy16S1FDSMbc0P1WDjF2iZXmcLL84AKpzM04yg8ZQvDzuCZfWF0WcCsth6Uob-k7CsvaLSXuokTXJNa6i1DUKHy9ETWAeAsIYIkijpsvegLuRdubqloWsu_k4HO_X1Q',
  wayag:
    'https://lh3.googleusercontent.com/aida/ALJJyrAcacq598jNPg5XEvazpQTDQn1kKVvNFJeBmm43HeDiGgeVo1FB-9QFMsqJNQubQMOu01_YreM6NmIUtp1GEWM8bK1arH2tdVjGtMTAtKf9QSuA5Jl_z86n_s_FeTnRv0tjf5aMLsCuLdGD-jsQeievEqNM1XuwaeZysBf9wumiRlhusD48vJcEcLMjCi8vasV5UNUc6-3op7wp5hTP0zO7ozOIMXD_9FNmojcKSvrjX4qquhDbmAGk3xw',
  misool:
    'https://lh3.googleusercontent.com/aida/ALJJyrCCwJrmGRTHgWPNgRAwg80Ra4kN664dwG_If6ssP-gkYWVfPXfDfsN5ztdjEyzfPos9mhNdlza6ZbMvU-WYIQmDJ6FaipgXu-KA_kGTuqXdYMJAnPaHx_UmEkl3WSFobeuhhGFllJhLDtxMAVgRN6R8bERCjDBR-XHtqa8hMu1k-Fu3blRE6P9GakZCuO25173vYQ0cj07TbeGfRzSaxlgBF2oMONZh9zxYde4_1LpAoNEAgvP_3x2fKbh1',
  pasirTimbul:
    'https://lh3.googleusercontent.com/aida/ALJJyrDu-tr6PNCPFF3lyVEzeNBP-ic-WAfcTcyZSze7tfsMQJP2tEdhGcuC05tku6l-38in7v-u8vJ3uXUvXQOOM-g-T8LT3x6P14KYpZ5J6ePWa43nMw7krNMtJ5MSH5wtrjhtxyie9xAVtpgvTc5YYMzM7qqivlc4wcaBHxofux96TW1HWQraPYcH3-IyrbKs0v3N2vK6wRQaxNS-2N7sNwjpsH4fS8kmJ4dDE04yml99tu6XNgMoPuxPGvNsPw',
  arborek:
    'https://lh3.googleusercontent.com/aida/ALJJyrBv05vVvw-jPHraohbcu8DGzW50pnOS522LhzsWbpszjI6rpxWx1tSWTVDwRDxoN2VNxnNcHDiSFLkco2PiGFJrnbvKZtBnFW7JBSWioHmEPWzt34T96_QofZDuSC6xAsd-PmwNzAG4firP6Q58Wuj5AcV-6OcPrJljO7sF2eELFBndOj32zE_qG1rnvAHoLh5cIcFqsO3maOcUIZho8YukKUToKCzIqqTDrTY9cp8PffGxYae3',
  kalibiru:
    'https://lh3.googleusercontent.com/aida/ALJJyrCafzWPJviYJ8wer-8s1FaqIsadiQ_icZmLAGE1Q8OR8xYRaMyPykBO40XtIgE8RHNFOMr8jcVXM6a6R1JCSsp2eeePlJAhGzwSuHwmyOXH8VJdyNArc4bpSUuwwgkZYf8DEByg2AjJJeBoFdPOkJrTWP8gaKMgtJy_B1c63l6PJ7pVntM03gyBrGk1CKZifzQCpRgXXX-71FtdmNruopeeIPUTQ_uIYu-O5tr7VMX532Y9ohYVePiA',
  speedboat:
    'https://lh3.googleusercontent.com/aida/ALJJyrBtWyf7xhe7AZ119oxymG0aVuyxDHCudiXjTfYISE5iGeDqDBJvZHopsMAhk0azNYq0yCWma-ssLLp8_B9Q-EItPKTE7QHqbgbo-dhbFEiUgKtAhe0x9IfBwu6nVpTOgS4qlu7_nRXf4Cr4jiZ-vJFCf5JUYDRHN5Y-4YIqte0E3ZsMb6tnixQKT48ZT_XFf0ZHw6KkP4rGpknVF8Z23hcTW9YG31dVVFfsWwz5zDl-o_-SqjLB3VZ2l2DVJ_5k3GU',
  phinisi:
    'https://lh3.googleusercontent.com/aida/ALJJyrDV6ar3n2yVF73PrG0vFOrKjZ6TzA5eTC1q82PHLiAi97dRBYeTPutf-4GKpYyo7qqIO9hbD0x6z-NilCKnEFfe5gArmPpSBdwrrLUfklLZo02xYc0kYEteY7b_LQZfCrj_RqnN_C8vDw1GSBN4lNWTigGOQNpbx7a2qMlolTYLFohRurrwiGE3BubUsog7XMtAQIbEgG5sO9-H63UDuOioAGqKwfDP3a4EIDmPcurYr9m6kIhDEtsBO_U-X5w0Pw',
  honeymoon:
    'https://lh3.googleusercontent.com/aida/ALJJyrC2sMp3rs7Y_80_1VmkdVu49_Z5qnlU2LOBXq8NlD6Mc8A8HkUoxy2U1Jt61A2DZ4x2ebcBeFFTbK7makFRislHjRtGODgNFnRTUzbTW09ovW8ozcFpLU3rJeDJ4D4v8cklNWMtnqFsaZ_8LJzVTvXB_AsWxlmQzTDV0tO_5BHEIUTGUCgtdEMkRCtgypBggd4xpO8wC0xXMUOusaLTCq11rZLJ9A9HXOaHomSpmLjaN2jygZnGm4-a0-M72yG-PERq',
  misoolSelatan:
    'https://lh3.googleusercontent.com/aida/ALJJyrANEYmVLzexysct4NAU9h7HV7dxjftn5mj3HudmP8uQrVrkcvD4DLRnrM5v0qpWeqY7UPh6-UuRrdyGuK0SGOHZAIdDbieDkZSuVEIMSKTCiMkrJcZtMn8r1LBMvNY_WjpUxUdCnfUrzfCFpauo_ZJ9L1mSO1hj2JBf1JFXzk-eUMW39gDUJ-nNEkPGw0PWe5ncNHsm679LHzFWgxIhTP9UdMwEiF86SBnTsVyZlGfGtkaH2Plaam2jHYd4HIY',
  diving:
    'https://lh3.googleusercontent.com/aida/ALJJyrB2Joeh68AeXWEPQ0p0XMKSjbI5Hz1kIrKmvsSJWIqnRqEUoNqXUjp-90EuomCNjXFICFrmkcILF44rzzNq03NuIC8dDcfvi9ry6X3a53cVf6dHrdjOu6S0Hp4f5bD2BSIfpst45DdMc9ONDulHfVDwuzRuxXIg8pypy9b3yg94SO_5Z7pWjXrshefLHOS48VFvLXPrJK_kvweDdb15j1sldwF0q0HGQTqgArzViGId5Y_-Dzk33_pkStRc4nCO',
  corporate:
    'https://lh3.googleusercontent.com/aida/ALJJyrCJexPOdNNSGCK6NUZgrk2PrPrIQqOVSDY0VtJ5ZpJ6dRB23ErnR99iR9T2wqjUth15oEbs_zdUcqHBBRft78GuiJlHXDEwUYBqhT8CT2K1Xv6WMiyQy3cqcEKhWEm7l5DKUHIYvUaEkS19bBzMdbz3t5Wc_z0Q4QpDI5qGJUh_NoFMn4PG9x6w8F6ke20s5pRPnzJNNqC7n_Zhbpgv4xSaV4ktDvxvnFzpBX5wYI6N0_8gGreMEHBDZ-fTbYf0v7w',
};

const DB_STORAGE_KEY = 'travelerspapua_platform_db_v2';

export function createInitialDatabase(): AppDatabase {
  return {
    settings: {
      brandName: 'Travelerspapua',
      tagline: 'Raja Ampat Specialist',
      whatsappNumber: '6281248009090',
      phoneDisplay: '+62 812 4800 9090',
      email: 'halo@travelerspapua.com',
      officeAddress: 'Jl. Yos Sudarso, Waisai, Kab. Raja Ampat, Papua Barat Daya 98482',
      operationalHours: 'Setiap Hari, 08:00 - 21:00 WIT',
      bankName: 'Bank Mandiri (KCP Sorong)',
      bankAccountNumber: '160-00-0482910-5',
      bankAccountHolder: 'PT Travelerspapua Wisata Bahari',
      youtubeUrl: 'https://www.youtube.com/@travelerspapua',
      instagramUrl: 'https://instagram.com/travelerspapua',
      facebookUrl: 'https://facebook.com/travelerspapua',
      ticketReleaseRule: 'DP',
      defaultDpPercent: 30,
      defaultPartnerCommissionIdr: 350000,
      heroHeadline: 'Datang ke Raja Ampat untuk tenang, bukan untuk repot.',
      heroDescription:
        'Travelerspapua membantu mengatur perjalanan wisata Anda, mulai dari tiket kapal, homestay, transportasi laut menuju pulau-pulau, hingga perjalanan wisata bersama mitra lokal.',
      heroImageUrl: HERO_IMAGE.url,
      dampierTitle: 'INTI LAYANAN DAMPIER',
      dampierQuote:
        'Apa yang kamu lihat di DAMPIER, itu yang kamu dapat di pulau. Semua transparan, tidak ada biaya tambahan. Itulah komitmen kami!',
      dampierServiceConcept:
        'Travelerspapua membantu mengatur perjalanan wisata Anda, mulai dari tiket kapal, homestay, transportasi laut menuju pulau-pulau, hingga perjalanan wisata bersama mitra lokal.',
      inquiryTitle: 'Rencanakan Trip Anda',
      inquirySubtitle:
        'Tinggalkan kontak Anda — tim Travelerspapua.com akan menghubungi dalam 30 menit dengan itinerary dan estimasi transparan.',
      inquiryImageUrl: INQUIRY_BACKDROP_IMAGE.url,
    },
    destinations: [
      {
        id: 'waigeo',
        name: 'Waigeo & Selat Dampier',
        subtitle: 'Jantung Karst Piaynemo, Wayag, Teluk Kabui & Kampung Wisata',
        description:
          'Wilayah Waigeo dan gugusan kepulauan Selat Dampier merupakan ikon utama Raja Ampat dengan perpaduan bukit karst Piaynemo, laguna biru Telaga Bintang, sungai kristal Kalibiru, hingga spot pari manta di Arborek.',
        heroImage: IMG.piaynemo,
        gallery: [IMG.piaynemo, IMG.wayag, IMG.arborek, IMG.kalibiru],
        attractions: [
          'Puncak Piaynemo & Telaga Bintang',
          'Gugusan Karst Wayag & Pos Konservasi Hiu',
          'Teluk Kabui & Batu Pensil',
          'Sungai Kalibiru Warsambin',
          'Kampung Wisata Arborek & Manta Sandy',
          'Pasir Timbul Mansuar & Friwen Wall',
        ],
        activities: [
          'Trekking panorama puncak karst',
          'Snorkeling bersama pari manta & penyu',
          'Berenang di sungai biru jernih Kalibiru',
          'Wisata budaya & kuliner lokal Kampung Arborek',
        ],
      },
      {
        id: 'misool',
        name: 'Misool Selatan',
        subtitle: 'Laguna Tersembunyi, Danau Ubur-ubur & Terumbu Karang Perawan',
        description:
          'Terkenal dengan ratusan pulau karst dramatis di selatan Raja Ampat, Misool menyimpan laguna tenang Yapap, Puncak Harfat Jaya, lukisan dinding prasejarah di Gua Keramat, serta danau ubur-ubur tanpa sengat.',
        heroImage: IMG.misool,
        gallery: [IMG.misool, IMG.misoolSelatan, IMG.diving, IMG.honeymoon],
        attractions: [
          'Puncak Harfat Jaya & Love Lagoon Dafalen',
          'Danau Ubur-ubur Lenmakana',
          'Laguna Yapap & Goa Putri Termenung',
          'Gua Keramat & Situs Prasejarah',
          'Boo Windows & Terumbu Karang Karang Merah',
        ],
        activities: [
          'Island hopping laguna tersembunyi',
          'Snorkeling danau ubur-ubur tak menyengat',
          'Diving di dinding karang lunak terbaik dunia',
          'Fotografi lanskap karst dari puncak bukit',
        ],
      },
      {
        id: 'batanta',
        name: 'Batanta',
        subtitle: 'Hutan Tropis Hujan, Air Terjun Bertingkat & Pantai Alami',
        description:
          'Pulau Batanta menghadirkan sisi petualangan darat dan pesisir Raja Ampat: hutan hujan tropis habitat Burung Cenderawasih Botak, air terjun bertingkat di tengah rimba, serta pantai berpasir tenang di Teluk Arefi.',
        heroImage: IMG.kalibiru,
        gallery: [IMG.kalibiru, IMG.speedboat, IMG.pasirTimbul, IMG.arborek],
        attractions: [
          'Air Terjun Batanta (Duar Tingkat)',
          'Hutan Tropis Habitat Cenderawasih Botak',
          'Teluk Arefi & Kawasan Konservasi Mangrove',
          'Pantai Pasir Putih Yensawai',
        ],
        activities: [
          'Jungle trekking menuju Air Terjun Batanta',
          'Birdwatching Cenderawasih pagi hari',
          'Kayaking menyusuri hutan mangrove pesisir',
          'Snorkeling terumbu karang dangkal yang tenang',
        ],
      },
      {
        id: 'ayau',
        name: 'Kepulauan Ayau',
        subtitle: 'Atol Laut Lepas, Pantai Pasir Putih Panjang & Laut Kristal',
        description:
          'Terletak di utara Waigeo, Kepulauan Ayau adalah gugusan pulau atol dengan pantai pasir putih bersih tanpa ujung, perairan sejernih kaca, dan kehidupan masyarakat pesisir Papua yang hangat.',
        heroImage: IMG.pasirTimbul,
        gallery: [IMG.pasirTimbul, IMG.phinisi, IMG.honeymoon, IMG.diving],
        attractions: [
          'Atol Besar Kepulauan Ayau',
          'Pulau Reni & Pulau Rutum',
          'Pantai Pasir Putih Abidon',
          'Taman Laut Karang Terluar Pasifik',
        ],
        activities: [
          'Jelajah pulau pasir putih dan sandbank alami',
          'Freediving & snorkeling air jernih visibilitas 30m+',
          'Berlayar lintas atol dengan kapal cepat / Phinisi',
          'Pengamatan bintang malam jauh dari polusi cahaya',
        ],
      },
    ],
    packages: [
      {
        id: 'open-piaynemo',
        destinationId: 'waigeo',
        categories: ['open', 'multiday'],
        primaryCategory: 'open',
        name: 'Open Trip Piaynemo & Telaga Bintang',
        description:
          'Eksplorasi puncak karst ikonik Piaynemo, Telaga Bintang, Pasir Timbul, dan snorkeling di Yenbuba.',
        duration: '3H2M',
        priceIdr: 5900000,
        priceUnit: 'pax',
        maxParticipants: 14,
        partnerCommissionIdr: 350000,
        imageUrl: IMG.piaynemo,
        imageAlt: 'Puncak Piaynemo Raja Ampat',
        facilities: ['Speedboat & BBM', 'Homestay Tepi Laut AC/Fan', 'Makan 7x + Air Mineral', 'Alat Snorkeling', 'Drone & GoPro', 'Guide Lokal Bersertifikat'],
        included: ['Penjemputan Bandara DEO Sorong', 'Tiket Kapal Cepat Sorong–Waisai PP', 'Homestay & Konsumsi selama trip', 'Alat snorkeling & pelampung', 'Dokumentasi drone & foto bawah air'],
        excluded: ['Tiket pesawat ke Sorong', 'PIN / Tarif Layanan Jasa Lingkungan Raja Ampat', 'Keperluan pribadi & tip sukarela'],
        itinerary: [
          { day: 'Hari 1', description: 'Penjemputan Bandara DEO Sorong, penyeberangan kapal cepat ke Waisai, check-in homestay & sunset pantai.' },
          { day: 'Hari 2', description: 'Trekking Puncak Piaynemo, Telaga Bintang, Pasir Timbul Mansuar & snorkeling di Dermaga Yenbuba.' },
          { day: 'Hari 3', description: 'Snorkeling pagi di Friwen Wall, santai di Pantai Friwen, dan kembali menuju Sorong.' },
        ],
        schedules: [
          { id: 'sch-piay-1', departureDate: '2026-12-18', maxCapacity: 14, bookedPax: 8, operatorId: 'u-op-1', status: 'Open' },
          { id: 'sch-piay-2', departureDate: '2026-12-25', maxCapacity: 14, bookedPax: 10, operatorId: 'u-op-1', status: 'Open' },
          { id: 'sch-piay-3', departureDate: '2027-01-01', maxCapacity: 14, bookedPax: 4, operatorId: 'u-op-2', status: 'Open' },
        ],
      },
      {
        id: 'open-wayag',
        destinationId: 'waigeo',
        categories: ['open', 'multiday'],
        primaryCategory: 'open',
        name: 'Open Trip Wayag & Teluk Kabui',
        description:
          'Petualangan menuju gugusan pulau karst Wayag, Batu Pensil, dan pos konservasi hiu.',
        duration: '4H3M',
        priceIdr: 8500000,
        priceUnit: 'pax',
        maxParticipants: 12,
        partnerCommissionIdr: 450000,
        imageUrl: IMG.wayag,
        imageAlt: 'Gugusan karst Wayag Raja Ampat',
        facilities: ['Speedboat Long-Range', 'Homestay/Resort', 'Makan Fullboard', 'Alat Snorkeling', 'Drone & Guide Senior'],
        included: ['Transportasi Sorong–Waisai PP', 'Speedboat ekspedisi ke Wayag', 'Penginapan 3 malam & makan 10x', 'Dokumentasi drone & GoPro'],
        excluded: ['Tiket pesawat menuju Sorong', 'Kartu PIN Raja Ampat', 'Pengeluaran pribadi'],
        itinerary: [
          { day: 'Hari 1', description: 'Tiba di Sorong, menyeberang ke Waisai, check-in penginapan & briefing rute.' },
          { day: 'Hari 2', description: 'Ekspedisi Kepulauan Wayag, mendaki Puncak 1 & Puncak 2 Wayag, dan berenang bersama baby shark.' },
          { day: 'Hari 3', description: 'Menyusuri Teluk Kabui, Batu Pensil, Goa Kelelawar, lalu dilanjutkan ke Piaynemo & Sawinggrai.' },
          { day: 'Hari 4', description: 'Snorkeling di Friwen Wall dan penyeberangan kembali ke Bandara DEO Sorong.' },
        ],
        schedules: [
          { id: 'sch-way-1', departureDate: '2026-12-24', maxCapacity: 12, bookedPax: 7, operatorId: 'u-op-1', status: 'Open' },
          { id: 'sch-way-2', departureDate: '2027-01-07', maxCapacity: 12, bookedPax: 3, operatorId: 'u-op-2', status: 'Open' },
        ],
      },
      {
        id: 'open-misool',
        destinationId: 'misool',
        categories: ['open', 'multiday'],
        primaryCategory: 'open',
        name: 'Open Trip Eksplorasi Misool',
        description:
          'Menjelajah laguna tersembunyi Misool, Puncak Harfat, Gua Keramat, dan danau ubur-ubur.',
        duration: '4H3M',
        priceIdr: 9200000,
        priceUnit: 'pax',
        maxParticipants: 12,
        partnerCommissionIdr: 500000,
        imageUrl: IMG.misool,
        imageAlt: 'Puncak Harfat Misool Raja Ampat',
        facilities: ['Kapal Cepat Sorong–Misool', 'Penginapan Laguna', 'Makan Fullboard', 'Tiket Spot Wisata', 'Guide Senior'],
        included: ['Transportasi laut PP Sorong–Misool', 'Penginapan tepi laguna 3 malam', 'Makan & air mineral selama trip', 'Pemandu lokal & dokumentasi'],
        excluded: ['Tiket pesawat PP ke Sorong', 'Kartu PIN Konservasi', 'Asuransi perjalanan pribadi'],
        itinerary: [
          { day: 'Hari 1', description: 'Pelayaran dari Sorong menuju Misool Selatan, check-in penginapan tepi laguna.' },
          { day: 'Hari 2', description: 'Trekking Puncak Dafalen (Love Lagoon), Puncak Harfat Jaya, dan Gua Putri Termenung.' },
          { day: 'Hari 3', description: 'Berenang di Danau Ubur-ubur Lenmakana, Gua Keramat & snorkeling laguna Yapap.' },
          { day: 'Hari 4', description: 'Sunrise dermaga Misool, sarapan lokal, dan pelayaran kembali ke Pelabuhan Sorong.' },
        ],
        schedules: [
          { id: 'sch-mis-1', departureDate: '2026-12-26', maxCapacity: 12, bookedPax: 9, operatorId: 'u-op-2', status: 'Open' },
          { id: 'sch-mis-2', departureDate: '2027-01-14', maxCapacity: 12, bookedPax: 2, operatorId: 'u-op-2', status: 'Open' },
        ],
      },
      {
        id: 'open-oneday',
        destinationId: 'waigeo',
        categories: ['open', 'oneday'],
        primaryCategory: 'open',
        name: 'One Day Trip Raja Ampat',
        description:
          'Trip singkat dari Waisai atau Sorong menuju Piaynemo, Sauwandarek, dan Pasir Timbul.',
        duration: '1 Hari',
        priceIdr: 1800000,
        priceUnit: 'pax',
        maxParticipants: 16,
        partnerCommissionIdr: 150000,
        imageUrl: IMG.pasirTimbul,
        imageAlt: 'Pasir Timbul Raja Ampat',
        facilities: ['Speedboat PP', 'Makan Siang Box', 'Alat Snorkeling', 'Dokumentasi GoPro'],
        included: ['Speedboat jelajah harian', 'Makan siang, snack & air mineral', 'Alat snorkeling & pelampung', 'Guide lokal'],
        excluded: ['Penginapan', 'PIN Raja Ampat', 'Transportasi menuju titik kumpul pelabuhan'],
        itinerary: [
          { day: 'Pagi', description: 'Berangkat pukul 07.30 WIT menuju Teluk Kabui & trekking Puncak Piaynemo serta Telaga Bintang.' },
          { day: 'Siang', description: 'Makan siang di Kampung Sauwandarek sekaligus snorkeling bersama penyu & terumbu karang.' },
          { day: 'Sore', description: 'Sesi foto di hamparan Pasir Timbul Mansuar dan kembali ke pelabuhan pukul 17.00 WIT.' },
        ],
        schedules: [
          { id: 'sch-one-1', departureDate: '2026-12-19', maxCapacity: 16, bookedPax: 6, operatorId: 'u-op-1', status: 'Open' },
          { id: 'sch-one-2', departureDate: '2026-12-20', maxCapacity: 16, bookedPax: 11, operatorId: 'u-op-1', status: 'Open' },
        ],
      },
      {
        id: 'open-arborek',
        destinationId: 'waigeo',
        categories: ['open', 'multiday'],
        primaryCategory: 'open',
        name: 'Open Trip Arborek & Manta Point',
        description:
          'Berenang bersama pari manta, wisata budaya Kampung Arborek, dan homestay tepi laut.',
        duration: '3H2M',
        priceIdr: 6200000,
        priceUnit: 'pax',
        maxParticipants: 12,
        partnerCommissionIdr: 350000,
        imageUrl: IMG.arborek,
        imageAlt: 'Dermaga Kampung Wisata Arborek',
        facilities: ['Speedboat & BBM', 'Homestay Tepi Laut', 'Makan 7x', 'Alat Snorkeling & Drone'],
        included: ['Kapal cepat Sorong–Waisai PP', 'Homestay di Kampung Arborek 2 malam', 'Makan lengkap & coffee break', 'Guide & dokumentasi'],
        excluded: ['Tiket pesawat ke Sorong', 'PIN Raja Ampat', 'Suvenir anyaman lokal'],
        itinerary: [
          { day: 'Hari 1', description: 'Tiba di Sorong, menyeberang ke Waisai lalu menuju Kampung Wisata Arborek & check-in.' },
          { day: 'Hari 2', description: 'Snorkeling di Manta Sandy & Manta Point, dilanjutkan ke Puncak Piaynemo.' },
          { day: 'Hari 3', description: 'Wisata anyaman noken warga Arborek, snorkeling Yenbuba, dan kembali ke Sorong.' },
        ],
        schedules: [
          { id: 'sch-arb-1', departureDate: '2026-12-18', maxCapacity: 12, bookedPax: 5, operatorId: 'u-op-1', status: 'Open' },
        ],
      },
      {
        id: 'open-kalibiru-batanta',
        destinationId: 'batanta',
        categories: ['open', 'multiday'],
        primaryCategory: 'open',
        name: 'Eksplorasi Batanta & Kalibiru',
        description:
          'Perpaduan wisata hutan hujan tropis Batanta, air terjun bertingkat, dan sungai biru kristal Kalibiru.',
        duration: '3H2M',
        priceIdr: 5700000,
        priceUnit: 'pax',
        maxParticipants: 12,
        partnerCommissionIdr: 300000,
        imageUrl: IMG.kalibiru,
        imageAlt: 'Hutan tropis dan air jernih Batanta Raja Ampat',
        facilities: ['Speedboat & Mobil Lokal', 'Penginapan & Makan', 'Tiket Masuk Air Terjun & Kalibiru', 'Guide Alam'],
        included: ['Speedboat antar pulau', 'Penginapan & makan 7x', 'Pemandu lokal hutan tropis Batanta', 'Alat snorkeling Teluk Arefi'],
        excluded: ['Tiket pesawat', 'PIN Raja Ampat', 'Perlengkapan trekking pribadi'],
        itinerary: [
          { day: 'Hari 1', description: 'Penjemputan Sorong, penyeberangan menuju Teluk Arefi Batanta & check-in homestay pesisir.' },
          { day: 'Hari 2', description: 'Pengamatan Burung Cenderawasih pagi, trekking Air Terjun Batanta & kayak mangrove.' },
          { day: 'Hari 3', description: 'Menuju Kalibiru Warsambin dan snorkeling di Friwen Wall sebelum kembali ke Sorong.' },
        ],
        schedules: [
          { id: 'sch-bat-1', departureDate: '2026-12-27', maxCapacity: 12, bookedPax: 4, operatorId: 'u-op-2', status: 'Open' },
        ],
      },
      {
        id: 'private-speedboat',
        destinationId: 'waigeo',
        categories: ['private', 'multiday'],
        primaryCategory: 'private',
        name: 'Private Speedboat Eksklusif',
        description:
          'Jadwal dan rute fleksibel dengan speedboat privat untuk keluarga atau grup kecil hingga 8 orang.',
        duration: '4H3M',
        priceIdr: 12500000,
        priceUnit: 'paket',
        maxParticipants: 8,
        partnerCommissionIdr: 900000,
        imageUrl: IMG.speedboat,
        imageAlt: 'Private Speedboat Raja Ampat',
        facilities: ['Private Speedboat Twin Engine', 'Resort/Cottage Pilihan', 'Fullboard Meals', 'Fotografer & Drone'],
        included: ['VIP Airport Pickup Sorong', 'Private Speedboat 4 hari penuh', 'Akomodasi resort 3 malam', 'Dokumentasi drone & fotografer'],
        excluded: ['Tiket pesawat', 'PIN Raja Ampat', 'Pesanan minuman khusus di resort'],
        itinerary: [
          { day: 'Hari 1', description: 'Penjemputan privat di Bandara Sorong, langsung naik private speedboat ke resort pilihan.' },
          { day: 'Hari 2', description: 'Eksplorasi penuh Piaynemo, Telaga Bintang, dan Manta Point dengan ritme fleksibel.' },
          { day: 'Hari 3', description: 'Island hopping Teluk Kabui, Pasir Timbul, Sauwandarek & snorkeling privat.' },
          { day: 'Hari 4', description: 'Morning coffee tepi dermaga & pengantaran ke Bandara DEO Sorong.' },
        ],
        schedules: [
          { id: 'sch-psb-1', departureDate: '2026-12-21', maxCapacity: 8, bookedPax: 0, operatorId: 'u-op-1', status: 'Open' },
          { id: 'sch-psb-2', departureDate: '2026-12-29', maxCapacity: 8, bookedPax: 0, operatorId: 'u-op-1', status: 'Open' },
        ],
      },
      {
        id: 'private-phinisi-ayau',
        destinationId: 'ayau',
        categories: ['private', 'multiday'],
        primaryCategory: 'private',
        name: 'Phinisi Liveaboard & Atol Ayau',
        description:
          'Berlayar mewah menginap di kapal Phinisi melintasi Wayag hingga atol pasir putih Kepulauan Ayau.',
        duration: '5H4M',
        priceIdr: 24000000,
        priceUnit: 'paket',
        maxParticipants: 10,
        partnerCommissionIdr: 1500000,
        imageUrl: IMG.phinisi,
        imageAlt: 'Kapal Phinisi di Kepulauan Ayau Raja Ampat',
        facilities: ['Kapal Phinisi AC Full Charter', 'Chef & Kru Profesional', 'Kayak & Paddleboard', 'Dokumentasi Sinematik'],
        included: ['Charter kapal Phinisi 5 hari 4 malam', 'Kabin AC & makan 3x sehari oleh chef kapal', 'Alat snorkeling, kayak & tender boat', 'Crew & dive/snorkel guide'],
        excluded: ['Tiket pesawat ke Sorong', 'PIN Konservasi', 'Sewa alat scuba tambahan'],
        itinerary: [
          { day: 'Hari 1', description: 'Boarding di Pelabuhan Sorong, welcome drink, dan berlayar menuju kawasan Waigeo Utara.' },
          { day: 'Hari 2', description: 'Menjelajah Kepulauan Wayag & berenang di laguna karst.' },
          { day: 'Hari 3', description: 'Berlayar menuju Atol Kepulauan Ayau, Pulau Reni & Pantai Pasir Putih Abidon.' },
          { day: 'Hari 4', description: 'Snorkeling terumbu karang terluar Ayau & makan malam BBQ di dek kapal.' },
          { day: 'Hari 5', description: 'Sarapan di laut tenang dan sandar kembali di Pelabuhan Sorong.' },
        ],
        schedules: [
          { id: 'sch-phi-1', departureDate: '2026-12-22', maxCapacity: 10, bookedPax: 0, operatorId: 'u-op-2', status: 'Open' },
        ],
      },
      {
        id: 'private-honeymoon',
        destinationId: 'ayau',
        categories: ['private', 'multiday'],
        primaryCategory: 'private',
        name: 'Honeymoon Resort & Pantai Ayau',
        description:
          'Menginap di resort tepi pantai privat dengan makan malam romantis dan akses pasir putih Ayau.',
        duration: '4H3M',
        priceIdr: 15800000,
        priceUnit: 'paket',
        maxParticipants: 2,
        partnerCommissionIdr: 1000000,
        imageUrl: IMG.honeymoon,
        imageAlt: 'Resort tepi pantai pasir putih Raja Ampat',
        facilities: ['Water Villa / Beachfront Resort', 'Romantic Dinner', 'Private Speedboat', 'Fotografer & Drone'],
        included: ['Penjemputan VIP Bandara Sorong', 'Water cottage eksklusif 3 malam', 'Candlelight dinner tepi pantai', 'Private boat island hopping'],
        excluded: ['Tiket pesawat', 'PIN Raja Ampat', 'Layanan spa tambahan'],
        itinerary: [
          { day: 'Hari 1', description: 'Penjemputan privat, check-in water cottage romantis & sunset chill.' },
          { day: 'Hari 2', description: 'Private boat ke pantai pasir putih Ayau & sesi foto pasangan di sandbank.' },
          { day: 'Hari 3', description: 'Snorkeling santai terumbu karang resort & Romantic Candlelight Dinner.' },
          { day: 'Hari 4', description: 'Sarapan tepi laut & pengantaran privat menuju Bandara DEO Sorong.' },
        ],
        schedules: [
          { id: 'sch-hon-1', departureDate: '2026-12-23', maxCapacity: 2, bookedPax: 0, operatorId: 'u-op-1', status: 'Open' },
        ],
      },
      {
        id: 'private-misool',
        destinationId: 'misool',
        categories: ['private', 'multiday'],
        primaryCategory: 'private',
        name: 'Private Misool Selatan',
        description:
          'Akses eksklusif ke spot snorkeling perawan Misool dengan kapal privat dan pemandu senior.',
        duration: '5H4M',
        priceIdr: 18500000,
        priceUnit: 'paket',
        maxParticipants: 8,
        partnerCommissionIdr: 1200000,
        imageUrl: IMG.misoolSelatan,
        imageAlt: 'Danau ubur-ubur dan terumbu karang Misool',
        facilities: ['Kapal Privat & BBM', 'Eco-Resort Misool 4 Malam', 'Fullboard Meals', 'Pemandu Senior & Drone'],
        included: ['Private speedboat dari Sorong', 'Eco-resort Misool 4 malam', 'Makan lengkap & buah segar', 'Pemandu senior & dokumentasi'],
        excluded: ['Tiket pesawat', 'PIN Raja Ampat', 'Belanja pribadi'],
        itinerary: [
          { day: 'Hari 1', description: 'Penjemputan Bandara Sorong & pelayaran privat menuju kawasan ekowisata Misool Selatan.' },
          { day: 'Hari 2', description: 'Eksplorasi gugusan laguna Yapap, Puncak Harfat Jaya & Gua Keramat.' },
          { day: 'Hari 3', description: 'Berenang di Danau Ubur-ubur Lenmakana dan snorkeling Boo Windows.' },
          { day: 'Hari 4', description: 'Puncak Love Lagoon Dafalen, Namlol Lagoon & sunset di resort.' },
          { day: 'Hari 5', description: 'Kembali ke Pelabuhan Sorong & pengantaran bandara.' },
        ],
        schedules: [
          { id: 'sch-pmi-1', departureDate: '2026-12-28', maxCapacity: 8, bookedPax: 0, operatorId: 'u-op-2', status: 'Open' },
        ],
      },
      {
        id: 'private-diving',
        destinationId: 'misool',
        categories: ['private', 'multiday'],
        primaryCategory: 'private',
        name: 'Private Diving Safari',
        description:
          'Paket khusus penyelam menuju Cape Kri, Melissa’s Garden, Boo Windows, dan Blue Magic.',
        duration: '4H3M',
        priceIdr: 14200000,
        priceUnit: 'paket',
        maxParticipants: 6,
        partnerCommissionIdr: 1000000,
        imageUrl: IMG.diving,
        imageAlt: 'Terumbu karang Cape Kri Raja Ampat',
        facilities: ['Private Dive Boat', '7x Guided Dives + Tank', 'Dive Resort & Makan', 'Divemaster Bersertifikat'],
        included: ['Dive boat & kru berpengalaman', '7x guided dives + tangki & pemberat', 'Akomodasi dive resort 3 malam', 'Divemaster lokal berlisensi'],
        excluded: ['Sewa BCD/Regulator lengkap', 'Tiket pesawat & PIN Raja Ampat', 'Asuransi selam DAN'],
        itinerary: [
          { day: 'Hari 1', description: 'Check-in dive resort, briefing keselamatan arus Selat Dampier & check dive sore.' },
          { day: 'Hari 2', description: '3x fun dive di Cape Kri, Sardine Reef & Chicken Reef bersama divemaster.' },
          { day: 'Hari 3', description: '3x fun dive di Blue Magic, Melissa’s Garden & kunjungan Piaynemo.' },
          { day: 'Hari 4', description: 'No-fly interval santai di pantai resort sebelum kembali ke Bandara Sorong.' },
        ],
        schedules: [
          { id: 'sch-div-1', departureDate: '2026-12-30', maxCapacity: 6, bookedPax: 0, operatorId: 'u-op-1', status: 'Open' },
        ],
      },
      {
        id: 'private-corporate',
        destinationId: 'batanta',
        categories: ['private', 'oneday'],
        primaryCategory: 'private',
        name: 'Private One Day Batanta & Gathering',
        description:
          'Paket privat harian untuk keluarga atau rombongan kantor menjelajahi Air Terjun Batanta dan pantai.',
        duration: '1 Hari',
        priceIdr: 11900000,
        priceUnit: 'paket',
        maxParticipants: 20,
        partnerCommissionIdr: 800000,
        imageUrl: IMG.corporate,
        imageAlt: 'Rombongan wisata pantai Batanta Raja Ampat',
        facilities: ['Speedboat Besar Charter', 'Makan Siang Seafood', 'Guide Hutan & Pantai', 'Dokumentasi Drone'],
        included: ['Private speedboat kapasitas 20 orang', 'Makan siang seafood & kelapa muda', 'Tiket masuk Air Terjun Batanta', 'Tim dokumentasi foto & drone'],
        excluded: ['Penginapan', 'PIN Raja Ampat', 'Tiket pesawat'],
        itinerary: [
          { day: 'Pagi', description: 'Berangkat dari Pelabuhan Sorong/Waisai menuju Teluk Arefi Batanta.' },
          { day: 'Siang', description: 'Trekking ke Air Terjun Batanta, bermain air, dan santap siang di pantai pasir putih.' },
          { day: 'Sore', description: 'Snorkeling santai terumbu karang pesisir & kembali menuju Sorong/Waisai.' },
        ],
        schedules: [
          { id: 'sch-cor-1', departureDate: '2026-12-20', maxCapacity: 20, bookedPax: 0, operatorId: 'u-op-2', status: 'Open' },
        ],
      },
    ],
    gallery: [
      { id: 'gal-1', destinationId: 'waigeo', category: 'destinasi', title: 'Puncak Karst Piaynemo', caption: 'Panorama gugusan pulau karst Piaynemo dari anjungan kayu utama.', imageUrl: IMG.piaynemo },
      { id: 'gal-2', destinationId: 'waigeo', category: 'destinasi', title: 'Gugusan Wayag Utara', caption: 'Tebing karst menjulang di laguna hijau zamrud Kepulauan Wayag.', imageUrl: IMG.wayag },
      { id: 'gal-3', destinationId: 'misool', category: 'destinasi', title: 'Puncak Harfat Misool', caption: 'Formasi pulau batu kapur dan teluk tenang di Misool Selatan.', imageUrl: IMG.misool },
      { id: 'gal-4', destinationId: 'ayau', category: 'perjalanan', title: 'Pasir Timbul & Atol', caption: 'Hamparan pasir putih muncul di tengah perairan biru kristal.', imageUrl: IMG.pasirTimbul },
      { id: 'gal-5', destinationId: 'waigeo', category: 'homestay', title: 'Dermaga Kampung Arborek', caption: 'Homestay kayu tepi laut dengan terumbu karang tepat di bawah dermaga.', imageUrl: IMG.arborek },
      { id: 'gal-6', destinationId: 'batanta', category: 'perjalanan', title: 'Air Jernih Kalibiru & Hutan Batanta', caption: 'Kesegaran air jernih di tengah hutan tropis Papua Barat Daya.', imageUrl: IMG.kalibiru },
      { id: 'gal-7', destinationId: 'misool', category: 'diving', title: 'Terumbu Karang Cape Kri & Misool', caption: 'Keanekaragaman hayati bawah laut Raja Ampat yang masih alami.', imageUrl: IMG.diving },
      { id: 'gal-8', destinationId: 'waigeo', category: 'tamu', title: 'Dokumentasi Tamu & Speedboat', caption: 'Perjalanan nyaman antar pulau bersama pemandu lokal Travelerspapua.', imageUrl: IMG.speedboat },
      { id: 'gal-9', destinationId: 'ayau', category: 'video', title: 'Video Ekspedisi YouTube Travelerspapua', caption: 'Tonton dokumenter perjalanan lengkap pulau-pulau Raja Ampat di kanal resmi kami.', imageUrl: IMG.phinisi, videoUrl: 'https://www.youtube.com/@travelerspapua' },
      { id: 'gal-10', destinationId: 'misool', category: 'snorkeling', title: 'Danau Ubur-ubur & Laguna Misool', caption: 'Spot snorkeling tenang di laguna terlindungi kawasan Misool Selatan.', imageUrl: IMG.misoolSelatan },
      { id: 'gal-11', destinationId: 'ayau', category: 'homestay', title: 'Resort Tepi Pantai', caption: 'Suasana pagi tenang di cottage tepi laut Raja Ampat.', imageUrl: IMG.honeymoon },
      { id: 'gal-12', destinationId: 'batanta', category: 'tamu', title: 'Rombongan Wisata Pantai', caption: 'Momen kebersamaan tamu gathering di pesisir Raja Ampat.', imageUrl: IMG.corporate },
    ],
    testimonials: [
      {
        id: 'test-1',
        name: 'Nadira Kusuma',
        origin: 'Jakarta Selatan',
        packageName: 'Open Trip Piaynemo & Telaga Bintang (3H2M)',
        quote: 'Semua sudah diatur rapi sejak mendarat di Sorong. Tidak ada biaya tambahan mendadak sesuai komitmen DAMPIER, dan pemandu lokalnya sangat ramah.',
      },
      {
        id: 'test-2',
        name: 'Budi Santoso & Keluarga',
        origin: 'Surabaya',
        packageName: 'Private Speedboat Eksklusif (4H3M)',
        quote: 'Kami membawa orang tua dan anak-anak, jadwal kapal serta homestay disesuaikan dengan nyaman. Transparansi harga sejak awal membuat liburan benar-benar tenang.',
      },
      {
        id: 'test-3',
        name: 'Clara Wijaya',
        origin: 'Bandung',
        packageName: 'Open Trip Eksplorasi Misool (4H3M)',
        quote: 'Misool luar biasa indah! E-ticket QR dan koordinasi operator di pelabuhan sangat tertib, tidak perlu bingung urus logistik laut sendiri.',
      },
    ],
    users: [
      { id: 'u-admin-1', name: 'Rendra Papuana', email: 'admin@travelerspapua.com', phone: '+62 812 4800 9090', role: 'admin', organization: 'Travelerspapua HQ Waisai' },
      { id: 'u-op-1', name: 'Yohanis Mambrasar', email: 'yohanis@travelerspapua.com', phone: '+62 813 4401 2210', role: 'operator', organization: 'Tim Laut Waigeo' },
      { id: 'u-op-2', name: 'Melkianus Mayor', email: 'melkianus@travelerspapua.com', phone: '+62 813 4401 2299', role: 'operator', organization: 'Tim Laut Misool & Batanta' },
      { id: 'u-guest-1', name: 'Rizky Pratama', email: 'rizky.pratama@email.id', phone: '+62 812 3456 7890', role: 'guest' },
      { id: 'u-partner-1', name: 'Nusantara Tour Partner', email: 'mitra@nusantaratour.id', phone: '+62 811 9080 3311', role: 'partner', organization: 'PT Nusantara Wisata' },
    ],
    bookings: [
      {
        id: 'bk-101',
        bookingCode: 'TP-RA2601',
        packageId: 'open-piaynemo',
        scheduleId: 'sch-piay-1',
        destinationId: 'waigeo',
        userId: 'u-guest-1',
        partnerId: 'u-partner-1',
        operatorId: 'u-op-1',
        guestName: 'Rizky Pratama',
        guestPhone: '+62 812 3456 7890',
        guestEmail: 'rizky.pratama@email.id',
        departureDate: '2026-12-18',
        paxCount: 2,
        totalAmountIdr: 11800000,
        dpAmountIdr: 3540000,
        paidAmountIdr: 11800000,
        bookingStatus: 'Confirmed',
        paymentStatus: 'Paid',
        notes: 'Permintaan kamar twin bed di homestay.',
        createdAt: '2026-12-05T09:15:00Z',
      },
      {
        id: 'bk-102',
        bookingCode: 'TP-RA2602',
        packageId: 'open-misool',
        scheduleId: 'sch-mis-1',
        destinationId: 'misool',
        userId: 'u-guest-1',
        operatorId: 'u-op-2',
        guestName: 'Dewi Anggraini',
        guestPhone: '+62 815 9981 2201',
        guestEmail: 'dewi.anggraini@email.id',
        departureDate: '2026-12-26',
        paxCount: 2,
        totalAmountIdr: 18400000,
        dpAmountIdr: 5520000,
        paidAmountIdr: 5520000,
        bookingStatus: 'Confirmed',
        paymentStatus: 'DP',
        notes: 'Menunggu pelunasan H-7 sebelum keberangkatan.',
        createdAt: '2026-12-09T14:20:00Z',
      },
      {
        id: 'bk-103',
        bookingCode: 'TP-RA2603',
        packageId: 'private-speedboat',
        scheduleId: 'sch-psb-1',
        destinationId: 'waigeo',
        userId: 'u-partner-1',
        partnerId: 'u-partner-1',
        operatorId: 'u-op-1',
        guestName: 'Keluarga Hendra Wijaya',
        guestPhone: '+62 817 7722 8810',
        guestEmail: 'hendra.w@email.id',
        guestDocumentName: 'KTP_Hendra_Wijaya.pdf',
        departureDate: '2026-12-21',
        paxCount: 5,
        totalAmountIdr: 12500000,
        dpAmountIdr: 3750000,
        paidAmountIdr: 0,
        bookingStatus: 'Confirmed',
        paymentStatus: 'Unpaid',
        notes: 'Didaftarkan oleh mitra Nusantara Tour Partner.',
        createdAt: '2026-12-12T11:00:00Z',
      },
    ],
    payments: [
      {
        id: 'pay-1',
        bookingId: 'bk-101',
        bookingCode: 'TP-RA2601',
        paymentType: 'DP',
        amountIdr: 3540000,
        bankName: 'Bank Mandiri',
        senderName: 'Rizky Pratama',
        proofFileName: 'bukti_dp_rizky.jpg',
        verified: true,
        verifiedBy: 'Rendra Papuana',
        createdAt: '2026-12-05T10:30:00Z',
      },
      {
        id: 'pay-2',
        bookingId: 'bk-101',
        bookingCode: 'TP-RA2601',
        paymentType: 'Pelunasan',
        amountIdr: 8260000,
        bankName: 'Bank Mandiri',
        senderName: 'Rizky Pratama',
        proofFileName: 'bukti_pelunasan_rizky.jpg',
        verified: true,
        verifiedBy: 'Rendra Papuana',
        createdAt: '2026-12-08T16:10:00Z',
      },
      {
        id: 'pay-3',
        bookingId: 'bk-102',
        bookingCode: 'TP-RA2602',
        paymentType: 'DP',
        amountIdr: 5520000,
        bankName: 'BCA',
        senderName: 'Dewi Anggraini',
        proofFileName: 'bukti_dp_dewi.jpg',
        verified: true,
        verifiedBy: 'Rendra Papuana',
        createdAt: '2026-12-09T15:45:00Z',
      },
    ],
    commissions: [
      {
        id: 'com-1',
        partnerId: 'u-partner-1',
        partnerName: 'Nusantara Tour Partner',
        bookingId: 'bk-101',
        bookingCode: 'TP-RA2601',
        packageName: 'Open Trip Piaynemo & Telaga Bintang',
        nominalIdr: 350000,
        status: 'paid',
        createdAt: '2026-12-08T16:15:00Z',
        paidAt: '2026-12-10T10:00:00Z',
      },
      {
        id: 'com-2',
        partnerId: 'u-partner-1',
        partnerName: 'Nusantara Tour Partner',
        bookingId: 'bk-103',
        bookingCode: 'TP-RA2603',
        packageName: 'Private Speedboat Eksklusif',
        nominalIdr: 900000,
        status: 'pending',
        createdAt: '2026-12-12T11:05:00Z',
      },
    ],
    expenses: [
      { id: 'exp-1', title: 'BBM Speedboat Piaynemo Grup 12 Des', category: 'BBM & Kapal', amountIdr: 2800000, date: '2026-12-12' },
      { id: 'exp-2', title: 'Pembayaran Homestay Waisai & Arborek', category: 'Akomodasi', amountIdr: 3400000, date: '2026-12-11' },
      { id: 'exp-3', title: 'Logistik Konsumsi Trip Misool', category: 'Konsumsi', amountIdr: 1650000, date: '2026-12-10' },
      { id: 'exp-4', title: 'Honorarium Pemandu Lokal & Dokumentasi', category: 'Operasional Guide', amountIdr: 1500000, date: '2026-12-12' },
    ],
    tripReports: [
      {
        id: 'rep-1',
        scheduleId: 'sch-piay-1',
        packageName: 'Open Trip Piaynemo & Telaga Bintang',
        operatorName: 'Yohanis Mambrasar',
        departureDate: '2026-12-18',
        totalGuests: 8,
        tripStatus: 'Terjadwal',
        summary: 'Manifest 8 tamu terkonfirmasi, kapal speedboat 2x200HP siap di Dermaga Waisai.',
        createdAt: '2026-12-13T08:00:00Z',
      },
    ],
    notifications: [
      {
        id: 'notif-1',
        userId: 'u-guest-1',
        title: 'Pembayaran Lunas Terverifikasi',
        message: 'Pembayaran booking TP-RA2601 telah diverifikasi Admin. E-Ticket digital Anda sudah siap diunduh.',
        read: false,
        createdAt: '2026-12-08T16:12:00Z',
      },
      {
        id: 'notif-2',
        userId: 'u-guest-1',
        title: 'Pembayaran DP Terverifikasi',
        message: 'DP untuk booking TP-RA2602 (Misool) telah diterima. Silakan lakukan pelunasan sebelum H-7.',
        read: false,
        createdAt: '2026-12-09T15:50:00Z',
      },
    ],
    activityLogs: [
      { id: 'log-1', actor: 'Rendra Papuana', role: 'admin', action: 'Memverifikasi pelunasan booking TP-RA2601 sebesar Rp 8.260.000', timestamp: '2026-12-08T16:10:00Z' },
      { id: 'log-2', actor: 'Rendra Papuana', role: 'admin', action: 'Mencairkan komisi mitra Nusantara Tour Partner (TP-RA2601) sebesar Rp 350.000', timestamp: '2026-12-10T10:00:00Z' },
      { id: 'log-3', actor: 'Yohanis Mambrasar', role: 'operator', action: 'Memperbarui manifest jadwal Piaynemo 2026-12-18 (8 peserta)', timestamp: '2026-12-13T08:00:00Z' },
    ],
    inquiries: [],
  };
}

export function loadDatabase(): AppDatabase {
  const initial = createInitialDatabase();
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as AppDatabase;
    if (!parsed.packages || !parsed.destinations || !parsed.settings) {
      throw new Error('Invalid DB');
    }
    return {
      ...initial,
      ...parsed,
      settings: {
        ...initial.settings,
        ...parsed.settings,
      },
    };
  } catch {
    return initial;
  }
}

export function resetDatabase(): AppDatabase {
  const initial = createInitialDatabase();
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // Ignore storage quota errors
  }
  return initial;
}

export function saveDatabase(db: AppDatabase): void {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function readAndCompressImageFile(file: File, maxWidth = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TP-${suffix}`;
}
