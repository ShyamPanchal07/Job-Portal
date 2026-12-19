<?php
/**
 * Secure user login via PHP sessions.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$email = trim((string) ($_POST['email'] ?? ''));
$password = (string) ($_POST['password'] ?? '');

if (!is_valid_email($email)) {
    json_response(['success' => false, 'message' => 'Invalid credentials.'], 401);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare(
        'SELECT user_id, full_name, email, password_hash FROM users WHERE email = :email LIMIT 1'
    );
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, (string) $user['password_hash'])) {
        json_response(['success' => false, 'message' => 'Invalid email or password.'], 401);
    }

    $_SESSION['user_id'] = (int) $user['user_id'];
    $_SESSION['user_name'] = (string) $user['full_name'];
    $_SESSION['user_email'] = (string) $user['email'];

    json_response([
        'success' => true,
        'message' => 'Login successful.',
        'redirect' => 'jobs.html',
    ]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Login failed. Try again later.'], 500);
}
