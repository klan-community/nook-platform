<?php
require __DIR__ . '/../_bootstrap.php';
require_post();
$body = request_json(); $email = filter_var($body['email'] ?? '', FILTER_VALIDATE_EMAIL); $password = is_string($body['password'] ?? null) ? $body['password'] : '';
if (!$email || $password === '') send_json(['error' => 'Invalid email or password.'], 401);
[$status, $result] = supabase_request('/auth/v1/token?grant_type=password', ['email' => $email, 'password' => $password]);
if ($status >= 400 || empty($result['access_token'])) send_json(['error' => 'Invalid email or password.'], 401);
session_name(env_value('SESSION_COOKIE_NAME', '__Host-nook_session')); session_set_cookie_params(['httponly' => true, 'secure' => true, 'samesite' => 'Lax', 'path' => '/']); session_start(); session_regenerate_id(true); $_SESSION['access_token'] = $result['access_token']; $_SESSION['refresh_token'] = $result['refresh_token'] ?? null; $_SESSION['user_id'] = $result['user']['id'] ?? null;
send_json(['ok' => true, 'user' => ['id' => $_SESSION['user_id']]]);
