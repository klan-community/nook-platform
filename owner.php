<?php
declare(strict_types=1);
require __DIR__ . '/api/_bootstrap.php';
$session = require_dashboard_role('owner');
?><!doctype html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Store dashboard — Nook</title><link rel="stylesheet" href="dashboard.css"></head>
<body data-role="owner" data-display-name="<?= htmlspecialchars((string)($session['display_name'] ?? 'Store owner'), ENT_QUOTES, 'UTF-8') ?>">
<?php $dashboard = file_get_contents(__DIR__ . '/owner.html'); preg_match('~<body[^>]*>(.*)</body>~is', $dashboard, $match); echo $match[1] ?? ''; ?>
</body>
</html>
