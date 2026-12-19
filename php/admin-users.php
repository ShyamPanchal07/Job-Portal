<?php
/**
 * List registered users (admin panel).
 */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_response(['success' => false, 'message' => 'Only GET'], 405);
}

try {
    $rows = db()
        ->query(
            'SELECT user_id, full_name, email, mobile, department, resume_path, created_at
             FROM users ORDER BY created_at DESC'
        )
        ->fetchAll();
    json_response(['success' => true, 'users' => $rows]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Failed to fetch users'], 500);
}
