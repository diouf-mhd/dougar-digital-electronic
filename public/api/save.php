<?php
require_once __DIR__ . '/_boot.php';
require_post_from_admin_page();
require_admin();

$in = body_json();
$str = fn($v, $max = 200) => mb_substr(trim((string)$v), 0, $max);
$clean = ['site' => [], 'products' => []];

foreach (['name', 'tagline', 'whatsappNumber', 'whatsappDisplay', 'phoneDisplay', 'location', 'hours'] as $k) {
    if (isset($in['site'][$k])) $clean['site'][$k] = $str($in['site'][$k]);
}
if (isset($clean['site']['whatsappNumber'])) {
    $clean['site']['whatsappNumber'] = preg_replace('/\D+/', '', $clean['site']['whatsappNumber']);
}

foreach (($in['products'] ?? []) as $id => $p) {
    if (!is_array($p) || !preg_match('/^[a-z0-9\-]{1,60}$/', (string)$id)) continue;
    $o = [];
    if (!empty($p['hidden']))  $o['hidden'] = true;
    if (!empty($p['soldOut'])) $o['soldOut'] = true;
    if (isset($p['badge']))    $o['badge'] = $str($p['badge'], 30);
    if (isset($p['name']) && $str($p['name']) !== '') $o['name'] = $str($p['name'], 80);
    if (!empty($p['prices']) && is_array($p['prices'])) {
        foreach ($p['prices'] as $label => $price) {
            if (is_numeric($price) && $price >= 0 && $price < 100000000) $o['prices'][$str($label, 40)] = (int)round($price);
        }
    }
    if ($o) $clean['products'][$id] = $o;
}
if (!$clean['site'])     $clean['site'] = new stdClass();
if (!$clean['products']) $clean['products'] = new stdClass();

$tmp = DATA_FILE . '.tmp';
$ok = file_put_contents($tmp, json_encode($clean, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX) !== false && rename($tmp, DATA_FILE);
if (!$ok) out(['ok' => false, 'error' => "Impossible d'écrire sur le serveur (droits du dossier api/)"], 500);
out(['ok' => true]);
