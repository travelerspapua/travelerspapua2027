<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate');

require_once __DIR__ . '/schema.php';

function tp_json(int $code, array $payload): never
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function tp_read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function tp_uid(string $prefix): string
{
    return $prefix . '-' . (string)(int)round(microtime(true) * 1000) . '-' . bin2hex(random_bytes(3));
}

function tp_gen_booking_code(): string
{
    $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $out = 'TP-';
    for ($i = 0; $i < 6; $i++) {
        $out .= $chars[random_int(0, strlen($chars) - 1)];
    }
    return $out;
}

function tp_config_path(): string
{
    return __DIR__ . '/config.local.php';
}

function tp_get_config(): ?array
{
    $path = tp_config_path();
    if (is_file($path)) {
        $cfg = require $path;
        if (is_array($cfg) && !empty($cfg['db_name']) && !empty($cfg['db_user'])) {
            return $cfg;
        }
    }
    $envDb = getenv('TP_DB_NAME') ?: '';
    $envUser = getenv('TP_DB_USER') ?: '';
    if ($envDb !== '' && $envUser !== '') {
        return [
            'db_host' => getenv('TP_DB_HOST') ?: 'localhost',
            'db_port' => getenv('TP_DB_PORT') ?: '3306',
            'db_name' => $envDb,
            'db_user' => $envUser,
            'db_pass' => getenv('TP_DB_PASS') ?: '',
            'db_charset' => 'utf8mb4',
        ];
    }
    return null;
}

function tp_connect(array $cfg): PDO
{
    $host = $cfg['db_host'] ?? 'localhost';
    $port = $cfg['db_port'] ?? '3306';
    $name = $cfg['db_name'] ?? '';
    $charset = $cfg['db_charset'] ?? 'utf8mb4';
    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset={$charset}";
    return new PDO($dsn, $cfg['db_user'] ?? '', $cfg['db_pass'] ?? '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}

function tp_get_bearer_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';
    if (!$header && function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $k => $v) {
            if (strtolower((string)$k) === 'authorization') {
                $header = (string)$v;
                break;
            }
        }
    }
    if (preg_match('/Bearer\s+([A-Za-z0-9._-]{20,})/i', $header, $m)) {
        return $m[1];
    }
    $altHeader = $_SERVER['HTTP_X_TP_SESSION'] ?? '';
    if (is_string($altHeader) && preg_match('/^[A-Za-z0-9._-]{20,}$/', $altHeader)) {
        return $altHeader;
    }
    return null;
}

function tp_issue_session(PDO $pdo, string $userId, string $role): string
{
    $token = bin2hex(random_bytes(32));
    $hash = hash('sha256', $token);
    $expires = gmdate('Y-m-d H:i:s', time() + 7 * 86400);
    $pdo->prepare("DELETE FROM `tp_sessions` WHERE `expires_at` < UTC_TIMESTAMP()")->execute();
    $stmt = $pdo->prepare(
        "INSERT INTO `tp_sessions` (`token_hash`, `user_id`, `role`, `expires_at`) VALUES (?, ?, ?, ?)"
    );
    $stmt->execute([$hash, $userId, $role, $expires]);
    return $token;
}

function tp_auth_user(PDO $pdo): ?array
{
    $token = tp_get_bearer_token();
    if (!$token) {
        return null;
    }
    $hash = hash('sha256', $token);
    $stmt = $pdo->prepare(
        "SELECT u.`id`, u.`name`, u.`email`, u.`phone`, u.`role`, u.`organization`
         FROM `tp_sessions` s
         JOIN `tp_users` u ON u.`id` = s.`user_id`
         WHERE s.`token_hash` = ? AND s.`expires_at` > UTC_TIMESTAMP()
         LIMIT 1"
    );
    $stmt->execute([$hash]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function tp_require_auth(PDO $pdo): array
{
    $u = tp_auth_user($pdo);
    if (!$u) {
        tp_json(401, ['ok' => false, 'error' => 'Sesi tidak valid atau telah berakhir. Silakan login kembali.']);
    }
    return $u;
}

function tp_require_admin(PDO $pdo): array
{
    $u = tp_require_auth($pdo);
    if ($u['role'] !== 'admin') {
        tp_json(403, ['ok' => false, 'error' => 'Akses ditolak. Hanya Admin yang diizinkan.']);
    }
    return $u;
}

function tp_append_log(PDO $pdo, string $actor, string $role, string $action): void
{
    $stmt = $pdo->prepare(
        "INSERT INTO `tp_activity_logs` (`id`, `actor`, `role`, `action_text`, `created_at`) VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->execute([tp_uid('log'), $actor, $role, $action, gmdate('c')]);
}

function tp_format_user(array $row): array
{
    $out = [
        'id' => $row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'phone' => $row['phone'],
        'role' => $row['role'],
    ];
    if (!empty($row['organization'])) {
        $out['organization'] = $row['organization'];
    }
    return $out;
}

function tp_format_destination(array $row): array
{
    return [
        'id' => $row['id'],
        'name' => $row['name'],
        'subtitle' => $row['subtitle'],
        'description' => $row['description'],
        'heroImage' => $row['hero_image'],
        'gallery' => json_decode($row['gallery_json'], true) ?: [],
        'attractions' => json_decode($row['attractions_json'], true) ?: [],
        'activities' => json_decode($row['activities_json'], true) ?: [],
    ];
}

function tp_format_package(array $row): array
{
    return [
        'id' => $row['id'],
        'destinationId' => $row['destination_id'],
        'categories' => json_decode($row['categories_json'], true) ?: ['open'],
        'primaryCategory' => $row['primary_category'],
        'name' => $row['name'],
        'description' => $row['description'],
        'duration' => $row['duration'],
        'priceIdr' => (int)$row['price_idr'],
        'priceUnit' => $row['price_unit'],
        'maxParticipants' => (int)$row['max_participants'],
        'partnerCommissionIdr' => (int)$row['partner_commission_idr'],
        'imageUrl' => $row['image_url'],
        'imageAlt' => $row['image_alt'],
        'facilities' => json_decode($row['facilities_json'], true) ?: [],
        'included' => json_decode($row['included_json'], true) ?: [],
        'excluded' => json_decode($row['excluded_json'], true) ?: [],
        'itinerary' => json_decode($row['itinerary_json'], true) ?: [],
        'schedules' => json_decode($row['schedules_json'], true) ?: [],
    ];
}

function tp_format_booking(array $row): array
{
    $out = [
        'id' => $row['id'],
        'bookingCode' => $row['booking_code'],
        'packageId' => $row['package_id'],
        'scheduleId' => $row['schedule_id'],
        'destinationId' => $row['destination_id'],
        'userId' => $row['user_id'],
        'guestName' => $row['guest_name'],
        'guestPhone' => $row['guest_phone'],
        'guestEmail' => $row['guest_email'],
        'departureDate' => $row['departure_date'],
        'paxCount' => (int)$row['pax_count'],
        'totalAmountIdr' => (int)$row['total_amount_idr'],
        'dpAmountIdr' => (int)$row['dp_amount_idr'],
        'paidAmountIdr' => (int)$row['paid_amount_idr'],
        'bookingStatus' => $row['booking_status'],
        'paymentStatus' => $row['payment_status'],
        'createdAt' => $row['created_at'],
    ];
    if (!empty($row['partner_id'])) $out['partnerId'] = $row['partner_id'];
    if (!empty($row['operator_id'])) $out['operatorId'] = $row['operator_id'];
    if (!empty($row['guest_document_name'])) $out['guestDocumentName'] = $row['guest_document_name'];
    if (!empty($row['notes'])) $out['notes'] = $row['notes'];
    return $out;
}

function tp_fetch_bootstrap(PDO $pdo, ?array $authUser): array
{
    $settingsRow = $pdo->query("SELECT `data_json` FROM `tp_settings` WHERE `id` = 1 LIMIT 1")->fetch();
    $settings = $settingsRow ? (json_decode($settingsRow['data_json'], true) ?: []) : [];

    $destinations = array_map(
        'tp_format_destination',
        $pdo->query("SELECT * FROM `tp_destinations` ORDER BY `sort_order` ASC, `id` ASC")->fetchAll()
    );

    $packages = array_map(
        'tp_format_package',
        $pdo->query("SELECT * FROM `tp_packages` ORDER BY `sort_order` ASC, `id` ASC")->fetchAll()
    );

    $gallery = array_map(function ($r) {
        $item = [
            'id' => $r['id'],
            'destinationId' => $r['destination_id'],
            'category' => $r['category'],
            'title' => $r['title'],
            'caption' => $r['caption'],
            'imageUrl' => $r['image_url'],
        ];
        if (!empty($r['video_url'])) $item['videoUrl'] = $r['video_url'];
        return $item;
    }, $pdo->query("SELECT * FROM `tp_gallery` ORDER BY `sort_order` ASC, `id` DESC")->fetchAll());

    $testimonials = array_map(function ($r) {
        return [
            'id' => $r['id'],
            'name' => $r['name'],
            'origin' => $r['origin'],
            'packageName' => $r['package_name'],
            'quote' => $r['quote'],
        ];
    }, $pdo->query("SELECT * FROM `tp_testimonials` ORDER BY `sort_order` ASC, `id` DESC")->fetchAll());

    $bookings = [];
    $payments = [];
    $commissions = [];
    $expenses = [];
    $tripReports = [];
    $notifications = [];
    $activityLogs = [];
    $inquiries = [];

    // Public operator display names only (no emails/private PII)
    $users = array_map(function ($r) {
        return [
            'id' => $r['id'],
            'name' => $r['name'],
            'email' => '',
            'phone' => $r['phone'],
            'role' => $r['role'],
        ];
    }, $pdo->query("SELECT `id`, `name`, `phone`, `role` FROM `tp_users` WHERE `role` = 'operator'")->fetchAll());

    if ($authUser) {
        $role = $authUser['role'];
        $uid = $authUser['id'];

        if ($role === 'admin') {
            $users = array_map(
                'tp_format_user',
                $pdo->query("SELECT `id`, `name`, `email`, `phone`, `role`, `organization` FROM `tp_users` ORDER BY `created_at` ASC")->fetchAll()
            );
            $bookings = array_map(
                'tp_format_booking',
                $pdo->query("SELECT * FROM `tp_bookings` ORDER BY `created_at` DESC")->fetchAll()
            );
            $payments = array_map(function ($r) {
                $item = [
                    'id' => $r['id'],
                    'bookingId' => $r['booking_id'],
                    'bookingCode' => $r['booking_code'],
                    'paymentType' => $r['payment_type'],
                    'amountIdr' => (int)$r['amount_idr'],
                    'bankName' => $r['bank_name'],
                    'senderName' => $r['sender_name'],
                    'proofFileName' => $r['proof_file_name'],
                    'verified' => (bool)$r['verified'],
                    'createdAt' => $r['created_at'],
                ];
                if (!empty($r['verified_by'])) $item['verifiedBy'] = $r['verified_by'];
                return $item;
            }, $pdo->query("SELECT * FROM `tp_payments` ORDER BY `created_at` DESC")->fetchAll());

            $commissions = array_map(function ($r) {
                $item = [
                    'id' => $r['id'],
                    'partnerId' => $r['partner_id'],
                    'partnerName' => $r['partner_name'],
                    'bookingId' => $r['booking_id'],
                    'bookingCode' => $r['booking_code'],
                    'packageName' => $r['package_name'],
                    'nominalIdr' => (int)$r['nominal_idr'],
                    'status' => $r['status'],
                    'createdAt' => $r['created_at'],
                ];
                if (!empty($r['paid_at'])) $item['paidAt'] = $r['paid_at'];
                return $item;
            }, $pdo->query("SELECT * FROM `tp_commissions` ORDER BY `created_at` DESC")->fetchAll());

            $expenses = array_map(function ($r) {
                return [
                    'id' => $r['id'],
                    'title' => $r['title'],
                    'category' => $r['category'],
                    'amountIdr' => (int)$r['amount_idr'],
                    'date' => $r['date_str'],
                ];
            }, $pdo->query("SELECT * FROM `tp_expenses` ORDER BY `date_str` DESC, `id` DESC")->fetchAll());

            $tripReports = array_map(function ($r) {
                return [
                    'id' => $r['id'],
                    'scheduleId' => $r['schedule_id'],
                    'packageName' => $r['package_name'],
                    'departureDate' => $r['departure_date'],
                    'totalGuests' => (int)$r['total_guests'],
                    'tripStatus' => $r['trip_status'],
                    'operatorName' => $r['operator_name'],
                    'summary' => $r['summary'],
                    'createdAt' => $r['created_at'],
                ];
            }, $pdo->query("SELECT * FROM `tp_trip_reports` ORDER BY `created_at` DESC")->fetchAll());

            $activityLogs = array_map(function ($r) {
                return [
                    'id' => $r['id'],
                    'actor' => $r['actor'],
                    'role' => $r['role'],
                    'action' => $r['action_text'],
                    'timestamp' => $r['created_at'],
                ];
            }, $pdo->query("SELECT * FROM `tp_activity_logs` ORDER BY `created_at` DESC LIMIT 200")->fetchAll());

            $inquiries = array_map(function ($r) {
                return [
                    'id' => $r['id'],
                    'refCode' => $r['ref_code'],
                    'name' => $r['name'],
                    'phone' => $r['phone'],
                    'email' => $r['email'] ?? '',
                    'packageName' => $r['package_name'],
                    'message' => $r['message'] ?? '',
                    'source' => $r['source'],
                    'createdAt' => $r['created_at'],
                ];
            }, $pdo->query("SELECT * FROM `tp_inquiries` ORDER BY `created_at` DESC LIMIT 100")->fetchAll());

            $notifications = array_map(function ($r) {
                return [
                    'id' => $r['id'],
                    'userId' => $r['user_id'],
                    'title' => $r['title'],
                    'message' => $r['message'],
                    'read' => (bool)$r['is_read'],
                    'createdAt' => $r['created_at'],
                ];
            }, $pdo->query("SELECT * FROM `tp_notifications` ORDER BY `created_at` DESC LIMIT 100")->fetchAll());
        } elseif ($role === 'operator') {
            $bStmt = $pdo->prepare(
                "SELECT * FROM `tp_bookings` WHERE `operator_id` = ? OR `operator_id` IS NULL ORDER BY `created_at` DESC"
            );
            $bStmt->execute([$uid]);
            $bookings = array_map('tp_format_booking', $bStmt->fetchAll());
            $tripReports = array_map(function ($r) {
                return [
                    'id' => $r['id'],
                    'scheduleId' => $r['schedule_id'],
                    'packageName' => $r['package_name'],
                    'departureDate' => $r['departure_date'],
                    'totalGuests' => (int)$r['total_guests'],
                    'tripStatus' => $r['trip_status'],
                    'operatorName' => $r['operator_name'],
                    'summary' => $r['summary'],
                    'createdAt' => $r['created_at'],
                ];
            }, $pdo->query("SELECT * FROM `tp_trip_reports` ORDER BY `created_at` DESC")->fetchAll());
        } elseif ($role === 'partner') {
            $bStmt = $pdo->prepare(
                "SELECT * FROM `tp_bookings` WHERE `partner_id` = ? OR `user_id` = ? ORDER BY `created_at` DESC"
            );
            $bStmt->execute([$uid, $uid]);
            $bookings = array_map('tp_format_booking', $bStmt->fetchAll());

            $cStmt = $pdo->prepare("SELECT * FROM `tp_commissions` WHERE `partner_id` = ? ORDER BY `created_at` DESC");
            $cStmt->execute([$uid]);
            $commissions = array_map(function ($r) {
                $item = [
                    'id' => $r['id'],
                    'partnerId' => $r['partner_id'],
                    'partnerName' => $r['partner_name'],
                    'bookingId' => $r['booking_id'],
                    'bookingCode' => $r['booking_code'],
                    'packageName' => $r['package_name'],
                    'nominalIdr' => (int)$r['nominal_idr'],
                    'status' => $r['status'],
                    'createdAt' => $r['created_at'],
                ];
                if (!empty($r['paid_at'])) $item['paidAt'] = $r['paid_at'];
                return $item;
            }, $cStmt->fetchAll());
        } else {
            $bStmt = $pdo->prepare(
                "SELECT * FROM `tp_bookings` WHERE `user_id` = ? OR LOWER(`guest_email`) = LOWER(?) ORDER BY `created_at` DESC"
            );
            $bStmt->execute([$uid, $authUser['email']]);
            $bookings = array_map('tp_format_booking', $bStmt->fetchAll());

            $nStmt = $pdo->prepare("SELECT * FROM `tp_notifications` WHERE `user_id` = ? ORDER BY `created_at` DESC");
            $nStmt->execute([$uid]);
            $notifications = array_map(function ($r) {
                return [
                    'id' => $r['id'],
                    'userId' => $r['user_id'],
                    'title' => $r['title'],
                    'message' => $r['message'],
                    'read' => (bool)$r['is_read'],
                    'createdAt' => $r['created_at'],
                ];
            }, $nStmt->fetchAll());
        }
    }

    return [
        'settings' => $settings,
        'destinations' => $destinations,
        'packages' => $packages,
        'bookings' => $bookings,
        'payments' => $payments,
        'commissions' => $commissions,
        'expenses' => $expenses,
        'gallery' => $gallery,
        'testimonials' => $testimonials,
        'tripReports' => $tripReports,
        'notifications' => $notifications,
        'activityLogs' => $activityLogs,
        'users' => $users,
        'inquiries' => $inquiries,
    ];
}

$action = (string)($_GET['action'] ?? 'status');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$body = $method === 'POST' ? tp_read_json_body() : [];

if ($action === 'status') {
    $cfg = tp_get_config();
    if (!$cfg) {
        tp_json(200, [
            'ok' => true,
            'mode' => 'mysql',
            'configured' => false,
            'hasAdminPassword' => false,
        ]);
    }
    try {
        $pdo = tp_connect($cfg);
        tp_ensure_schema($pdo);
        tp_seed_if_empty($pdo);
        $hasAdminPw = (int)$pdo->query(
            "SELECT COUNT(*) FROM `tp_users` WHERE `role` = 'admin' AND `password_hash` IS NOT NULL AND `password_hash` != ''"
        )->fetchColumn() > 0;
        tp_json(200, [
            'ok' => true,
            'mode' => 'mysql',
            'configured' => true,
            'hasAdminPassword' => $hasAdminPw,
        ]);
    } catch (Throwable $e) {
        tp_json(200, [
            'ok' => true,
            'mode' => 'mysql',
            'configured' => true,
            'hasAdminPassword' => false,
            'dbError' => 'Koneksi database MySQL belum siap. Periksa konfigurasi DB cPanel.',
        ]);
    }
}

if ($action === 'setup_install' && $method === 'POST') {
    if (tp_get_config() !== null) {
        tp_json(403, ['ok' => false, 'error' => 'Database cPanel sudah terkonfigurasi.']);
    }
    $dbHost = trim((string)($body['dbHost'] ?? 'localhost')) ?: 'localhost';
    $dbPort = trim((string)($body['dbPort'] ?? '3306')) ?: '3306';
    $dbName = trim((string)($body['dbName'] ?? ''));
    $dbUser = trim((string)($body['dbUser'] ?? ''));
    $dbPass = (string)($body['dbPass'] ?? '');
    $adminName = trim((string)($body['adminName'] ?? 'Admin Travelerspapua')) ?: 'Admin Travelerspapua';
    $adminEmail = strtolower(trim((string)($body['adminEmail'] ?? '')));
    $adminPassword = (string)($body['adminPassword'] ?? '');

    if ($dbName === '' || $dbUser === '' || $adminEmail === '' || strlen($adminPassword) < 6) {
        tp_json(400, ['ok' => false, 'error' => 'Lengkapi nama database, user DB, email admin, dan password minimal 6 karakter.']);
    }

    $cfg = [
        'db_host' => $dbHost,
        'db_port' => $dbPort,
        'db_name' => $dbName,
        'db_user' => $dbUser,
        'db_pass' => $dbPass,
        'db_charset' => 'utf8mb4',
    ];

    try {
        $pdo = tp_connect($cfg);
        tp_ensure_schema($pdo);
        tp_seed_if_empty($pdo);

        $hash = password_hash($adminPassword, PASSWORD_DEFAULT);
        $adminStmt = $pdo->prepare("SELECT `id` FROM `tp_users` WHERE `role` = 'admin' LIMIT 1");
        $adminStmt->execute();
        $existingAdmin = $adminStmt->fetch();

        if ($existingAdmin) {
            $adminId = $existingAdmin['id'];
            $upd = $pdo->prepare("UPDATE `tp_users` SET `name` = ?, `email` = ?, `password_hash` = ? WHERE `id` = ?");
            $upd->execute([$adminName, $adminEmail, $hash, $adminId]);
        } else {
            $adminId = 'u-admin-1';
            $ins = $pdo->prepare(
                "INSERT INTO `tp_users` (`id`, `name`, `email`, `phone`, `role`, `password_hash`) VALUES (?, ?, ?, '+62 811-4800-888', 'admin', ?)"
            );
            $ins->execute([$adminId, $adminName, $adminEmail, $hash]);
        }

        $exported = "<?php\nreturn " . var_export($cfg, true) . ";\n";
        if (file_put_contents(tp_config_path(), $exported, LOCK_EX) === false) {
            tp_json(500, ['ok' => false, 'error' => 'Gagal menyimpan api/config.local.php. Periksa izin folder api/.']);
        }

        $token = tp_issue_session($pdo, $adminId, 'admin');
        $userRow = $pdo->prepare("SELECT `id`, `name`, `email`, `phone`, `role`, `organization` FROM `tp_users` WHERE `id` = ?");
        $userRow->execute([$adminId]);
        tp_append_log($pdo, $adminName, 'admin', 'Instalasi otomatis database MySQL cPanel selesai');

        tp_json(200, [
            'ok' => true,
            'token' => $token,
            'user' => tp_format_user($userRow->fetch()),
        ]);
    } catch (Throwable $e) {
        tp_json(400, ['ok' => false, 'error' => 'Koneksi MySQL gagal. Pastikan database, user, dan hak akses All Privileges sudah dibuat di cPanel.']);
    }
}

$cfg = tp_get_config();
if (!$cfg) {
    tp_json(503, ['ok' => false, 'error' => 'Database MySQL belum dikonfigurasi.']);
}

try {
    $pdo = tp_connect($cfg);
    tp_ensure_schema($pdo);
    tp_seed_if_empty($pdo);
} catch (Throwable $e) {
    tp_json(500, ['ok' => false, 'error' => 'Gagal terhubung ke MySQL cPanel.']);
}

if ($action === 'claim_admin' && $method === 'POST') {
    $adminEmail = strtolower(trim((string)($body['adminEmail'] ?? '')));
    $adminPassword = (string)($body['adminPassword'] ?? '');
    $adminName = trim((string)($body['adminName'] ?? 'Admin Travelerspapua')) ?: 'Admin Travelerspapua';

    if ($adminEmail === '' || strlen($adminPassword) < 6) {
        tp_json(400, ['ok' => false, 'error' => 'Email admin dan password minimal 6 karakter wajib diisi.']);
    }

    $pdo->beginTransaction();
    try {
        $claimed = (int)$pdo->query(
            "SELECT COUNT(*) FROM `tp_users` WHERE `role` = 'admin' AND `password_hash` IS NOT NULL AND `password_hash` != '' FOR UPDATE"
        )->fetchColumn();
        if ($claimed > 0) {
            $pdo->rollBack();
            tp_json(403, ['ok' => false, 'error' => 'Password admin sudah pernah diatur. Silakan login.']);
        }
        $row = $pdo->query("SELECT `id` FROM `tp_users` WHERE `role` = 'admin' LIMIT 1 FOR UPDATE")->fetch();
        $hash = password_hash($adminPassword, PASSWORD_DEFAULT);
        if ($row) {
            $adminId = $row['id'];
            $pdo->prepare("UPDATE `tp_users` SET `name` = ?, `email` = ?, `password_hash` = ? WHERE `id` = ?")
                ->execute([$adminName, $adminEmail, $hash, $adminId]);
        } else {
            $adminId = 'u-admin-1';
            $pdo->prepare("INSERT INTO `tp_users` (`id`, `name`, `email`, `phone`, `role`, `password_hash`) VALUES (?, ?, ?, '+62 811-4800-888', 'admin', ?)")
                ->execute([$adminId, $adminName, $adminEmail, $hash]);
        }
        $pdo->commit();

        $token = tp_issue_session($pdo, $adminId, 'admin');
        $uStmt = $pdo->prepare("SELECT `id`, `name`, `email`, `phone`, `role`, `organization` FROM `tp_users` WHERE `id` = ?");
        $uStmt->execute([$adminId]);
        tp_json(200, ['ok' => true, 'token' => $token, 'user' => tp_format_user($uStmt->fetch())]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        tp_json(500, ['ok' => false, 'error' => 'Gagal mengatur password admin.']);
    }
}

if ($action === 'bootstrap' && $method === 'GET') {
    $auth = tp_auth_user($pdo);
    tp_json(200, [
        'ok' => true,
        'user' => $auth ? tp_format_user($auth) : null,
        'db' => tp_fetch_bootstrap($pdo, $auth),
    ]);
}

if ($action === 'login' && $method === 'POST') {
    $identifier = trim((string)($body['identifier'] ?? ''));
    $password = (string)($body['password'] ?? '');
    if ($identifier === '' || $password === '') {
        tp_json(400, ['ok' => false, 'error' => 'Email/WhatsApp dan password wajib diisi.']);
    }
    $digits = preg_replace('/\D+/', '', $identifier);
    $stmt = $pdo->prepare("SELECT * FROM `tp_users` WHERE LOWER(`email`) = LOWER(?) LIMIT 1");
    $stmt->execute([$identifier]);
    $user = $stmt->fetch();

    if (!$user && strlen($digits) >= 6) {
        $all = $pdo->query("SELECT * FROM `tp_users`")->fetchAll();
        foreach ($all as $cand) {
            if (preg_replace('/\D+/', '', (string)$cand['phone']) === $digits) {
                $user = $cand;
                break;
            }
        }
    }

    if (!$user || empty($user['password_hash']) || !password_verify($password, (string)$user['password_hash'])) {
        tp_json(401, ['ok' => false, 'error' => 'Email/WhatsApp atau password salah.']);
    }

    $token = tp_issue_session($pdo, $user['id'], $user['role']);
    tp_json(200, [
        'ok' => true,
        'token' => $token,
        'user' => tp_format_user($user),
    ]);
}

if ($action === 'register' && $method === 'POST') {
    $name = trim((string)($body['name'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $phone = trim((string)($body['phone'] ?? ''));
    $password = (string)($body['password'] ?? '');
    $role = ($body['role'] ?? '') === 'partner' ? 'partner' : 'guest';
    $org = $role === 'partner' ? trim((string)($body['organization'] ?? '')) : null;

    if ($name === '' || ($email === '' && $phone === '') || strlen($password) < 6) {
        tp_json(400, ['ok' => false, 'error' => 'Nama, kontak, dan password minimal 6 karakter wajib diisi.']);
    }
    if ($email === '') {
        $digits = preg_replace('/\D+/', '', $phone) ?: (string)time();
        $email = $digits . '@tamu.travelerspapua.com';
    }
    if ($phone === '') {
        $phone = '+62 812 0000 0000';
    }

    $chk = $pdo->prepare("SELECT COUNT(*) FROM `tp_users` WHERE LOWER(`email`) = LOWER(?)");
    $chk->execute([$email]);
    if ((int)$chk->fetchColumn() > 0) {
        tp_json(409, ['ok' => false, 'error' => 'Email sudah terdaftar. Silakan login.']);
    }

    $id = tp_uid('u-' . $role);
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $ins = $pdo->prepare(
        "INSERT INTO `tp_users` (`id`, `name`, `email`, `phone`, `role`, `organization`, `password_hash`)
         VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    $ins->execute([$id, $name, $email, $phone, $role, $org ?: null, $hash]);
    tp_append_log($pdo, $name, $role, "Mendaftar akun baru ({$role})");

    $token = tp_issue_session($pdo, $id, $role);
    $u = ['id' => $id, 'name' => $name, 'email' => $email, 'phone' => $phone, 'role' => $role];
    if ($org) $u['organization'] = $org;

    tp_json(200, ['ok' => true, 'token' => $token, 'user' => $u]);
}

if ($action === 'logout' && $method === 'POST') {
    $token = tp_get_bearer_token();
    if ($token) {
        $pdo->prepare("DELETE FROM `tp_sessions` WHERE `token_hash` = ?")->execute([hash('sha256', $token)]);
    }
    tp_json(200, ['ok' => true]);
}

if ($action === 'create_inquiry' && $method === 'POST') {
    $name = trim((string)($body['name'] ?? ''));
    $phone = trim((string)($body['phone'] ?? ''));
    $email = trim((string)($body['email'] ?? ''));
    $packageName = trim((string)($body['packageName'] ?? 'Konsultasi Raja Ampat'));
    $message = trim((string)($body['message'] ?? ''));
    $source = ($body['source'] ?? '') === 'contact' ? 'contact' : 'inquiry';
    $refCode = trim((string)($body['refCode'] ?? '')) ?: tp_gen_booking_code();

    if ($name === '' || strlen(preg_replace('/\D+/', '', $phone)) < 7) {
        tp_json(400, ['ok' => false, 'error' => 'Nama dan nomor telepon/WhatsApp valid wajib diisi.']);
    }

    $id = tp_uid('inq');
    $now = gmdate('c');
    $pdo->prepare(
        "INSERT INTO `tp_inquiries` (`id`, `ref_code`, `name`, `phone`, `email`, `package_name`, `message`, `source`, `created_at`)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )->execute([$id, $refCode, $name, $phone, $email ?: null, $packageName, $message ?: null, $source, $now]);

    tp_append_log($pdo, $name, 'guest', "Mengirim pesan/konsultasi ({$refCode}): {$packageName}");
    tp_json(200, ['ok' => true, 'refCode' => $refCode]);
}

if ($action === 'create_booking' && $method === 'POST') {
    $auth = tp_auth_user($pdo);
    $pkgId = trim((string)($body['packageId'] ?? ''));
    $scheduleId = trim((string)($body['scheduleId'] ?? ''));
    $paxCount = max(1, (int)($body['paxCount'] ?? 1));
    $guestName = trim((string)($body['guestName'] ?? ''));
    $guestPhone = trim((string)($body['guestPhone'] ?? ''));
    $guestEmail = trim((string)($body['guestEmail'] ?? '')) ?: 'tamu@travelerspapua.com';
    $guestDoc = trim((string)($body['guestDocumentName'] ?? '')) ?: null;
    $notes = trim((string)($body['notes'] ?? '')) ?: null;

    if ($pkgId === '' || $scheduleId === '' || $guestName === '' || $guestPhone === '') {
        tp_json(400, ['ok' => false, 'error' => 'Data booking belum lengkap.']);
    }

    $pdo->beginTransaction();
    try {
        $pStmt = $pdo->prepare("SELECT * FROM `tp_packages` WHERE `id` = ? FOR UPDATE");
        $pStmt->execute([$pkgId]);
        $pkg = $pStmt->fetch();
        if (!$pkg) {
            $pdo->rollBack();
            tp_json(404, ['ok' => false, 'error' => 'Paket trip tidak ditemukan.']);
        }

        $schedules = json_decode($pkg['schedules_json'], true) ?: [];
        $schIdx = -1;
        foreach ($schedules as $idx => $s) {
            if (($s['id'] ?? '') === $scheduleId) {
                $schIdx = $idx;
                break;
            }
        }
        if ($schIdx === -1) {
            $pdo->rollBack();
            tp_json(404, ['ok' => false, 'error' => 'Jadwal keberangkatan tidak ditemukan.']);
        }

        $targetSch = $schedules[$schIdx];
        $remaining = (int)$targetSch['maxCapacity'] - (int)$targetSch['bookedPax'];
        if ($remaining < $paxCount) {
            $pdo->rollBack();
            tp_json(409, ['ok' => false, 'error' => 'Kuota kursi tidak mencukupi (tersisa ' . max(0, $remaining) . ' kursi).']);
        }

        $newBooked = (int)$targetSch['bookedPax'] + $paxCount;
        $schedules[$schIdx]['bookedPax'] = $newBooked;
        $schedules[$schIdx]['status'] = $newBooked >= (int)$targetSch['maxCapacity'] ? 'Full' : 'Open';

        $pdo->prepare("UPDATE `tp_packages` SET `schedules_json` = ? WHERE `id` = ?")
            ->execute([json_encode($schedules, JSON_UNESCAPED_UNICODE), $pkgId]);

        $settingsRow = $pdo->query("SELECT `data_json` FROM `tp_settings` WHERE `id` = 1 LIMIT 1")->fetch();
        $settings = $settingsRow ? (json_decode($settingsRow['data_json'], true) ?: []) : [];
        $dpPct = (int)($settings['defaultDpPercent'] ?? 30);

        $totalAmount = ($pkg['price_unit'] === 'pax')
            ? (int)$pkg['price_idr'] * $paxCount
            : (int)$pkg['price_idr'];
        $dpAmount = (int)round(($totalAmount * $dpPct) / 100);

        $bkId = tp_uid('bk');
        $bkCode = tp_gen_booking_code();
        $now = gmdate('c');
        $userId = $auth ? $auth['id'] : 'u-guest-1';
        $partnerId = ($auth && $auth['role'] === 'partner') ? $auth['id'] : null;
        $operatorId = $targetSch['operatorId'] ?? 'u-op-1';

        $pdo->prepare(
            "INSERT INTO `tp_bookings`
             (`id`, `booking_code`, `package_id`, `schedule_id`, `destination_id`, `user_id`, `partner_id`, `operator_id`, `guest_name`, `guest_phone`, `guest_email`, `guest_document_name`, `departure_date`, `pax_count`, `total_amount_idr`, `dp_amount_idr`, `paid_amount_idr`, `booking_status`, `payment_status`, `notes`, `created_at`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'Confirmed', 'Unpaid', ?, ?)"
        )->execute([
            $bkId,
            $bkCode,
            $pkg['id'],
            $scheduleId,
            $pkg['destination_id'],
            $userId,
            $partnerId,
            $operatorId,
            $guestName,
            $guestPhone,
            $guestEmail,
            $guestDoc,
            $targetSch['departureDate'],
            $paxCount,
            $totalAmount,
            $dpAmount,
            $notes,
            $now,
        ]);

        if ($partnerId) {
            $pdo->prepare(
                "INSERT INTO `tp_commissions`
                 (`id`, `partner_id`, `partner_name`, `booking_id`, `booking_code`, `package_name`, `nominal_idr`, `status`, `created_at`)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)"
            )->execute([
                tp_uid('com'),
                $partnerId,
                $auth['name'],
                $bkId,
                $bkCode,
                $pkg['name'],
                (int)$pkg['partner_commission_idr'],
                $now,
            ]);
        }

        $pdo->prepare(
            "INSERT INTO `tp_notifications` (`id`, `user_id`, `title`, `message`, `is_read`, `created_at`)
             VALUES (?, ?, ?, ?, 0, ?)"
        )->execute([
            tp_uid('notif'),
            $userId,
            "Booking {$bkCode} Dikonfirmasi",
            "Kursi untuk {$pkg['name']} ({$targetSch['departureDate']}) telah diamankan. Silakan unggah bukti pembayaran DP/Pelunasan.",
            $now,
        ]);

        tp_append_log($pdo, $guestName, $auth['role'] ?? 'guest', "Membuat booking {$bkCode} ({$pkg['name']}, {$paxCount} pax)");
        $pdo->commit();

        $bkRow = $pdo->prepare("SELECT * FROM `tp_bookings` WHERE `id` = ?");
        $bkRow->execute([$bkId]);
        tp_json(200, ['ok' => true, 'booking' => tp_format_booking($bkRow->fetch())]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        tp_json(500, ['ok' => false, 'error' => 'Gagal memproses booking ke MySQL.']);
    }
}

if ($action === 'submit_payment_proof' && $method === 'POST') {
    $auth = tp_require_auth($pdo);
    $bookingId = trim((string)($body['bookingId'] ?? ''));
    $paymentType = ($body['paymentType'] ?? '') === 'Pelunasan' ? 'Pelunasan' : 'DP';
    $amountIdr = max(1, (int)($body['amountIdr'] ?? 0));
    $bankName = trim((string)($body['bankName'] ?? '')) ?: 'Transfer Bank';
    $senderName = trim((string)($body['senderName'] ?? '')) ?: $auth['name'];
    $proofFileName = trim((string)($body['proofFileName'] ?? ''));

    if ($bookingId === '' || $amountIdr <= 0 || $proofFileName === '') {
        tp_json(400, ['ok' => false, 'error' => 'Data bukti pembayaran belum lengkap.']);
    }

    $bStmt = $pdo->prepare("SELECT * FROM `tp_bookings` WHERE `id` = ?");
    $bStmt->execute([$bookingId]);
    $bk = $bStmt->fetch();
    if (!$bk) {
        tp_json(404, ['ok' => false, 'error' => 'Booking tidak ditemukan.']);
    }

    $isOwner = $bk['user_id'] === $auth['id']
        || strtolower((string)$bk['guest_email']) === strtolower((string)$auth['email'])
        || $bk['partner_id'] === $auth['id'];
    if ($auth['role'] !== 'admin' && !$isOwner) {
        tp_json(403, ['ok' => false, 'error' => 'Anda tidak memiliki akses ke booking ini.']);
    }

    $pdo->prepare(
        "INSERT INTO `tp_payments`
         (`id`, `booking_id`, `booking_code`, `payment_type`, `amount_idr`, `bank_name`, `sender_name`, `proof_file_name`, `verified`, `created_at`)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)"
    )->execute([
        tp_uid('pay'),
        $bk['id'],
        $bk['booking_code'],
        $paymentType,
        $amountIdr,
        $bankName,
        $senderName,
        $proofFileName,
        gmdate('c'),
    ]);

    tp_append_log($pdo, $auth['name'], $auth['role'], "Mengunggah bukti {$paymentType} untuk {$bk['booking_code']} ({$proofFileName})");
    tp_json(200, ['ok' => true]);
}

if ($action === 'submit_trip_report' && $method === 'POST') {
    $auth = tp_require_auth($pdo);
    if (!in_array($auth['role'], ['operator', 'admin'], true)) {
        tp_json(403, ['ok' => false, 'error' => 'Hanya Operator atau Admin yang dapat mengirim laporan trip.']);
    }
    $scheduleId = trim((string)($body['scheduleId'] ?? ''));
    $packageName = trim((string)($body['packageName'] ?? ''));
    $departureDate = trim((string)($body['departureDate'] ?? ''));
    $totalGuests = max(0, (int)($body['totalGuests'] ?? 0));
    $status = in_array($body['tripStatus'] ?? '', ['Terjadwal', 'Berjalan', 'Selesai'], true)
        ? $body['tripStatus']
        : 'Berjalan';
    $summary = trim((string)($body['summary'] ?? ''));

    if ($scheduleId === '' || $packageName === '' || $summary === '') {
        tp_json(400, ['ok' => false, 'error' => 'Ringkasan laporan perjalanan wajib diisi.']);
    }

    $pdo->prepare(
        "INSERT INTO `tp_trip_reports`
         (`id`, `schedule_id`, `package_name`, `departure_date`, `total_guests`, `trip_status`, `operator_name`, `summary`, `created_at`)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )->execute([
        tp_uid('rep'),
        $scheduleId,
        $packageName,
        $departureDate,
        $totalGuests,
        $status,
        $auth['name'],
        $summary,
        gmdate('c'),
    ]);

    tp_append_log($pdo, $auth['name'], $auth['role'], "Mengirim laporan perjalanan {$packageName} ({$status})");
    tp_json(200, ['ok' => true]);
}

// ============================================================
// ADMIN-ONLY ENDPOINTS
// ============================================================
$admin = tp_require_admin($pdo);

switch ($action) {
    case 'verify_payment':
        $paymentId = trim((string)($body['paymentId'] ?? ''));
        $pdo->beginTransaction();
        $pStmt = $pdo->prepare("SELECT * FROM `tp_payments` WHERE `id` = ? FOR UPDATE");
        $pStmt->execute([$paymentId]);
        $pay = $pStmt->fetch();
        if ($pay && !(int)$pay['verified']) {
            $pdo->prepare("UPDATE `tp_payments` SET `verified` = 1, `verified_by` = ? WHERE `id` = ?")
                ->execute([$admin['name'], $paymentId]);
            $bStmt = $pdo->prepare("SELECT * FROM `tp_bookings` WHERE `id` = ? FOR UPDATE");
            $bStmt->execute([$pay['booking_id']]);
            $bk = $bStmt->fetch();
            if ($bk) {
                $newPaid = (int)$bk['paid_amount_idr'] + (int)$pay['amount_idr'];
                $nextPayStatus = $newPaid >= (int)$bk['total_amount_idr'] ? 'Paid' : ($newPaid > 0 ? 'DP' : 'Unpaid');
                $pdo->prepare("UPDATE `tp_bookings` SET `paid_amount_idr` = ?, `payment_status` = ? WHERE `id` = ?")
                    ->execute([$newPaid, $nextPayStatus, $bk['id']]);
                $pdo->prepare(
                    "INSERT INTO `tp_notifications` (`id`, `user_id`, `title`, `message`, `is_read`, `created_at`) VALUES (?, ?, ?, ?, 0, ?)"
                )->execute([
                    tp_uid('notif'),
                    $bk['user_id'],
                    "Pembayaran {$pay['booking_code']} Diverifikasi",
                    "Admin telah memverifikasi transfer {$pay['payment_type']} sebesar Rp " . number_format((int)$pay['amount_idr'], 0, ',', '.') . '.',
                    gmdate('c'),
                ]);
            }
            tp_append_log($pdo, $admin['name'], 'admin', "Memverifikasi pembayaran {$pay['payment_type']} untuk {$pay['booking_code']}");
        }
        $pdo->commit();
        tp_json(200, ['ok' => true]);

    case 'delete_payment':
        $paymentId = trim((string)($body['paymentId'] ?? ''));
        $pdo->prepare("DELETE FROM `tp_payments` WHERE `id` = ?")->execute([$paymentId]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menghapus catatan pembayaran {$paymentId}");
        tp_json(200, ['ok' => true]);

    case 'update_booking':
        $bookingId = trim((string)($body['bookingId'] ?? ''));
        $bookingStatus = $body['bookingStatus'] ?? null;
        $paymentStatus = $body['paymentStatus'] ?? null;

        $pdo->beginTransaction();
        $bStmt = $pdo->prepare("SELECT * FROM `tp_bookings` WHERE `id` = ? FOR UPDATE");
        $bStmt->execute([$bookingId]);
        $bk = $bStmt->fetch();
        if ($bk) {
            $wasCancelled = $bk['booking_status'] === 'Cancelled';
            $nextBookingStatus = in_array($bookingStatus, ['Pending', 'Confirmed', 'Completed', 'Cancelled'], true)
                ? $bookingStatus
                : $bk['booking_status'];
            $willCancel = $nextBookingStatus === 'Cancelled';

            if ($wasCancelled !== $willCancel) {
                $pStmt = $pdo->prepare("SELECT `schedules_json` FROM `tp_packages` WHERE `id` = ? FOR UPDATE");
                $pStmt->execute([$bk['package_id']]);
                $pkg = $pStmt->fetch();
                if ($pkg) {
                    $delta = $willCancel ? -(int)$bk['pax_count'] : (int)$bk['pax_count'];
                    $schedules = json_decode($pkg['schedules_json'], true) ?: [];
                    foreach ($schedules as &$s) {
                        if (($s['id'] ?? '') === $bk['schedule_id']) {
                            $nextBooked = min((int)$s['maxCapacity'], max(0, (int)$s['bookedPax'] + $delta));
                            $s['bookedPax'] = $nextBooked;
                            $s['status'] = $nextBooked >= (int)$s['maxCapacity'] ? 'Full' : 'Open';
                        }
                    }
                    unset($s);
                    $pdo->prepare("UPDATE `tp_packages` SET `schedules_json` = ? WHERE `id` = ?")
                        ->execute([json_encode($schedules, JSON_UNESCAPED_UNICODE), $bk['package_id']]);
                }
            }

            $nextPayStatus = in_array($paymentStatus, ['Unpaid', 'DP', 'Paid', 'Refund'], true)
                ? $paymentStatus
                : $bk['payment_status'];
            $nextPaid = (int)$bk['paid_amount_idr'];
            if ($paymentStatus === 'Paid') $nextPaid = (int)$bk['total_amount_idr'];
            elseif ($paymentStatus === 'Unpaid' || $paymentStatus === 'Refund') $nextPaid = 0;
            elseif ($paymentStatus === 'DP' && $nextPaid === 0) $nextPaid = (int)$bk['dp_amount_idr'];

            $pdo->prepare("UPDATE `tp_bookings` SET `booking_status` = ?, `payment_status` = ?, `paid_amount_idr` = ? WHERE `id` = ?")
                ->execute([$nextBookingStatus, $nextPayStatus, $nextPaid, $bookingId]);
            tp_append_log($pdo, $admin['name'], 'admin', "Memperbarui booking {$bk['booking_code']}");
        }
        $pdo->commit();
        tp_json(200, ['ok' => true]);

    case 'delete_booking':
        $bookingId = trim((string)($body['bookingId'] ?? ''));
        $pdo->beginTransaction();
        $bStmt = $pdo->prepare("SELECT * FROM `tp_bookings` WHERE `id` = ? FOR UPDATE");
        $bStmt->execute([$bookingId]);
        $bk = $bStmt->fetch();
        if ($bk) {
            if ($bk['booking_status'] !== 'Cancelled') {
                $pStmt = $pdo->prepare("SELECT `schedules_json` FROM `tp_packages` WHERE `id` = ? FOR UPDATE");
                $pStmt->execute([$bk['package_id']]);
                $pkg = $pStmt->fetch();
                if ($pkg) {
                    $schedules = json_decode($pkg['schedules_json'], true) ?: [];
                    foreach ($schedules as &$s) {
                        if (($s['id'] ?? '') === $bk['schedule_id']) {
                            $s['bookedPax'] = max(0, (int)$s['bookedPax'] - (int)$bk['pax_count']);
                            $s['status'] = 'Open';
                        }
                    }
                    unset($s);
                    $pdo->prepare("UPDATE `tp_packages` SET `schedules_json` = ? WHERE `id` = ?")
                        ->execute([json_encode($schedules, JSON_UNESCAPED_UNICODE), $bk['package_id']]);
                }
            }
            $pdo->prepare("DELETE FROM `tp_payments` WHERE `booking_id` = ?")->execute([$bookingId]);
            $pdo->prepare("DELETE FROM `tp_commissions` WHERE `booking_id` = ?")->execute([$bookingId]);
            $pdo->prepare("DELETE FROM `tp_bookings` WHERE `id` = ?")->execute([$bookingId]);
            tp_append_log($pdo, $admin['name'], 'admin', "Menghapus booking {$bk['booking_code']}");
        }
        $pdo->commit();
        tp_json(200, ['ok' => true]);

    case 'upsert_package':
        $p = $body['pkg'] ?? [];
        if (empty($p['id']) || empty($p['name'])) {
            tp_json(400, ['ok' => false, 'error' => 'Data paket tidak valid.']);
        }
        $stmt = $pdo->prepare(
            "INSERT INTO `tp_packages`
             (`id`, `destination_id`, `categories_json`, `primary_category`, `name`, `description`, `duration`, `price_idr`, `price_unit`, `max_participants`, `partner_commission_idr`, `image_url`, `image_alt`, `facilities_json`, `included_json`, `excluded_json`, `itinerary_json`, `schedules_json`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               `destination_id` = VALUES(`destination_id`),
               `categories_json` = VALUES(`categories_json`),
               `primary_category` = VALUES(`primary_category`),
               `name` = VALUES(`name`),
               `description` = VALUES(`description`),
               `duration` = VALUES(`duration`),
               `price_idr` = VALUES(`price_idr`),
               `price_unit` = VALUES(`price_unit`),
               `max_participants` = VALUES(`max_participants`),
               `partner_commission_idr` = VALUES(`partner_commission_idr`),
               `image_url` = VALUES(`image_url`),
               `image_alt` = VALUES(`image_alt`),
               `facilities_json` = VALUES(`facilities_json`),
               `included_json` = VALUES(`included_json`),
               `excluded_json` = VALUES(`excluded_json`),
               `itinerary_json` = VALUES(`itinerary_json`),
               `schedules_json` = VALUES(`schedules_json`)"
        );
        $stmt->execute([
            $p['id'],
            $p['destinationId'] ?? 'waigeo',
            json_encode($p['categories'] ?? ['open'], JSON_UNESCAPED_UNICODE),
            $p['primaryCategory'] ?? 'open',
            $p['name'],
            $p['description'] ?? '',
            $p['duration'] ?? '3H2M',
            (int)($p['priceIdr'] ?? 0),
            ($p['priceUnit'] ?? 'pax') === 'paket' ? 'paket' : 'pax',
            max(1, (int)($p['maxParticipants'] ?? 12)),
            max(0, (int)($p['partnerCommissionIdr'] ?? 0)),
            $p['imageUrl'] ?? '',
            $p['imageAlt'] ?? $p['name'],
            json_encode($p['facilities'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($p['included'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($p['excluded'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($p['itinerary'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($p['schedules'] ?? [], JSON_UNESCAPED_UNICODE),
        ]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menyimpan paket trip \"{$p['name']}\"");
        tp_json(200, ['ok' => true]);

    case 'delete_package':
        $packageId = trim((string)($body['packageId'] ?? ''));
        $pdo->prepare("DELETE FROM `tp_packages` WHERE `id` = ?")->execute([$packageId]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menghapus paket trip {$packageId}");
        tp_json(200, ['ok' => true]);

    case 'add_schedule':
        $packageId = trim((string)($body['packageId'] ?? ''));
        $depDate = trim((string)($body['departureDate'] ?? ''));
        $maxCap = max(1, (int)($body['maxCapacity'] ?? 12));
        if ($packageId === '' || $depDate === '') {
            tp_json(400, ['ok' => false, 'error' => 'Paket dan tanggal keberangkatan wajib diisi.']);
        }
        $pdo->beginTransaction();
        $pStmt = $pdo->prepare("SELECT `schedules_json` FROM `tp_packages` WHERE `id` = ? FOR UPDATE");
        $pStmt->execute([$packageId]);
        $pkg = $pStmt->fetch();
        if ($pkg) {
            $schedules = json_decode($pkg['schedules_json'], true) ?: [];
            $schedules[] = [
                'id' => tp_uid('sch'),
                'departureDate' => $depDate,
                'maxCapacity' => $maxCap,
                'bookedPax' => 0,
                'operatorId' => 'u-op-1',
                'status' => 'Open',
            ];
            $pdo->prepare("UPDATE `tp_packages` SET `schedules_json` = ? WHERE `id` = ?")
                ->execute([json_encode($schedules, JSON_UNESCAPED_UNICODE), $packageId]);
            tp_append_log($pdo, $admin['name'], 'admin', "Menambah jadwal {$depDate} untuk paket {$packageId}");
        }
        $pdo->commit();
        tp_json(200, ['ok' => true]);

    case 'delete_schedule':
        $packageId = trim((string)($body['packageId'] ?? ''));
        $scheduleId = trim((string)($body['scheduleId'] ?? ''));
        $pdo->beginTransaction();
        $pStmt = $pdo->prepare("SELECT `schedules_json` FROM `tp_packages` WHERE `id` = ? FOR UPDATE");
        $pStmt->execute([$packageId]);
        $pkg = $pStmt->fetch();
        if ($pkg) {
            $schedules = array_values(array_filter(
                json_decode($pkg['schedules_json'], true) ?: [],
                fn($s) => ($s['id'] ?? '') !== $scheduleId
            ));
            $pdo->prepare("UPDATE `tp_packages` SET `schedules_json` = ? WHERE `id` = ?")
                ->execute([json_encode($schedules, JSON_UNESCAPED_UNICODE), $packageId]);
            tp_append_log($pdo, $admin['name'], 'admin', "Menghapus jadwal {$scheduleId} pada paket {$packageId}");
        }
        $pdo->commit();
        tp_json(200, ['ok' => true]);

    case 'upsert_destination':
        $d = $body['dest'] ?? [];
        if (empty($d['id']) || empty($d['name'])) {
            tp_json(400, ['ok' => false, 'error' => 'Data destinasi tidak valid.']);
        }
        $pdo->prepare(
            "INSERT INTO `tp_destinations`
             (`id`, `name`, `subtitle`, `description`, `hero_image`, `gallery_json`, `attractions_json`, `activities_json`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               `name` = VALUES(`name`),
               `subtitle` = VALUES(`subtitle`),
               `description` = VALUES(`description`),
               `hero_image` = VALUES(`hero_image`),
               `gallery_json` = VALUES(`gallery_json`),
               `attractions_json` = VALUES(`attractions_json`),
               `activities_json` = VALUES(`activities_json`)"
        )->execute([
            $d['id'],
            $d['name'],
            $d['subtitle'] ?? '',
            $d['description'] ?? '',
            $d['heroImage'] ?? '',
            json_encode($d['gallery'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($d['attractions'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($d['activities'] ?? [], JSON_UNESCAPED_UNICODE),
        ]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menyimpan destinasi \"{$d['name']}\"");
        tp_json(200, ['ok' => true]);

    case 'delete_destination':
        $destId = trim((string)($body['destId'] ?? ''));
        $pdo->prepare("DELETE FROM `tp_destinations` WHERE `id` = ?")->execute([$destId]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menghapus destinasi {$destId}");
        tp_json(200, ['ok' => true]);

    case 'upsert_gallery':
        $g = $body['item'] ?? [];
        if (empty($g['id']) || empty($g['title'])) {
            tp_json(400, ['ok' => false, 'error' => 'Data galeri tidak valid.']);
        }
        $pdo->prepare(
            "INSERT INTO `tp_gallery` (`id`, `destination_id`, `category`, `title`, `caption`, `image_url`, `video_url`)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               `destination_id` = VALUES(`destination_id`),
               `category` = VALUES(`category`),
               `title` = VALUES(`title`),
               `caption` = VALUES(`caption`),
               `image_url` = VALUES(`image_url`),
               `video_url` = VALUES(`video_url`)"
        )->execute([
            $g['id'],
            $g['destinationId'] ?? 'waigeo',
            $g['category'] ?? 'destinasi',
            $g['title'],
            $g['caption'] ?? '',
            $g['imageUrl'] ?? '',
            $g['videoUrl'] ?? null,
        ]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menyimpan item galeri \"{$g['title']}\"");
        tp_json(200, ['ok' => true]);

    case 'delete_gallery':
        $itemId = trim((string)($body['itemId'] ?? ''));
        $pdo->prepare("DELETE FROM `tp_gallery` WHERE `id` = ?")->execute([$itemId]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menghapus item galeri {$itemId}");
        tp_json(200, ['ok' => true]);

    case 'upsert_testimonial':
        $t = $body['item'] ?? [];
        if (empty($t['id']) || empty($t['name'])) {
            tp_json(400, ['ok' => false, 'error' => 'Data testimoni tidak valid.']);
        }
        $pdo->prepare(
            "INSERT INTO `tp_testimonials` (`id`, `name`, `origin`, `package_name`, `quote`)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               `name` = VALUES(`name`),
               `origin` = VALUES(`origin`),
               `package_name` = VALUES(`package_name`),
               `quote` = VALUES(`quote`)"
        )->execute([
            $t['id'],
            $t['name'],
            $t['origin'] ?? 'Indonesia',
            $t['packageName'] ?? '',
            $t['quote'] ?? '',
        ]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menyimpan testimoni dari \"{$t['name']}\"");
        tp_json(200, ['ok' => true]);

    case 'delete_testimonial':
        $itemId = trim((string)($body['itemId'] ?? ''));
        $pdo->prepare("DELETE FROM `tp_testimonials` WHERE `id` = ?")->execute([$itemId]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menghapus testimoni {$itemId}");
        tp_json(200, ['ok' => true]);

    case 'upsert_user':
        $u = $body['user'] ?? [];
        if (empty($u['id']) || empty($u['name']) || empty($u['email'])) {
            tp_json(400, ['ok' => false, 'error' => 'Data pengguna tidak lengkap.']);
        }
        $cleanEmail = strtolower(trim((string)$u['email']));
        $dupStmt = $pdo->prepare("SELECT `id` FROM `tp_users` WHERE LOWER(`email`) = LOWER(?) AND `id` != ? LIMIT 1");
        $dupStmt->execute([$cleanEmail, $u['id']]);
        if ($dupStmt->fetch()) {
            tp_json(409, ['ok' => false, 'error' => 'Email sudah terdaftar pada akun lain.']);
        }
        $role = in_array($u['role'] ?? '', ['admin', 'operator', 'partner', 'guest'], true) ? $u['role'] : 'guest';
        $rawPassword = trim((string)($u['password'] ?? ''));
        if ($rawPassword !== '' && strlen($rawPassword) < 6) {
            tp_json(400, ['ok' => false, 'error' => 'Password pengguna minimal 6 karakter.']);
        }
        $pwHash = $rawPassword !== '' ? password_hash($rawPassword, PASSWORD_DEFAULT) : null;
        if ($pwHash !== null) {
            $pdo->prepare(
                "INSERT INTO `tp_users` (`id`, `name`, `email`, `phone`, `role`, `organization`, `password_hash`)
                 VALUES (?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   `name` = VALUES(`name`),
                   `email` = VALUES(`email`),
                   `phone` = VALUES(`phone`),
                   `role` = VALUES(`role`),
                   `organization` = VALUES(`organization`),
                   `password_hash` = VALUES(`password_hash`)"
            )->execute([
                $u['id'],
                $u['name'],
                strtolower(trim((string)$u['email'])),
                $u['phone'] ?? '+62 812 0000 0000',
                $role,
                $u['organization'] ?? null,
                $pwHash,
            ]);
        } else {
            $pdo->prepare(
                "INSERT INTO `tp_users` (`id`, `name`, `email`, `phone`, `role`, `organization`)
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   `name` = VALUES(`name`),
                   `email` = VALUES(`email`),
                   `phone` = VALUES(`phone`),
                   `role` = VALUES(`role`),
                   `organization` = VALUES(`organization`)"
            )->execute([
                $u['id'],
                $u['name'],
                strtolower(trim((string)$u['email'])),
                $u['phone'] ?? '+62 812 0000 0000',
                $role,
                $u['organization'] ?? null,
            ]);
        }
        tp_append_log($pdo, $admin['name'], 'admin', "Memperbarui akun {$u['name']} ({$role})");
        tp_json(200, ['ok' => true]);

    case 'delete_user':
        $userId = trim((string)($body['userId'] ?? ''));
        if ($userId === $admin['id']) {
            tp_json(400, ['ok' => false, 'error' => 'Tidak dapat menghapus akun Admin yang sedang aktif.']);
        }
        $pdo->prepare("DELETE FROM `tp_sessions` WHERE `user_id` = ?")->execute([$userId]);
        $pdo->prepare("DELETE FROM `tp_users` WHERE `id` = ?")->execute([$userId]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menghapus akun pengguna {$userId}");
        tp_json(200, ['ok' => true]);

    case 'update_commission':
        $comId = trim((string)($body['commissionId'] ?? ''));
        $status = $body['status'] ?? null;
        $nominal = $body['nominalIdr'] ?? null;
        $cStmt = $pdo->prepare("SELECT * FROM `tp_commissions` WHERE `id` = ?");
        $cStmt->execute([$comId]);
        $com = $cStmt->fetch();
        if ($com) {
            $nextStatus = in_array($status, ['pending', 'approved', 'paid'], true) ? $status : $com['status'];
            $nextNominal = $nominal !== null ? max(0, (int)$nominal) : (int)$com['nominal_idr'];
            $paidAt = ($nextStatus === 'paid' && empty($com['paid_at'])) ? gmdate('c') : $com['paid_at'];
            $pdo->prepare("UPDATE `tp_commissions` SET `status` = ?, `nominal_idr` = ?, `paid_at` = ? WHERE `id` = ?")
                ->execute([$nextStatus, $nextNominal, $paidAt, $comId]);
            tp_append_log($pdo, $admin['name'], 'admin', "Memperbarui komisi mitra {$comId}");
        }
        tp_json(200, ['ok' => true]);

    case 'delete_commission':
        $comId = trim((string)($body['commissionId'] ?? ''));
        $pdo->prepare("DELETE FROM `tp_commissions` WHERE `id` = ?")->execute([$comId]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menghapus catatan komisi {$comId}");
        tp_json(200, ['ok' => true]);

    case 'add_expense':
        $title = trim((string)($body['title'] ?? ''));
        $cat = trim((string)($body['category'] ?? 'Lainnya'));
        $amount = max(1, (int)($body['amountIdr'] ?? 0));
        $date = trim((string)($body['date'] ?? gmdate('Y-m-d')));
        if ($title === '' || $amount <= 0) {
            tp_json(400, ['ok' => false, 'error' => 'Judul dan nominal pengeluaran wajib diisi.']);
        }
        $pdo->prepare("INSERT INTO `tp_expenses` (`id`, `title`, `category`, `amount_idr`, `date_str`) VALUES (?, ?, ?, ?, ?)")
            ->execute([tp_uid('exp'), $title, $cat, $amount, $date]);
        tp_append_log($pdo, $admin['name'], 'admin', "Mencatat pengeluaran \"{$title}\"");
        tp_json(200, ['ok' => true]);

    case 'delete_expense':
        $expId = trim((string)($body['expenseId'] ?? ''));
        $pdo->prepare("DELETE FROM `tp_expenses` WHERE `id` = ?")->execute([$expId]);
        tp_append_log($pdo, $admin['name'], 'admin', "Menghapus pengeluaran {$expId}");
        tp_json(200, ['ok' => true]);

    case 'update_settings':
        $settings = $body['settings'] ?? [];
        if (!is_array($settings) || empty($settings['brandName'])) {
            tp_json(400, ['ok' => false, 'error' => 'Pengaturan tidak valid.']);
        }
        $pdo->prepare(
            "INSERT INTO `tp_settings` (`id`, `data_json`) VALUES (1, ?)
             ON DUPLICATE KEY UPDATE `data_json` = VALUES(`data_json`)"
        )->execute([json_encode($settings, JSON_UNESCAPED_UNICODE)]);
        tp_append_log($pdo, $admin['name'], 'admin', 'Memperbarui seluruh konfigurasi dan konten website');
        tp_json(200, ['ok' => true]);

    case 'reset_database':
        $aStmt = $pdo->prepare("SELECT * FROM `tp_users` WHERE `id` = ?");
        $aStmt->execute([$admin['id']]);
        $preserveAdmin = $aStmt->fetch() ?: null;
        tp_seed_if_empty($pdo, true, $preserveAdmin);
        tp_append_log($pdo, $admin['name'], 'admin', 'Mereset database ke data awal default');
        tp_json(200, ['ok' => true]);

    default:
        tp_json(404, ['ok' => false, 'error' => 'Endpoint API tidak ditemukan.']);
}
