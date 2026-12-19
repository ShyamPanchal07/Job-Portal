<?php
/**
 * Add / edit companies — multipart form (fields + optional logo/banner uploads).
 */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'POST only'], 405);
}

$companyId = isset($_POST['company_id']) && $_POST['company_id'] !== '' ? (int) $_POST['company_id'] : null;
$name = trim((string) ($_POST['name'] ?? ''));
$location = trim((string) ($_POST['location'] ?? ''));
$short_description = trim((string) ($_POST['short_description'] ?? ''));
$full_description = trim((string) ($_POST['full_description'] ?? ''));
$work_culture = trim((string) ($_POST['work_culture'] ?? ''));
$salary_packages = trim((string) ($_POST['salary_packages'] ?? ''));
// Comma-separated existing paths OR admin can type paths
$gallery_paths = trim((string) ($_POST['gallery_paths'] ?? ''));

$errors = [];
if ($name === '') {
    $errors[] = 'Company name is required.';
}
if ($short_description === '' || strlen($short_description) < 10) {
    $errors[] = 'Provide a richer short summary.';
}

if ($errors !== []) {
    json_response(['success' => false, 'message' => implode(' ', $errors)], 422);
}

$pdo = db();

$logo_path = '';
$banner_path = '';

if ($companyId) {
    $cur = $pdo->prepare(
        'SELECT logo_path, banner_path, gallery_paths FROM companies WHERE company_id = :cid LIMIT 1'
    );
    $cur->execute(['cid' => $companyId]);
    $existing = $cur->fetch();
    if (!$existing) {
        json_response(['success' => false, 'message' => 'Company not found'], 404);
    }
    $logo_path = $existing['logo_path'];
    $banner_path = $existing['banner_path'];
    if ($gallery_paths === '') {
        $gallery_paths = $existing['gallery_paths'];
    }
}

// Default gallery if empty — optional placeholder visuals
if ($gallery_paths === '') {
    $gallery_paths =
        'images/gallery/slide-a.png,images/gallery/slide-b.png';
}

// Uploaded logo overrides
if (
    isset($_FILES['logo'])
    && ($_FILES['logo']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK
) {
    $res = save_image_upload($_FILES['logo'], 'companies');
    if (!$res['ok']) {
        json_response(['success' => false, 'message' => $res['error'] ?? 'Logo error'], 422);
    }
    $logo_path = $res['path'];
}

if (
    isset($_FILES['banner'])
    && ($_FILES['banner']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK
) {
    $res = save_image_upload($_FILES['banner'], 'companies');
    if (!$res['ok']) {
        json_response(['success' => false, 'message' => $res['error'] ?? 'Banner error'], 422);
    }
    $banner_path = $res['path'];
}

// New company — require placeholders if uploads missing (use seeded-style paths by default later)
if ($logo_path === '') {
    $logo_path = 'images/logos/placeholder-co.svg';
}
if ($banner_path === '') {
    $banner_path = 'images/banners/banner-generic.svg';
}

try {
    if ($companyId) {
        $stmt = $pdo->prepare(
            'UPDATE companies SET 
                name = :nm, logo_path = :lg, banner_path = :bn, location = :lc,
                short_description = :sd, full_description = :fd, work_culture = :wc,
                salary_packages = :sp, gallery_paths = :gp
             WHERE company_id = :cid'
        );
        $stmt->execute([
            'nm' => $name,
            'lg' => $logo_path,
            'bn' => $banner_path,
            'lc' => $location !== '' ? $location : 'Not specified',
            'sd' => $short_description,
            'fd' => $full_description !== '' ? $full_description : $short_description,
            'wc' => $work_culture !== '' ? $work_culture : 'Inclusive and collaborative workplace.',
            'sp' => $salary_packages !== '' ? $salary_packages : 'Competitive benchmark with growth.',
            'gp' => $gallery_paths,
            'cid'=> $companyId,
        ]);
        json_response(['success' => true, 'message' => 'Company updated.', 'company_id' => $companyId]);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO companies 
          (name, logo_path, banner_path, location, short_description, full_description, work_culture, salary_packages, gallery_paths)
         VALUES (:nm,:lg,:bn,:lc,:sd,:fd,:wc,:sp,:gp)'
    );
    $stmt->execute([
        'nm' => $name,
        'lg' => $logo_path,
        'bn' => $banner_path,
        'lc' => $location !== '' ? $location : 'Remote / Hybrid',
        'sd' => $short_description,
        'fd' => $full_description !== '' ? $full_description : $short_description,
        'wc' => $work_culture !== '' ? $work_culture : 'Inclusive and agile culture.',
        'sp' => $salary_packages !== '' ? $salary_packages : 'Best-in-tier compensation bands.',
        'gp' => $gallery_paths,
    ]);
    json_response([
        'success' => true,
        'message' => 'Company created.',
        'company_id' => (int) $pdo->lastInsertId(),
    ]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to save company'], 500);
}
