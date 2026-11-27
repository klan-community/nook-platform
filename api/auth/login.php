<?php
require __DIR__ . '/../_bootstrap.php';
require_post();
$body = request_json(); $email = filter_var($body['email'] ?? '', FILTER_VALIDATE_EMAIL); $username = is_string($body['username'] ?? null) ? trim($body['username']) : ''; $password = is_string($body['password'] ?? null) ? $body['password'] : '';
if (!$email && $username !== '') send_json(['error' => 'Username authentication requires the Supabase profiles table. This deployment accepts the account email while that table is being connected.'], 422);
if (!$email || $password === '') send_json(['error' => 'Invalid email or password.'], 401);
[$status, $result] = supabase_request('/auth/v1/token?grant_type=password', ['email' => $email, 'password' => $password]);
if ($status >= 400 || empty($result['access_token'])) send_json(['error' => 'Invalid email or password.'], 401);
start_app_session(); session_regenerate_id(true); $_SESSION['access_token'] = $result['access_token']; $_SESSION['refresh_token'] = $result['refresh_token'] ?? null; $_SESSION['user_id'] = $result['user']['id'] ?? null; $_SESSION['role'] = 'owner'; $_SESSION['display_name'] = $result['user']['user_metadata']['full_name'] ?? $result['user']['email'] ?? 'Store owner';
send_json(['ok' => true, 'user' => ['id' => $_SESSION['user_id']]]);
