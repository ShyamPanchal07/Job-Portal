<?php
/** Add/edit job posting */
declare(strict_types=1);

require_once __DIR__ . '/require-admin.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'POST only'], 405);
}

$jobId = isset($_POST['job_id']) && $_POST['job_id'] !== '' ? (int) $_POST['job_id'] : null;
$companyId = (int) ($_POST['company_id'] ?? 0);
$job_role = trim((string) ($_POST['job_role'] ?? ''));
$job_type = trim((string) ($_POST['job_type'] ?? ''));
$salary = trim((string) ($_POST['salary'] ?? ''));
$department = trim((string) ($_POST['department'] ?? ''));
$short_description = trim((string) ($_POST['short_description'] ?? ''));
$full_description = trim((string) ($_POST['full_description'] ?? ''));

if ($companyId <= 0 || $job_role === '' || $salary === '' || $department === '' || strlen($short_description) < 4) {
    json_response(['success' => false, 'message' => 'Fill required job fields'], 422);
}

$allowedTypes = ['Full Time', 'Part Time', 'Internship', 'Training', 'Remote', 'Fresher', 'Freelance', 'Temporary'];
if (!in_array($job_type, $allowedTypes, true)) {
    $job_type = 'Full Time';
}

$pdo = db();
$branchChk = $pdo->prepare('SELECT name FROM branches WHERE name = :n LIMIT 1');
$branchChk->execute(['n' => $department]);
if (!$branchChk->fetch()) {
    json_response(['success' => false, 'message' => 'Invalid branch/department.'], 422);
}

$chk = $pdo->prepare('SELECT company_id FROM companies WHERE company_id = :c LIMIT 1');
$chk->execute(['c' => $companyId]);
if (!$chk->fetch()) {
    json_response(['success' => false, 'message' => 'Company does not exist'], 404);
}

try {
    if ($jobId) {
        $st = $pdo->prepare(
            'UPDATE jobs SET company_id=:c, job_role=:jr, job_type=:jt, salary=:sl, department=:dp,
                             short_description=:sd, full_description=:fd WHERE job_id=:jid'
        );
        $st->execute([
            'c'=> $companyId,
            'jr'=> $job_role,
            'jt'=> $job_type,
            'sl'=> $salary,
            'dp'=> $department,
            'sd'=> $short_description,
            'fd'=> $full_description !== '' ? $full_description : null,
            'jid'=> $jobId,
        ]);
        json_response(['success' => true, 'message' => 'Job updated', 'job_id' => $jobId]);
    }
    $st = $pdo->prepare(
        'INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
         VALUES (:c,:jr,:jt,:sl,:dp,:sd,:fd)'
    );
    $st->execute([
        'c'=> $companyId,
        'jr'=> $job_role,
        'jt'=> $job_type,
        'sl'=> $salary,
        'dp'=> $department,
        'sd'=> $short_description,
        'fd'=> $full_description !== '' ? $full_description : null,
    ]);
    json_response([
        'success' => true,
        'message' => 'Job created',
        'job_id' => (int) $pdo->lastInsertId(),
    ]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Unable to save job'], 500);
}
