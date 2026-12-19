<?php
/** List companies for manage-companies UI */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_response(['success' => false, 'message' => 'GET only'], 405);
}

try {
    $rows = db()
        ->query(
            'SELECT company_id, name, location, logo_path, banner_path, created_at,
                    short_description, full_description, work_culture, salary_packages,
                    gallery_paths
             FROM companies ORDER BY name ASC'
        )
        ->fetchAll();
    json_response(['success' => true, 'companies' => $rows]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Failed'], 500);
}
