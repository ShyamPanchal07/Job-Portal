<?php
/**
 * Contact form handler (AJAX) with validation.
 * Stores nothing by default (safe for demo). You can extend to store/email.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'POST only'], 405);
}

$name = trim((string) ($_POST['name'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));
$subject = trim((string) ($_POST['subject'] ?? ''));
$message = trim((string) ($_POST['message'] ?? ''));

$errors = [];
if ($name === '' || strlen($name) < 2) $errors[] = 'Enter a valid name.';
if (!is_valid_email($email)) $errors[] = 'Enter a valid email.';
if ($subject === '' || strlen($subject) < 3) $errors[] = 'Enter a subject.';
if ($message === '' || strlen($message) < 8) $errors[] = 'Enter a longer message.';

if ($errors) {
    json_response(['success' => false, 'message' => implode(' ', $errors)], 422);
}

json_response(['success' => true, 'message' => 'Thanks! We received your message.']);

