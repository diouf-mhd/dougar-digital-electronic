<?php
require_once __DIR__ . '/_boot.php';
require_post_from_admin_page();
$_SESSION = [];
session_destroy();
out(['ok' => true]);
