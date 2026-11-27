<?php
declare(strict_types=1);

function env_value(string $key, ?string $fallback = null): ?string { $value = getenv($key); return ($value === false || $value === '') ? $fallback : $value; }
function send_json(array $payload, int $status = 200): never { http_response_code($status); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode($payload, JSON_UNESCAPED_SLASHES); exit; }
function bootstrap_headers(): void {
    $origin = env_value('FRONTEND_ORIGIN', 'http://localhost:4173');
    if (($_SERVER['HTTP_ORIGIN'] ?? '') === $origin) { header("Access-Control-Allow-Origin: {$origin}"); header('Access-Control-Allow-Credentials: true'); header('Vary: Origin'); }
    header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token'); header('Access-Control-Allow-Methods: GET, POST, OPTIONS'); header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: strict-origin-when-cross-origin'); header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') send_json([], 204);
}
function require_post(): void { if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['error' => 'Method not allowed'], 405); }
function start_app_session(): void {
    session_name(env_value('SESSION_COOKIE_NAME', '__Host-nook_session'));
    session_set_cookie_params(['httponly' => true, 'secure' => true, 'samesite' => 'Lax', 'path' => '/']);
    if (session_status() !== PHP_SESSION_ACTIVE) session_start();
}
function require_dashboard_role(string $role): array {
    start_app_session();
    if (($_SESSION['role'] ?? '') !== $role) {
        header('Location: ' . ($role === 'admin' ? '/login.html?admin=1' : '/login.html'));
        exit;
    }
    return $_SESSION;
}
function request_json(): array { $body = json_decode(file_get_contents('php://input') ?: '{}', true); return is_array($body) ? $body : []; }
function supabase_request(string $path, array $body): array {
    $base = env_value('SUPABASE_URL'); $key = env_value('SUPABASE_ANON_KEY'); if (!$base || !$key) send_json(['error' => 'Service unavailable'], 503);
    $ch = curl_init(rtrim($base, '/') . $path); curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($body), CURLOPT_HTTPHEADER => ['Content-Type: application/json', "apikey: {$key}", "Authorization: Bearer {$key}"], CURLOPT_TIMEOUT => 10]);
    $response = curl_exec($ch); $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch); $decoded = json_decode(is_string($response) ? $response : '', true); return [$status, is_array($decoded) ? $decoded : []];
}
function supabase_rpc(string $function, array $body): array {
    $base = env_value('SUPABASE_URL'); $key = env_value('SUPABASE_ANON_KEY'); if (!$base || !$key) send_json(['error' => 'Service unavailable'], 503);
    $ch = curl_init(rtrim($base, '/') . '/rest/v1/rpc/' . rawurlencode($function)); curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($body), CURLOPT_HTTPHEADER => ['Content-Type: application/json', "apikey: {$key}", "Authorization: Bearer {$key}"], CURLOPT_TIMEOUT => 10]);
    $response = curl_exec($ch); $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch); return [$status, json_decode(is_string($response) ? $response : '', true)];
}
function supabase_table(string $table, string $method = 'GET', ?array $body = null, string $query = ''): array {
    start_app_session(); $base = env_value('SUPABASE_URL'); $key = env_value('SUPABASE_ANON_KEY'); $token = $_SESSION['access_token'] ?? null;
    if (!$base || !$key || !$token) send_json(['error' => 'Authentication required'], 401);
    $ch = curl_init(rtrim($base, '/') . '/rest/v1/' . rawurlencode($table) . $query); $headers = ['Content-Type: application/json', 'apikey: ' . $key, 'Authorization: Bearer ' . $token, 'Prefer: return=representation'];
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_CUSTOMREQUEST=>$method, CURLOPT_HTTPHEADER=>$headers, CURLOPT_TIMEOUT=>10]); if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
    $response = curl_exec($ch); $status=(int)curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch); $data=json_decode(is_string($response)?$response:'',true); return [$status,is_array($data)?$data:[]];
}
bootstrap_headers();
