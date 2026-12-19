<?php
/**
 * Admin authentication.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$username = trim((string) ($_POST['username'] ?? ''));
$password = (string) ($_POST['password'] ?? '');

if ($username === '') {
    json_response(['success' => false, 'message' => 'Username required.'], 422);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare(
        'SELECT admin_id, password_hash FROM admins WHERE username = :u LIMIT 1'
    );
    $stmt->execute(['u' => $username]);
    $row = $stmt->fetch();

    if (!$row || !password_verify($password, (string) $row['password_hash'])) {
        json_response(['success' => false, 'message' => 'YOU ARE NOT AN ADMIN'], 401);
    }

    $_SESSION['admin_id'] = (int) $row['admin_id'];
    $_SESSION['admin_user'] = $username;

    json_response([
        'success' => true,
        'message' => 'Welcome admin.',
        'redirect' => 'admin-dashboard.html',
    ]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to authenticate.'], 500);
}
