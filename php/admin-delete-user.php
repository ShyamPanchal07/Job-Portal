<?php
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'POST only'], 405);
}

$id = (int) ($_POST['user_id'] ?? 0);
if ($id <= 0) {
    json_response(['success' => false, 'message' => 'Invalid user id'], 422);
}

try {
    db()->prepare('DELETE FROM users WHERE user_id = :id')->execute(['id' => $id]);
    json_response(['success' => true, 'message' => 'User removed.']);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Delete failed'], 500);
}
