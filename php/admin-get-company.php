<?php
/** Single company for editing form — admin secured */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

$id = (int) ($_GET['id'] ?? 0);
if ($id <= 0) {
    json_response(['success' => false, 'message' => 'Bad id'], 422);
}

$stmt = db()->prepare('SELECT * FROM companies WHERE company_id = :id LIMIT 1');
$stmt->execute(['id' => $id]);
$row = $stmt->fetch();
if (!$row) {
    json_response(['success' => false, 'message' => 'Not found'], 404);
}
json_response(['success' => true, 'company' => $row]);
