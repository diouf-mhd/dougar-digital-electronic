<?php
require_once __DIR__ . '/_boot.php';
out(['admin' => !empty($_SESSION['admin'])]);
