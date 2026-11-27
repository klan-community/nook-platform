<?php
require __DIR__ . '/../_bootstrap.php';
require_post();
$body = request_json(); $email = filter_var($body['email'] ?? '', FILTER_VALIDATE_EMAIL); $password = is_string($body['password'] ?? null) ? $body['password'] : ''; $username = is_string($body['username'] ?? null) ? trim($body['username']) : '';
if (!$email || !preg_match('/^[A-Za-z0-9_]{3,30}$/', $username) || strlen($password) < 12) send_json(['error' => 'Enter a valid username, email, and a password of at least 12 characters.'], 422);
[$status, $result] = supabase_request('/auth/v1/signup', ['email' => $email, 'password' => $password, 'data' => ['username' => $username, 'full_name' => trim(($body['first_name'] ?? '') . ' ' . ($body['last_name'] ?? '')), 'account_type' => 'store_owner', 'plan' => 'paid', 'payment_status' => 'paid', 'first_name' => $body['first_name'] ?? null, 'last_name' => $body['last_name'] ?? null]]);
if ($status >= 400) send_json(['error' => 'Unable to create account.'], 400);
send_json(['ok' => true, 'user' => ['id' => $result['user']['id'] ?? null], 'needs_email_confirmation' => empty($result['access_token'])]);
