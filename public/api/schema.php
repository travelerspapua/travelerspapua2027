<?php
declare(strict_types=1);

function tp_ensure_schema(PDO $pdo): void
{
    $tables = [
        "CREATE TABLE IF NOT EXISTS `tp_settings` (
            `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,
            `data_json` LONGTEXT NOT NULL,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_users` (
            `id` VARCHAR(64) NOT NULL PRIMARY KEY,
            `name` VARCHAR(160) NOT NULL,
            `email` VARCHAR(190) NOT NULL UNIQUE,
            `phone` VARCHAR(64) NOT NULL,
            `role` ENUM('admin','operator','partner','guest') NOT NULL DEFAULT 'guest',
            `organization` VARCHAR(190) DEFAULT NULL,
            `password_hash` VARCHAR(255) DEFAULT NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_sessions` (
            `token_hash` CHAR(64) NOT NULL PRIMARY KEY,
            `user_id` VARCHAR(64) NOT NULL,
            `role` ENUM('admin','operator','partner','guest') NOT NULL,
            `expires_at` DATETIME NOT NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX `idx_tp_sessions_user` (`user_id`),
            INDEX `idx_tp_sessions_exp` (`expires_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_destinations` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_packages` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_bookings` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_payments` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_commissions` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_expenses` (
            `id` VARCHAR(64) NOT NULL PRIMARY KEY,
            `title` VARCHAR(220) NOT NULL,
            `category` VARCHAR(64) NOT NULL,
            `amount_idr` BIGINT NOT NULL DEFAULT 0,
            `date_str` VARCHAR(32) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_gallery` (
            `id` VARCHAR(64) NOT NULL PRIMARY KEY,
            `destination_id` VARCHAR(64) NOT NULL,
            `category` VARCHAR(32) NOT NULL,
            `title` VARCHAR(220) NOT NULL,
            `caption` TEXT NOT NULL,
            `image_url` LONGTEXT NOT NULL,
            `video_url` VARCHAR(512) DEFAULT NULL,
            `sort_order` INT NOT NULL DEFAULT 0,
            INDEX `idx_tp_gal_dest` (`destination_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_testimonials` (
            `id` VARCHAR(64) NOT NULL PRIMARY KEY,
            `name` VARCHAR(160) NOT NULL,
            `origin` VARCHAR(160) NOT NULL,
            `package_name` VARCHAR(220) NOT NULL,
            `quote` TEXT NOT NULL,
            `sort_order` INT NOT NULL DEFAULT 0
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_trip_reports` (
            `id` VARCHAR(64) NOT NULL PRIMARY KEY,
            `schedule_id` VARCHAR(64) NOT NULL,
            `package_name` VARCHAR(220) NOT NULL,
            `departure_date` VARCHAR(32) NOT NULL,
            `total_guests` INT NOT NULL DEFAULT 0,
            `trip_status` ENUM('Terjadwal','Berjalan','Selesai') NOT NULL DEFAULT 'Berjalan',
            `operator_name` VARCHAR(160) NOT NULL,
            `summary` TEXT NOT NULL,
            `created_at` VARCHAR(48) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_notifications` (
            `id` VARCHAR(64) NOT NULL PRIMARY KEY,
            `user_id` VARCHAR(64) NOT NULL,
            `title` VARCHAR(220) NOT NULL,
            `message` TEXT NOT NULL,
            `is_read` TINYINT(1) NOT NULL DEFAULT 0,
            `created_at` VARCHAR(48) NOT NULL,
            INDEX `idx_tp_notif_user` (`user_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_activity_logs` (
            `id` VARCHAR(64) NOT NULL PRIMARY KEY,
            `actor` VARCHAR(160) NOT NULL,
            `role` ENUM('admin','operator','partner','guest') NOT NULL DEFAULT 'guest',
            `action_text` TEXT NOT NULL,
            `created_at` VARCHAR(48) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

        "CREATE TABLE IF NOT EXISTS `tp_inquiries` (
            `id` VARCHAR(64) NOT NULL PRIMARY KEY,
            `ref_code` VARCHAR(32) NOT NULL,
            `name` VARCHAR(160) NOT NULL,
            `phone` VARCHAR(64) NOT NULL,
            `email` VARCHAR(190) DEFAULT NULL,
            `package_name` VARCHAR(220) NOT NULL,
            `message` TEXT DEFAULT NULL,
            `source` ENUM('inquiry','contact') NOT NULL DEFAULT 'inquiry',
            `created_at` VARCHAR(48) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
    ];

    foreach ($tables as $sql) {
        $pdo->exec($sql);
    }
}

function tp_load_seed_array(): array
{
    $seedPath = __DIR__ . '/seed.json';
    if (!is_file($seedPath)) {
        return [];
    }
    $raw = file_get_contents($seedPath);
    if ($raw === false) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function tp_seed_if_empty(PDO $pdo, bool $forceReset = false, ?array $preserveAdmin = null): void
{
    $stmt = $pdo->query("SELECT COUNT(*) FROM `tp_settings`");
    $hasSettings = (int)$stmt->fetchColumn() > 0;
    if ($hasSettings && !$forceReset) {
        return;
    }

    $seed = tp_load_seed_array();
    if (!$seed) {
        return;
    }

    if ($forceReset) {
        $tables = [
            'tp_settings',
            'tp_destinations',
            'tp_packages',
            'tp_bookings',
            'tp_payments',
            'tp_commissions',
            'tp_expenses',
            'tp_gallery',
            'tp_testimonials',
            'tp_trip_reports',
            'tp_notifications',
            'tp_activity_logs',
            'tp_inquiries',
            'tp_users',
        ];
        foreach ($tables as $tbl) {
            $pdo->exec("DELETE FROM `{$tbl}`");
        }
    }

    if (!empty($seed['settings'])) {
        $sStmt = $pdo->prepare(
            "INSERT INTO `tp_settings` (`id`, `data_json`) VALUES (1, ?)
             ON DUPLICATE KEY UPDATE `data_json` = VALUES(`data_json`)"
        );
        $sStmt->execute([json_encode($seed['settings'], JSON_UNESCAPED_UNICODE)]);
    }

    if (!empty($seed['users']) && is_array($seed['users'])) {
        $uStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_users` (`id`, `name`, `email`, `phone`, `role`, `organization`, `password_hash`)
             VALUES (?, ?, ?, ?, ?, ?, ?)"
        );
        foreach ($seed['users'] as $u) {
            $pwHash = null;
            if ($preserveAdmin && ($u['role'] ?? '') === 'admin') {
                $pwHash = $preserveAdmin['password_hash'] ?? null;
                $email = $preserveAdmin['email'] ?? $u['email'];
                $name = $preserveAdmin['name'] ?? $u['name'];
                $uStmt->execute([
                    $preserveAdmin['id'] ?? $u['id'],
                    $name,
                    $email,
                    $u['phone'],
                    'admin',
                    $u['organization'] ?? null,
                    $pwHash,
                ]);
                continue;
            }
            $uStmt->execute([
                $u['id'],
                $u['name'],
                $u['email'],
                $u['phone'],
                $u['role'],
                $u['organization'] ?? null,
                null,
            ]);
        }
    }

    if (!empty($seed['destinations']) && is_array($seed['destinations'])) {
        $dStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_destinations`
             (`id`, `name`, `subtitle`, `description`, `hero_image`, `gallery_json`, `attractions_json`, `activities_json`, `sort_order`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        foreach (array_values($seed['destinations']) as $idx => $d) {
            $dStmt->execute([
                $d['id'],
                $d['name'],
                $d['subtitle'],
                $d['description'],
                $d['heroImage'],
                json_encode($d['gallery'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($d['attractions'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($d['activities'] ?? [], JSON_UNESCAPED_UNICODE),
                $idx + 1,
            ]);
        }
    }

    if (!empty($seed['packages']) && is_array($seed['packages'])) {
        $pStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_packages`
             (`id`, `destination_id`, `categories_json`, `primary_category`, `name`, `description`, `duration`, `price_idr`, `price_unit`, `max_participants`, `partner_commission_idr`, `image_url`, `image_alt`, `facilities_json`, `included_json`, `excluded_json`, `itinerary_json`, `schedules_json`, `sort_order`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        foreach (array_values($seed['packages']) as $idx => $p) {
            $pStmt->execute([
                $p['id'],
                $p['destinationId'],
                json_encode($p['categories'] ?? ['open'], JSON_UNESCAPED_UNICODE),
                $p['primaryCategory'] ?? 'open',
                $p['name'],
                $p['description'],
                $p['duration'],
                (int)$p['priceIdr'],
                $p['priceUnit'] ?? 'pax',
                (int)$p['maxParticipants'],
                (int)$p['partnerCommissionIdr'],
                $p['imageUrl'],
                $p['imageAlt'] ?? $p['name'],
                json_encode($p['facilities'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($p['included'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($p['excluded'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($p['itinerary'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($p['schedules'] ?? [], JSON_UNESCAPED_UNICODE),
                $idx + 1,
            ]);
        }
    }

    if (!empty($seed['gallery']) && is_array($seed['gallery'])) {
        $gStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_gallery`
             (`id`, `destination_id`, `category`, `title`, `caption`, `image_url`, `video_url`, `sort_order`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );
        foreach (array_values($seed['gallery']) as $idx => $g) {
            $gStmt->execute([
                $g['id'],
                $g['destinationId'],
                $g['category'],
                $g['title'],
                $g['caption'],
                $g['imageUrl'],
                $g['videoUrl'] ?? null,
                $idx + 1,
            ]);
        }
    }

    if (!empty($seed['testimonials']) && is_array($seed['testimonials'])) {
        $tStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_testimonials`
             (`id`, `name`, `origin`, `package_name`, `quote`, `sort_order`)
             VALUES (?, ?, ?, ?, ?, ?)"
        );
        foreach (array_values($seed['testimonials']) as $idx => $t) {
            $tStmt->execute([
                $t['id'],
                $t['name'],
                $t['origin'],
                $t['packageName'],
                $t['quote'],
                $idx + 1,
            ]);
        }
    }

    if (!empty($seed['bookings']) && is_array($seed['bookings'])) {
        $bStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_bookings`
             (`id`, `booking_code`, `package_id`, `schedule_id`, `destination_id`, `user_id`, `partner_id`, `operator_id`, `guest_name`, `guest_phone`, `guest_email`, `guest_document_name`, `departure_date`, `pax_count`, `total_amount_idr`, `dp_amount_idr`, `paid_amount_idr`, `booking_status`, `payment_status`, `notes`, `created_at`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        foreach ($seed['bookings'] as $b) {
            $bStmt->execute([
                $b['id'],
                $b['bookingCode'],
                $b['packageId'],
                $b['scheduleId'],
                $b['destinationId'],
                $b['userId'],
                $b['partnerId'] ?? null,
                $b['operatorId'] ?? null,
                $b['guestName'],
                $b['guestPhone'],
                $b['guestEmail'],
                $b['guestDocumentName'] ?? null,
                $b['departureDate'],
                (int)$b['paxCount'],
                (int)$b['totalAmountIdr'],
                (int)$b['dpAmountIdr'],
                (int)$b['paidAmountIdr'],
                $b['bookingStatus'],
                $b['paymentStatus'],
                $b['notes'] ?? null,
                $b['createdAt'],
            ]);
        }
    }

    if (!empty($seed['payments']) && is_array($seed['payments'])) {
        $payStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_payments`
             (`id`, `booking_id`, `booking_code`, `payment_type`, `amount_idr`, `bank_name`, `sender_name`, `proof_file_name`, `verified`, `verified_by`, `created_at`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        foreach ($seed['payments'] as $pay) {
            $payStmt->execute([
                $pay['id'],
                $pay['bookingId'],
                $pay['bookingCode'],
                $pay['paymentType'],
                (int)$pay['amountIdr'],
                $pay['bankName'],
                $pay['senderName'],
                $pay['proofFileName'],
                !empty($pay['verified']) ? 1 : 0,
                $pay['verifiedBy'] ?? null,
                $pay['createdAt'],
            ]);
        }
    }

    if (!empty($seed['commissions']) && is_array($seed['commissions'])) {
        $cStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_commissions`
             (`id`, `partner_id`, `partner_name`, `booking_id`, `booking_code`, `package_name`, `nominal_idr`, `status`, `created_at`, `paid_at`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        foreach ($seed['commissions'] as $c) {
            $cStmt->execute([
                $c['id'],
                $c['partnerId'],
                $c['partnerName'],
                $c['bookingId'],
                $c['bookingCode'],
                $c['packageName'],
                (int)$c['nominalIdr'],
                $c['status'],
                $c['createdAt'],
                $c['paidAt'] ?? null,
            ]);
        }
    }

    if (!empty($seed['expenses']) && is_array($seed['expenses'])) {
        $eStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_expenses` (`id`, `title`, `category`, `amount_idr`, `date_str`)
             VALUES (?, ?, ?, ?, ?)"
        );
        foreach ($seed['expenses'] as $ex) {
            $eStmt->execute([
                $ex['id'],
                $ex['title'],
                $ex['category'],
                (int)$ex['amountIdr'],
                $ex['date'],
            ]);
        }
    }

    if (!empty($seed['tripReports']) && is_array($seed['tripReports'])) {
        $rStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_trip_reports`
             (`id`, `schedule_id`, `package_name`, `departure_date`, `total_guests`, `trip_status`, `operator_name`, `summary`, `created_at`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        foreach ($seed['tripReports'] as $r) {
            $rStmt->execute([
                $r['id'],
                $r['scheduleId'],
                $r['packageName'],
                $r['departureDate'],
                (int)$r['totalGuests'],
                $r['tripStatus'],
                $r['operatorName'],
                $r['summary'],
                $r['createdAt'],
            ]);
        }
    }

    if (!empty($seed['notifications']) && is_array($seed['notifications'])) {
        $nStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_notifications` (`id`, `user_id`, `title`, `message`, `is_read`, `created_at`)
             VALUES (?, ?, ?, ?, ?, ?)"
        );
        foreach ($seed['notifications'] as $n) {
            $nStmt->execute([
                $n['id'],
                $n['userId'],
                $n['title'],
                $n['message'],
                !empty($n['read']) ? 1 : 0,
                $n['createdAt'],
            ]);
        }
    }

    if (!empty($seed['activityLogs']) && is_array($seed['activityLogs'])) {
        $lStmt = $pdo->prepare(
            "INSERT IGNORE INTO `tp_activity_logs` (`id`, `actor`, `role`, `action_text`, `created_at`)
             VALUES (?, ?, ?, ?, ?)"
        );
        foreach ($seed['activityLogs'] as $l) {
            $lStmt->execute([
                $l['id'],
                $l['actor'],
                $l['role'],
                $l['action'],
                $l['timestamp'],
            ]);
        }
    }
}
