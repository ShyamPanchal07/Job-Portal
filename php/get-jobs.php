<?php
/**
 * Returns jobs with company info — supports search/filter (AJAX/Fetch).
 * Query params: q (company name fuzzy), location, department
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$companyQ = trim((string) ($_GET['q'] ?? $_GET['company'] ?? ''));
$location = trim((string) ($_GET['location'] ?? ''));
$department = trim((string) ($_GET['department'] ?? ''));

$sql = '
    SELECT 
        j.job_id,
        j.job_role,
        j.job_type,
        j.salary,
        j.department,
        j.short_description AS job_short_description,
        c.company_id,
        c.name AS company_name,
        c.logo_path,
        c.location,
        c.short_description AS company_short_description,
        c.gallery_paths
    FROM jobs j
    INNER JOIN companies c ON c.company_id = j.company_id
    WHERE 1=1';

$params = [];

if ($companyQ !== '') {
    $sql .= ' AND c.name LIKE :cq';
    $params['cq'] = '%' . $companyQ . '%';
}
if ($location !== '') {
    $sql .= ' AND c.location LIKE :loc';
    $params['loc'] = '%' . $location . '%';
}
if ($department !== '') {
    $sql .= ' AND j.department LIKE :dep';
    $params['dep'] = '%' . $department . '%';
}

$sql .= ' ORDER BY c.name ASC, j.job_role ASC';

try {
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();
    foreach ($rows as &$r) {
        $paths = isset($r['gallery_paths']) ? array_filter(array_map('trim', explode(',', (string) $r['gallery_paths']))) : [];
        $r['company_photos'] = array_values($paths);
        unset($r['gallery_paths']);
    }
    json_response(['success' => true, 'jobs' => $rows]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to load jobs.', 'jobs' => []], 500);
}
