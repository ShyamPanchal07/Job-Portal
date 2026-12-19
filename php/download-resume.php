<?php
/**
 * Secure resume download for admins — validates session + path ownership in DB row.
 */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/config.php';

$appId = (int) ($_GET['application_id'] ?? 0);
if ($appId <= 0) {
    json_response(['success' => false, 'message' => 'Invalid application'], 422);
}

$stmt = db()->prepare('SELECT resume_path FROM applications WHERE application_id = :aid LIMIT 1');
$stmt->execute(['aid' => $appId]);
$row = $stmt->fetch();
if (!$row || empty($row['resume_path'])) {
    json_response(['success' => false, 'message' => 'Resume not found'], 404);
}

$relative = str_replace(['\\', '..'], '', (string) $row['resume_path']);
if (!str_starts_with($relative, 'uploads/')) {
    json_response(['success' => false, 'message' => 'Invalid file location'], 400);
}

$full = realpath(JOB_PORTAL_ROOT . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relative));
$uploadBase = realpath(UPLOAD_DIR_ABS);

if ($full === false || $uploadBase === false || !str_starts_with($full, $uploadBase) || !is_file($full)) {
    json_response(['success' => false, 'message' => 'File missing'], 404);
}

$filename = basename($full);
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($full) ?: 'application/octet-stream';

header('Content-Type: ' . $mime);
header('Content-Disposition: attachment; filename="' . $filename . '"');
header('Content-Length: ' . (string) filesize($full));
readfile($full);
exit;
