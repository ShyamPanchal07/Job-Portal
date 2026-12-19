<?php
/**
 * Require logged-in user for API calls.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if (current_user_id() === null) {
    json_response(['success' => false, 'message' => 'Please login to continue.'], 401);
}
