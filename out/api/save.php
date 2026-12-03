<?php
require_once __DIR__ . '/_boot.php';
require_post_from_admin_page();
require_admin();

$in = body_json(8000000);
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

// ---- Catégories créées depuis l'admin ----
$clean['categories'] = [];
foreach (array_slice((array)($in['categories'] ?? []), 0, 40) as $c) {
    if (!is_array($c) || !preg_match('/^[a-z0-9\-]{1,40}$/', (string)($c['id'] ?? ''))) continue;
    $label = $str($c['label'] ?? '', 30);
    if ($label === '') continue;
    $clean['categories'][] = ['id' => $c['id'], 'label' => $label, 'icon' => $str($c['icon'] ?? '📦', 8)];
}

// ---- Photos : un chemin du site est gardé tel quel ; une image intégrée (data:) est enregistrée dans api/uploads ----
function save_photo($p) {
    $p = trim((string)$p);
    if ($p === '') return '';
    if (preg_match('#^/[A-Za-z0-9_\-./]{1,200}$#', $p) && strpos($p, '..') === false) return $p;
    if (preg_match('#^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$#', $p, $m)) {
        $bin = base64_decode($m[2], true);
        if ($bin === false || strlen($bin) > 3 * 1024 * 1024) return '';
        $info = @getimagesizefromstring($bin);
        $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null;
        if (!$ext) return '';
        $dir = __DIR__ . '/uploads';
        if (!is_dir($dir) && !mkdir($dir, 0755, true)) return '';
        $name = 'p-' . date('ymd') . '-' . bin2hex(random_bytes(5)) . '.' . $ext;
        if (file_put_contents("$dir/$name", $bin) === false) return '';
        return rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/') . "/uploads/$name";
    }
    return '';
}

// ---- Produits créés depuis l'admin ----
$clean['custom'] = [];
foreach (array_slice((array)($in['custom'] ?? []), 0, 300) as $p) {
    if (!is_array($p) || !preg_match('/^[a-z0-9\-]{1,60}$/', (string)($p['id'] ?? '')) || !preg_match('/^[a-z0-9\-]{1,40}$/', (string)($p['category'] ?? ''))) continue;
    $name = $str($p['name'] ?? '', 80);
    if ($name === '') continue;
    $colors = [];
    foreach (array_slice((array)($p['colors'] ?? []), 0, 20) as $k) {
        if (!is_array($k)) continue;
        $cn = $str($k['name'] ?? '', 30);
        if ($cn === '') continue;
        $hex = preg_match('/^#[0-9a-fA-F]{6}$/', (string)($k['hex'] ?? '')) ? $k['hex'] : '#cccccc';
        $col = ['name' => $cn, 'hex' => $hex];
        $ph = save_photo($k['photo'] ?? '');
        if ($ph !== '') $col['photo'] = $ph;
        $colors[] = $col;
    }
    $variants = [];
    foreach (array_slice((array)($p['variants'] ?? []), 0, 40) as $v) {
        if (!is_array($v) || !is_numeric($v['price'] ?? null) || $v['price'] < 0 || $v['price'] >= 100000000) continue;
        $vl = $str($v['label'] ?? '', 60);
        if ($vl === '') continue;
        $variants[] = ['label' => $vl, 'price' => (int)round($v['price'])];
    }
    if (!$colors || !$variants) continue;
    $item = ['id' => $p['id'], 'category' => $p['category'], 'name' => $name, 'colors' => $colors, 'variantLabel' => $str($p['variantLabel'] ?? 'Option', 30), 'variants' => $variants];
    $sub = $str($p['subtitle'] ?? '', 120); if ($sub !== '') $item['subtitle'] = $sub;
    $bd = $str($p['badge'] ?? '', 30); if ($bd !== '') $item['badge'] = $bd;
    if (!empty($p['hidden'])) $item['hidden'] = true;
    if (!empty($p['soldOut'])) $item['soldOut'] = true;
    $clean['custom'][] = $item;
}
if (!$clean['custom'])     unset($clean['custom']);
if (!$clean['categories']) unset($clean['categories']);
if (!$clean['site'])     $clean['site'] = new stdClass();
if (!$clean['products']) $clean['products'] = new stdClass();

$tmp = DATA_FILE . '.tmp';
$ok = file_put_contents($tmp, json_encode($clean, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX) !== false && rename($tmp, DATA_FILE);
if (!$ok) out(['ok' => false, 'error' => "Impossible d'écrire sur le serveur (droits du dossier api/)"], 500);
out(['ok' => true]);