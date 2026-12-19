<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

function current_admin_id(): ?int
{
    if (isset($_SESSION['admin_id']) && (int)$_SESSION['admin_id'] > 0) {
        return (int)$_SESSION['admin_id'];
    }
    return null;
}

function current_user_id(): ?int
{
    if (isset($_SESSION['user_id']) && (int)$_SESSION['user_id'] > 0) {
        return (int)$_SESSION['user_id'];
    }
    return null;
}

function is_valid_email(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function save_resume_upload(array $file, string $prefix = ''): array
{
    if ($file['error'] !== UPLOAD_ERR_OK) {
        return ['ok' => false, 'error' => 'File upload error code: ' . $file['error']];
    }

    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, RESUME_ALLOWED_EXT, true)) {
        return ['ok' => false, 'error' => 'Invalid file extension.'];
    }

    if (!in_array($file['type'], RESUME_ALLOWED_MIME, true)) {
        return ['ok' => false, 'error' => 'Invalid file type.'];
    }

    if ($file['size'] > 5 * 1024 * 1024) {
        return ['ok' => false, 'error' => 'File too large. Maximum 5MB.'];
    }

    $filename = $prefix . '_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    
    if (!is_dir(UPLOAD_DIR_ABS)) {
        mkdir(UPLOAD_DIR_ABS, 0755, true);
    }
    
    $absPath = rtrim(UPLOAD_DIR_ABS, '/\\\\') . DIRECTORY_SEPARATOR . $filename;

    if (move_uploaded_file($file['tmp_name'], $absPath)) {
        return ['ok' => true, 'path' => rtrim(UPLOAD_WEB_PATH, '/') . '/' . $filename];
    }

    return ['ok' => false, 'error' => 'Failed to save uploaded file.'];
}
