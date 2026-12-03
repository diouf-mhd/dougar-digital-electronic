<?php
require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
session_start();

function out($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Les requêtes qui modifient quelque chose doivent venir de notre page admin (en-tête personnalisé). */
function require_post_from_admin_page(): void {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_ADMIN'] ?? '') !== '1') {
        out(['ok' => false, 'error' => 'Requête refusée'], 403);
    }
}

function require_admin(): void {
    if (empty($_SESSION['admin'])) out(['ok' => false, 'error' => 'Non connecté'], 401);
}

function body_json(int $max = 400000): array {
    $raw = file_get_contents('php://input');
    if (strlen($raw) > $max) out(['ok' => false, 'error' => 'Données trop volumineuses'], 413);
    $d = json_decode($raw, true);
    return is_array($d) ? $d : [];
}