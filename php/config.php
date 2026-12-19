<?php
/**
 * Global configuration — database constants, paths, uploads.
 */
declare(strict_types=1);

ob_start(); // Prevent warnings/notices from breaking JSON output

if (session_status() === PHP_SESSION_NONE) {
    session_start([
        'cookie_httponly' => true,
        'cookie_samesite' => 'Lax',
    ]);
}

define('DB_HOST', 'localhost');
define('DB_NAME', 'job_portal');
define('DB_USER', 'root');
define('DB_PASS', '');

// Absolute path on server for storing uploaded files (resumes etc.)
define('JOB_PORTAL_ROOT', dirname(__DIR__));
define('UPLOAD_DIR_ABS', JOB_PORTAL_ROOT . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR);
// Relative path from browser (site root is /job-portal/)
define('UPLOAD_WEB_PATH', 'uploads/');

// Allowed resume MIME / extensions
define('RESUME_ALLOWED_EXT', ['pdf', 'docx']);
define('RESUME_ALLOWED_MIME', [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
