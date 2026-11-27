<?php
require __DIR__ . '/../_bootstrap.php';
require_post();
$body = request_json(); $username = is_string($body['username'] ?? null) ? $body['username'] : ''; $password = is_string($body['password'] ?? null) ? $body['password'] : '';
$expectedUser = env_value('ADMIN_USERNAME', 'klanadmin'); $expectedPassword = env_value('ADMIN_PASSWORD');
if (!$expectedPassword || !hash_equals($expectedUser, $username) || !hash_equals($expectedPassword, $password)) send_json(['error' => 'Invalid admin credentials.'], 401);
session_name(env_value('SESSION_COOKIE_NAME', '__Host-nook_session')); session_set_cookie_params(['httponly' => true, 'secure' => true, 'samesite' => 'Lax', 'path' => '/']); session_start(); session_regenerate_id(true); $_SESSION['role'] = 'admin'; $_SESSION['display_name'] = env_value('ADMIN_DISPLAY_NAME', 'Klan Member');
send_json(['ok' => true, 'role' => 'admin', 'display_name' => $_SESSION['display_name']]);
