<?php
/** Jobs list joined with companies */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_response(['success' => false, 'message' => 'GET only'], 405);
}

try {
    $rows = db()
        ->query(
            '
        SELECT 
            j.job_id,
            j.company_id,
            j.job_role,
            j.job_type,
            j.salary,
            j.department,
            j.short_description,
            j.full_description,
            c.name AS company_name
        FROM jobs j
        INNER JOIN companies c ON c.company_id = j.company_id
        ORDER BY j.job_id DESC
    '
        )
        ->fetchAll();
    json_response(['success' => true, 'jobs' => $rows]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to fetch jobs'], 500);
}
