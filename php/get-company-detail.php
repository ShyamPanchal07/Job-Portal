<?php
/**
 * Full company payload with jobs list for company-details.html
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($id <= 0) {
    json_response(['success' => false, 'message' => 'Invalid company id'], 422);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare(
        'SELECT company_id, name, logo_path, banner_path, location, short_description,
                full_description, work_culture, salary_packages, gallery_paths
         FROM companies WHERE company_id = :id LIMIT 1'
    );
    $stmt->execute(['id' => $id]);
    $company = $stmt->fetch();

    if (!$company) {
        json_response(['success' => false, 'message' => 'Company not found'], 404);
    }

    $photos = isset($company['gallery_paths'])
        ? array_values(array_filter(array_map('trim', explode(',', (string) $company['gallery_paths']))))
        : [];

    unset($company['gallery_paths']);

    $jq = $pdo->prepare(
        'SELECT job_id, job_role, salary, department, short_description, full_description
         FROM jobs WHERE company_id = :cid ORDER BY job_role ASC'
    );
    $jq->execute(['cid' => $id]);
    $jobs = $jq->fetchAll();

    json_response([
        'success' => true,
        'company' => $company + ['photos' => $photos],
        'jobs'    => $jobs,
    ]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to fetch company'], 500);
}
