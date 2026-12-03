<?php
// Admin : reçoit une photo de produit et l'enregistre dans api/uploads/
require_once __DIR__ . '/_boot.php';
require_post_from_admin_page();
require_admin();

if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) out(['ok' => false, 'error' => 'Aucune photo reçue'], 400);
if ($_FILES['file']['size'] > 3 * 1024 * 1024) out(['ok' => false, 'error' => 'Photo trop lourde (3 Mo maximum)'], 413);

$info = @getimagesize($_FILES['file']['tmp_name']);
$ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null;
if (!$ext) out(['ok' => false, 'error' => 'Format non accepté (JPG, PNG ou WebP)'], 415);

$dir = __DIR__ . '/uploads';
if (!is_dir($dir) && !mkdir($dir, 0755, true)) out(['ok' => false, 'error' => "Impossible de créer api/uploads (droits du dossier api/)"], 500);
@file_put_contents($dir . '/.htaccess', "<FilesMatch \"\\.(php|phtml|phar)$\">\n  Require all denied\n</FilesMatch>\n");

$name = 'p-' . date('ymd') . '-' . bin2hex(random_bytes(5)) . '.' . $ext;
if (!move_uploaded_file($_FILES['file']['tmp_name'], "$dir/$name")) out(['ok' => false, 'error' => "Impossible d'écrire la photo (droits du dossier api/)"], 500);

$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
out(['ok' => true, 'url' => "$base/uploads/$name"]);