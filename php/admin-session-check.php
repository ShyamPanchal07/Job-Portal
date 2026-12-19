<?php
/**
 * Used by admin HTML pages via fetch — redirect client if unauthorized.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if (current_admin_id() === null) {
    json_response(['admin' => false], 401);
}

json_response(['admin' => true, 'username' => $_SESSION['admin_user'] ?? '']);
