<?php
/**
 * AlphaTrend — Secure Access form handler (cPanel / PHP mail)
 * Accepts native HTML form POST from secure-access.html.
 */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Method not allowed';
    exit;
}

$data = $_POST;

if (!is_array($data)) {
    redirectWith('error', 'invalid');
}

// Honeypot — bots that fill hidden fields are rejected silently.
if (!empty($data['website'])) {
    redirectWith('sent', '1');
}

$name    = trim((string) ($data['name'] ?? ''));
$email   = trim((string) ($data['email'] ?? ''));
$tier    = trim((string) ($data['tier'] ?? ''));
$details = trim((string) ($data['details'] ?? ''));
$consent = isset($data['consent']) ? 'Yes' : 'No';

if ($name === '' || $email === '' || $tier === '' || $details === '') {
    redirectWith('error', 'missing');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    redirectWith('error', 'email');
}

$to = 'contact@alphatrendpro.com';
$subject = 'New AlphaTrend inquiry — ' . $name;

$body = implode("\n", [
    'New Secure Access submission',
    '----------------------------',
    'Name:    ' . $name,
    'Email:   ' . $email,
    'Tier:    ' . $tier,
    'Consent: ' . $consent,
    '',
    'Inquiry Details:',
    $details,
    '',
    'Submitted: ' . gmdate('Y-m-d H:i:s') . ' UTC',
    'IP:        ' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'),
]);

$host = preg_replace('/^www\./', '', $_SERVER['HTTP_HOST'] ?? 'alphatrendpro.com');
$from = 'noreply@' . $host;

$headers = implode("\r\n", [
    'From: AlphaTrend <' . $from . '>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: PHP/' . phpversion(),
]);

$sent = @mail($to, $subject, $body, $headers);

if (!$sent) {
    redirectWith('error', 'mail');
}

redirectWith('sent', '1');

function redirectWith(string $key, string $value): void
{
    $base = dirname($_SERVER['SCRIPT_NAME'] ?? '');
    $base = rtrim(str_replace('\\', '/', $base), '/');
    if (substr($base, -4) === '/api') {
        $base = substr($base, 0, -4);
    }
    $target = ($base === '' ? '' : $base) . '/secure-access.html?' . rawurlencode($key) . '=' . rawurlencode($value) . '#connect';
    header('Location: ' . $target, true, 303);
    exit;
}
