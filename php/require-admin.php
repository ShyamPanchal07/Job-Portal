<?php
/**
 * Include this at top of sensitive admin endpoints.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if (current_admin_id() === null) {
    json_response(['success' => false, 'message' => 'Unauthorized. Admin login required.'], 403);
}
