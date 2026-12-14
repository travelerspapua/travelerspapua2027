-- Travelerspapua.com MySQL Schema (cPanel / phpMyAdmin Reference)
-- Catatan: api/index.php akan membuat seluruh tabel ini secara OTOMATIS pada koneksi pertama.
-- File ini disediakan sebagai cadangan/referensi jika ingin melihat struktur di phpMyAdmin.

CREATE TABLE IF NOT EXISTS `tp_settings` (
  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  `data_json` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_users` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `email` VARCHAR(190) NOT NULL UNIQUE,
  `phone` VARCHAR(64) NOT NULL,
  `role` ENUM('admin','operator','partner','guest') NOT NULL DEFAULT 'guest',
  `organization` VARCHAR(190) DEFAULT NULL,
  `password_hash` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_sessions` (
  `token_hash` CHAR(64) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `role` ENUM('admin','operator','partner','guest') NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_tp_sessions_user` (`user_id`),
  INDEX `idx_tp_sessions_exp` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_destinations` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `name` VARCHAR(190) NOT NULL,
  `subtitle` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  `hero_image` LONGTEXT NOT NULL,
  `gallery_json` LONGTEXT NOT NULL,
  `attractions_json` LONGTEXT NOT NULL,
  `activities_json` LONGTEXT NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_packages` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `destination_id` VARCHAR(64) NOT NULL,
  `categories_json` TEXT NOT NULL,
  `primary_category` VARCHAR(32) NOT NULL DEFAULT 'open',
  `name` VARCHAR(220) NOT NULL,
  `description` TEXT NOT NULL,
  `duration` VARCHAR(64) NOT NULL,
  `price_idr` BIGINT NOT NULL DEFAULT 0,
  `price_unit` ENUM('pax','paket') NOT NULL DEFAULT 'pax',
  `max_participants` INT NOT NULL DEFAULT 12,
  `partner_commission_idr` BIGINT NOT NULL DEFAULT 0,
  `image_url` LONGTEXT NOT NULL,
  `image_alt` VARCHAR(255) NOT NULL,
  `facilities_json` LONGTEXT NOT NULL,
  `included_json` LONGTEXT NOT NULL,
  `excluded_json` LONGTEXT NOT NULL,
  `itinerary_json` LONGTEXT NOT NULL,
  `schedules_json` LONGTEXT NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_tp_pkg_dest` (`destination_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_bookings` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `booking_code` VARCHAR(32) NOT NULL UNIQUE,
  `package_id` VARCHAR(64) NOT NULL,
  `schedule_id` VARCHAR(64) NOT NULL,
  `destination_id` VARCHAR(64) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL,
  `partner_id` VARCHAR(64) DEFAULT NULL,
  `operator_id` VARCHAR(64) DEFAULT NULL,
  `guest_name` VARCHAR(160) NOT NULL,
  `guest_phone` VARCHAR(64) NOT NULL,
  `guest_email` VARCHAR(190) NOT NULL,
  `guest_document_name` VARCHAR(255) DEFAULT NULL,
  `departure_date` VARCHAR(32) NOT NULL,
  `pax_count` INT NOT NULL DEFAULT 1,
  `total_amount_idr` BIGINT NOT NULL DEFAULT 0,
  `dp_amount_idr` BIGINT NOT NULL DEFAULT 0,
  `paid_amount_idr` BIGINT NOT NULL DEFAULT 0,
  `booking_status` ENUM('Pending','Confirmed','Completed','Cancelled') NOT NULL DEFAULT 'Confirmed',
  `payment_status` ENUM('Unpaid','DP','Paid','Refund') NOT NULL DEFAULT 'Unpaid',
  `notes` TEXT DEFAULT NULL,
  `created_at` VARCHAR(48) NOT NULL,
  INDEX `idx_tp_bk_user` (`user_id`),
  INDEX `idx_tp_bk_partner` (`partner_id`),
  INDEX `idx_tp_bk_pkg` (`package_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_payments` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `booking_id` VARCHAR(64) NOT NULL,
  `booking_code` VARCHAR(32) NOT NULL,
  `payment_type` ENUM('DP','Pelunasan') NOT NULL DEFAULT 'DP',
  `amount_idr` BIGINT NOT NULL DEFAULT 0,
  `bank_name` VARCHAR(120) NOT NULL,
  `sender_name` VARCHAR(160) NOT NULL,
  `proof_file_name` VARCHAR(255) NOT NULL,
  `verified` TINYINT(1) NOT NULL DEFAULT 0,
  `verified_by` VARCHAR(160) DEFAULT NULL,
  `created_at` VARCHAR(48) NOT NULL,
  INDEX `idx_tp_pay_bk` (`booking_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_commissions` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `partner_id` VARCHAR(64) NOT NULL,
  `partner_name` VARCHAR(160) NOT NULL,
  `booking_id` VARCHAR(64) NOT NULL,
  `booking_code` VARCHAR(32) NOT NULL,
  `package_name` VARCHAR(220) NOT NULL,
  `nominal_idr` BIGINT NOT NULL DEFAULT 0,
  `status` ENUM('pending','approved','paid') NOT NULL DEFAULT 'pending',
  `created_at` VARCHAR(48) NOT NULL,
  `paid_at` VARCHAR(48) DEFAULT NULL,
  INDEX `idx_tp_com_partner` (`partner_id`),
  INDEX `idx_tp_com_bk` (`booking_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_expenses` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `title` VARCHAR(220) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `amount_idr` BIGINT NOT NULL DEFAULT 0,
  `date_str` VARCHAR(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_gallery` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `destination_id` VARCHAR(64) NOT NULL,
  `category` VARCHAR(32) NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `caption` TEXT NOT NULL,
  `image_url` LONGTEXT NOT NULL,
  `video_url` VARCHAR(512) DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  INDEX `idx_tp_gal_dest` (`destination_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_testimonials` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `origin` VARCHAR(160) NOT NULL,
  `package_name` VARCHAR(220) NOT NULL,
  `quote` TEXT NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_trip_reports` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `schedule_id` VARCHAR(64) NOT NULL,
  `package_name` VARCHAR(220) NOT NULL,
  `departure_date` VARCHAR(32) NOT NULL,
  `total_guests` INT NOT NULL DEFAULT 0,
  `trip_status` ENUM('Terjadwal','Berjalan','Selesai') NOT NULL DEFAULT 'Berjalan',
  `operator_name` VARCHAR(160) NOT NULL,
  `summary` TEXT NOT NULL,
  `created_at` VARCHAR(48) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_notifications` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` VARCHAR(48) NOT NULL,
  INDEX `idx_tp_notif_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_activity_logs` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `actor` VARCHAR(160) NOT NULL,
  `role` ENUM('admin','operator','partner','guest') NOT NULL DEFAULT 'guest',
  `action_text` TEXT NOT NULL,
  `created_at` VARCHAR(48) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tp_inquiries` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `ref_code` VARCHAR(32) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(64) NOT NULL,
  `email` VARCHAR(190) DEFAULT NULL,
  `package_name` VARCHAR(220) NOT NULL,
  `message` TEXT DEFAULT NULL,
  `source` ENUM('inquiry','contact') NOT NULL DEFAULT 'inquiry',
  `created_at` VARCHAR(48) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
