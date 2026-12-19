<?php
/**
 * Public branches list (dropdown source of truth).
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_response(['success' => false, 'message' => 'GET only', 'branches' => []], 405);
}

try {
    $rows = db()->query('SELECT name FROM branches ORDER BY name ASC')->fetchAll();
    $branches = array_map(static fn(array $r) => (string) $r['name'], $rows);
    json_response(['success' => true, 'branches' => $branches]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to load branches', 'branches' => []], 500);
}

