<?php
/**
 * JSON endpoint: current logged-in user (for SPA-like pages / AJAX).
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if (current_user_id() === null) {
    json_response(['logged_in' => false]);
}

json_response([
    'logged_in' => true,
    'user' => [
        'id'    => $_SESSION['user_id'] ?? null,
        'name'  => $_SESSION['user_name'] ?? '',
        'email' => $_SESSION['user_email'] ?? '',
    ],
]);
