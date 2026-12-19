<?php
/**
 * Save job application — resume stored on disk + path in MySQL.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed'], 405);
}

$jobId = (int) ($_POST['job_id'] ?? 0);
$fullName = trim((string) ($_POST['full_name'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));
$phone = trim((string) ($_POST['phone'] ?? ''));
$department = trim((string) ($_POST['department'] ?? ''));
$skills = trim((string) ($_POST['skills'] ?? ''));

// Validate branch from DB (same list used everywhere)
$allowedDept = [];
try {
    $rows = db()->query('SELECT name FROM branches')->fetchAll();
    foreach ($rows as $r) {
        $allowedDept[] = (string) $r['name'];
    }
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Branches not configured in database.'], 500);
}

$errors = [];
if ($jobId <= 0) {
    $errors[] = 'Missing job.';
}
if ($fullName === '') {
    $errors[] = 'Name is required.';
}
if (!is_valid_email($email)) {
    $errors[] = 'Valid email required.';
}
if ($phone === '' || strlen($phone) < 6) {
    $errors[] = 'Valid phone required.';
}
if (!in_array($department, $allowedDept, true)) {
    $errors[] = 'Select a valid department.';
}
if ($skills === '') {
    $errors[] = 'Please list skills.';
}

if ($errors !== []) {
    json_response(['success' => false, 'message' => implode(' ', $errors)], 422);
}

if (!isset($_FILES['resume']) || ($_FILES['resume']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
    json_response(['success' => false, 'message' => 'Resume upload is required.'], 422);
}

$upload = save_resume_upload($_FILES['resume'], 'apply_' . $jobId . '_' . preg_replace('/\s+/', '_', strtolower($fullName)));
if (!$upload['ok']) {
    json_response(['success' => false, 'message' => $upload['error'] ?? 'Upload error'], 422);
}

$resumePath = $upload['path'];
$userId = current_user_id();

try {
    $pdo = db();
    $cj = $pdo->prepare('SELECT job_id FROM jobs WHERE job_id = :jid LIMIT 1');
    $cj->execute(['jid' => $jobId]);
    if (!$cj->fetch()) {
        json_response(['success' => false, 'message' => 'Job does not exist.'], 404);
    }

    $sql = '
        INSERT INTO applications (user_id, job_id, full_name, email, phone, department, skills, resume_path)
        VALUES (:uid, :jid, :fn, :em, :ph, :dp, :sk, :rp)';

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'uid' => $userId,
        'jid' => $jobId,
        'fn' => $fullName,
        'em' => $email,
        'ph' => $phone,
        'dp' => $department,
        'sk' => $skills,
        'rp' => $resumePath,
    ]);

    json_response([
        'success' => true,
        'message' => 'Resume Uploaded Successfully',
        'resume_path' => $resumePath,
    ]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to submit application.'], 500);
}
