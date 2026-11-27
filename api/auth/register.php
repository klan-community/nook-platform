<?php
require __DIR__ . '/../_bootstrap.php';
require_post();
$body = request_json(); $email = filter_var($body['email'] ?? '', FILTER_VALIDATE_EMAIL); $password = is_string($body['password'] ?? null) ? $body['password'] : '';
if (!$email || strlen($password) < 12) send_json(['error' => 'Enter a valid email and a password of at least 12 characters.'], 422);
[$status, $result] = supabase_request('/auth/v1/signup', ['email' => $email, 'password' => $password]);
if ($status >= 400) send_json(['error' => 'Unable to create account.'], 400);
send_json(['ok' => true, 'user' => ['id' => $result['user']['id'] ?? null], 'needs_email_confirmation' => empty($result['access_token'])]);
