<?php
// Salin file ini menjadi config.local.php di folder public_html/api/
// atau biarkan Setup Wizard otomatis di website membuatnya untuk Anda.
return [
    'db_host' => getenv('TP_DB_HOST') ?: 'localhost',
    'db_port' => getenv('TP_DB_PORT') ?: '3306',
    'db_name' => getenv('TP_DB_NAME') ?: '',
    'db_user' => getenv('TP_DB_USER') ?: '',
    'db_pass' => getenv('TP_DB_PASS') ?: '',
    'db_charset' => 'utf8mb4',
];
