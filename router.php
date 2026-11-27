<?php
declare(strict_types=1);
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if ($path === '/') { require __DIR__ . '/index.php'; return; }
if (str_ends_with($path, '.html')) { $php = __DIR__ . '/' . basename(substr($path, 0, -5)) . '.php'; if (is_file($php)) { require $php; return; } }
$file = __DIR__ . $path; if (is_file($file)) { return false; }
http_response_code(404); echo 'Not found';
