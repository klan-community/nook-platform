<?php
require __DIR__ . '/../_bootstrap.php';
require_post();
session_name(env_value('SESSION_COOKIE_NAME', '__Host-nook_session')); session_set_cookie_params(['httponly' => true, 'secure' => true, 'samesite' => 'Lax', 'path' => '/']); session_start(); $_SESSION = []; session_destroy();
send_json(['ok' => true]);
