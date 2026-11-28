<?php
// Public : renvoie les prix / réglages enregistrés (lu par le site).
require_once __DIR__ . '/_boot.php';
if (!file_exists(DATA_FILE)) out(new stdClass());
$j = json_decode((string)file_get_contents(DATA_FILE), true);
out(is_array($j) ? $j : new stdClass());
