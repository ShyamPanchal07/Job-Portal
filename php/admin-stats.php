<?php
/**
 * Dashboard KPI cards + recent uploads (applications table).
 */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

try {
    $pdo = db();
    $counts = [
        'users'         => (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(),
        'companies'     => (int) $pdo->query('SELECT COUNT(*) FROM companies')->fetchColumn(),
        'applications'=> (int) $pdo->query('SELECT COUNT(*) FROM applications')->fetchColumn(),
    ];

    $recentStmt = $pdo->query(
        '
        SELECT a.application_id, a.full_name, a.resume_path, a.applied_at, c.name AS company_name
        FROM applications a
        INNER JOIN jobs j ON j.job_id = a.job_id
        INNER JOIN companies c ON c.company_id = j.company_id
        ORDER BY a.applied_at DESC
        LIMIT 8
        '
    );
    $recent = $recentStmt->fetchAll(PDO::FETCH_ASSOC);

    json_response([
        'success' => true,
        'counts' => $counts,
        'recent_uploads' => $recent,
    ]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to fetch stats'], 500);
}
