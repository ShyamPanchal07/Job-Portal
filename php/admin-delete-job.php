<?php
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'POST only'], 405);
}

$id = (int) ($_POST['job_id'] ?? 0);
if ($id <= 0) {
    json_response(['success' => false, 'message' => 'Invalid job id'], 422);
}

try {
    db()->prepare('DELETE FROM jobs WHERE job_id = :id')->execute(['id' => $id]);
    json_response(['success' => true, 'message' => 'Job deleted.']);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Delete failed'], 500);
}
