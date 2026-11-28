<?php
require_once __DIR__ . '/_boot.php';
require_post_from_admin_page();

// Limite : 8 échecs / 10 minutes par adresse IP
$ip = $_SERVER['REMOTE_ADDR'] ?? 'x';
$now = time();
$att = file_exists(ATTEMPTS_FILE) ? (json_decode((string)file_get_contents(ATTEMPTS_FILE), true) ?: []) : [];
foreach ($att as $k => $list) { $att[$k] = array_values(array_filter($list, fn($t) => $t > $now - 600)); if (!$att[$k]) unset($att[$k]); }
if (count($att[$ip] ?? []) >= 8) out(['ok' => false, 'error' => 'Trop d\'essais. Réessayez dans 10 minutes.'], 429);

$pwd = (string)(body_json()['password'] ?? '');
if (hash_equals(ADMIN_PASSWORD, $pwd)) {
    session_regenerate_id(true);
    $_SESSION['admin'] = true;
    unset($att[$ip]);
    @file_put_contents(ATTEMPTS_FILE, json_encode($att), LOCK_EX);
    out(['ok' => true]);
}
$att[$ip][] = $now;
@file_put_contents(ATTEMPTS_FILE, json_encode($att), LOCK_EX);
usleep(700000);
out(['ok' => false, 'error' => 'Mot de passe incorrect'], 401);
