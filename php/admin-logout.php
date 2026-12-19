<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

unset($_SESSION['admin_id'], $_SESSION['admin_user']);
header('Location: ../admin-login.html');
exit;
