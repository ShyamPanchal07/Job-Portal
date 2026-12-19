<?php
/**
 * Handles user registration with validation, password hashing, resume upload.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$fullName = trim((string) ($_POST['full_name'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));
$mobile = trim((string) ($_POST['mobile'] ?? ''));
$password = (string) ($_POST['password'] ?? '');
$confirm = (string) ($_POST['confirm_password'] ?? '');
$department = trim((string) ($_POST['department'] ?? ''));

// Validate branch from DB source of truth
$allowedDepts = [];
try {
    $rows = db()->query('SELECT name FROM branches')->fetchAll();
    foreach ($rows as $r) {
        $allowedDepts[] = (string) $r['name'];
    }
} catch (Throwable $e) {
    // If branches table missing/misconfigured, fail closed.
    json_response(['success' => false, 'message' => 'Branches not configured in database.'], 500);
}

$errors = [];
if ($fullName === '' || strlen($fullName) < 2) {
    $errors[] = 'Please enter a valid full name.';
}
if (!is_valid_email($email)) {
    $errors[] = 'Please enter a valid email address.';
}
if ($mobile === '' || !preg_match('/^[0-9+\-\s]{8,20}$/', $mobile)) {
    $errors[] = 'Please enter a valid mobile number.';
}
if (strlen($password) < 6) {
    $errors[] = 'Password must be at least 6 characters.';
}
if ($password !== $confirm) {
    $errors[] = 'Password confirmation does not match.';
}
if (!in_array($department, $allowedDepts, true)) {
    $errors[] = 'Please select a valid department.';
}

if (!isset($_FILES['resume']) || ($_FILES['resume']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
    $errors[] = 'Resume upload is required.';
}

if ($errors !== []) {
    json_response(['success' => false, 'message' => implode(' ', $errors)], 422);
}

$resumeResult = save_resume_upload($_FILES['resume'], 'reg_' . preg_replace('/\s+/', '_', strtolower($fullName)));

if (!$resumeResult['ok']) {
    json_response(['success' => false, 'message' => $resumeResult['error'] ?? 'Resume error'], 422);
}

$resumeWebPath = $resumeResult['path'];

try {
    $pdo = db();
    $check = $pdo->prepare('SELECT user_id FROM users WHERE email = :email LIMIT 1');
    $check->execute(['email' => $email]);
    if ($check->fetch()) {
        json_response(['success' => false, 'message' => 'An account with this email already exists.'], 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare(
        'INSERT INTO users (full_name, email, mobile, password_hash, department, resume_path)
         VALUES (:fn, :em, :mb, :ph, :dp, :rp)'
    );
    $stmt->execute([
        'fn' => $fullName,
        'em' => $email,
        'mb' => $mobile,
        'ph' => $hash,
        'dp' => $department,
        'rp' => $resumeWebPath,
    ]);

    json_response([
        'success' => true,
        'message' => 'Registered successfully. You can now login.',
        'resume_path' => $resumeWebPath,
    ]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Registration failed. Please try again.'], 500);
}
