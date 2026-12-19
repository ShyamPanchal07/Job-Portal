<?php
/**
 * Ends user session.
 */
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$_SESSION = [];
if (session_id() !== '' || isset($_COOKIE[session_name()])) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], !empty($params['secure']), $params['httponly']);
}
session_destroy();

header('Location: ../login.html');
exit;
