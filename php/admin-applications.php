<?php
/**
 * All applications for manage-applications + admin download links.
 */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

try {
    $rows = db()
        ->query(
            '
        SELECT 
            a.application_id,
            a.full_name AS applicant_name,
            a.email,
            a.phone,
            a.department,
            a.skills,
            a.resume_path,
            a.applied_at,
            c.name AS company_name,
            j.job_role
        FROM applications a
        INNER JOIN jobs j ON j.job_id = a.job_id
        INNER JOIN companies c ON c.company_id = j.company_id
        ORDER BY a.applied_at DESC
    '
        )
        ->fetchAll();
    json_response(['success' => true, 'applications' => $rows]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Could not fetch applications'], 500);
}
