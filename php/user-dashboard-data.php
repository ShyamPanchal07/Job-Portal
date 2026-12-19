<?php
/**
 * Authenticated user's application history joined with jobs/companies.
 */
declare(strict_types=1);

require_once __DIR__ . '/require-user.php';
require_once __DIR__ . '/db.php';

$uid = current_user_id();
if ($uid === null) {
    json_response(['success' => false, 'message' => 'Not authenticated'], 401);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare(
        '
        SELECT 
            a.application_id,
            a.applied_at,
            a.resume_path AS application_resume_path,
            j.job_role,
            j.salary,
            j.department AS job_department,
            c.company_id,
            c.name AS company_name,
            c.location
        FROM applications a
        INNER JOIN jobs j ON j.job_id = a.job_id
        INNER JOIN companies c ON c.company_id = j.company_id
        WHERE a.user_id = :uid
        ORDER BY a.applied_at DESC
    '
    );
    $stmt->execute(['uid' => $uid]);
    $applications = $stmt->fetchAll();

    $upro = $pdo->prepare(
        'SELECT full_name, email, mobile, department, resume_path, created_at FROM users WHERE user_id = :uid'
    );
    $upro->execute(['uid' => $uid]);
    $profile = $upro->fetch() ?: [];

    json_response(['success' => true, 'profile' => $profile, 'applications' => $applications]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Failed to load dashboard'], 500);
}
