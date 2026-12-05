<?php
/**
 * capi.php
 * Recibe eventos desde js/meta-tracking.js (fetch a /capi.php) y los
 * reenvía a la Conversions API de Meta, del lado del servidor.
 *
 * El Access Token NUNCA está en este archivo: se carga desde config.php,
 * el cual NO se sube a GitHub (ver .gitignore) y se sube solo por
 * FTP / File Manager de Hostinger.
 */

header('Content-Type: application/json');

// Solo aceptamos POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

// Validar que la petición provenga de nuestro propio dominio
$allowedHosts = ['r3cstudio.com.mx', 'www.r3cstudio.com.mx'];
$originHeader = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
$originHost   = $originHeader ? strtolower((string) parse_url($originHeader, PHP_URL_HOST)) : '';
if (!in_array($originHost, $allowedHosts, true)) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'error' => 'Forbidden']);
    exit;
}

// Cargamos la configuración privada (Pixel ID + Access Token)
$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Server configuration error']);
    exit;
}
require $configPath; // debe definir META_PIXEL_ID y META_ACCESS_TOKEN

// Leemos el body JSON enviado por el navegador (máx. 8 KB)
$rawBody = file_get_contents('php://input', false, null, 0, 8192);
$input   = json_decode($rawBody, true);
if (!is_array($input) || empty($input['event_name']) || !is_string($input['event_name'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid payload']);
    exit;
}

// Lista blanca de eventos permitidos
$allowedEvents = ['PageView', 'Contact'];
$eventName     = $input['event_name'];
if (!in_array($eventName, $allowedEvents, true)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Event not allowed']);
    exit;
}

$eventId = (isset($input['event_id']) && is_string($input['event_id']))
    ? substr(preg_replace('/[^a-zA-Z0-9_\-.]/', '', $input['event_id']), 0, 128)
    : uniqid('evt_', true);

$eventSourceUrl = 'https://www.r3cstudio.com.mx/';
if (isset($input['event_source_url']) && is_string($input['event_source_url'])) {
    $srcHost = strtolower((string) parse_url($input['event_source_url'], PHP_URL_HOST));
    if (in_array($srcHost, $allowedHosts, true)) {
        $eventSourceUrl = substr($input['event_source_url'], 0, 512);
    }
}

$contentName = (isset($input['content_name']) && is_string($input['content_name']))
    ? substr(preg_replace('/[^a-zA-Z0-9_\-]/', '', $input['content_name']), 0, 64)
    : null;

// Datos del usuario que Meta usa para "matchear" con su base.
$clientIp = '';
if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
    $firstIp = trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0]);
    if (filter_var($firstIp, FILTER_VALIDATE_IP)) {
        $clientIp = $firstIp;
    }
}
if ($clientIp === '' && !empty($_SERVER['REMOTE_ADDR']) && filter_var($_SERVER['REMOTE_ADDR'], FILTER_VALIDATE_IP)) {
    $clientIp = $_SERVER['REMOTE_ADDR'];
}
$userAgent = $_SERVER['HTTP_USER_AGENT'] ?? '';
$fbp = $_COOKIE['_fbp'] ?? null;
$fbc = $_COOKIE['_fbc'] ?? null;

$userData = [
    'client_ip_address' => $clientIp,
    'client_user_agent' => $userAgent,
];
if ($fbp) $userData['fbp'] = $fbp;
if ($fbc) $userData['fbc'] = $fbc;

$eventData = [
    'event_name'       => $eventName,
    'event_time'       => time(),
    'event_id'         => $eventId, // debe coincidir con el eventID mandado al pixel para deduplicar
    'event_source_url' => $eventSourceUrl,
    'action_source'    => 'website',
    'user_data'        => $userData,
];

// Datos extra del evento (ej. desde qué botón de WhatsApp se dio click)
if ($contentName) {
    $eventData['custom_data'] = ['content_name' => $contentName];
}

$payload = [
    'data' => [$eventData],
    // 'test_event_code' => 'TESTXXXXX', // <- descomenta y pon tu código mientras
    // pruebas en Events Manager > Test Events. Bórralo antes de pasar a producción.
];

$url = "https://graph.facebook.com/v22.0/" . META_PIXEL_ID . "/events?access_token=" . urlencode(META_ACCESS_TOKEN);

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 3);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr  = curl_error($ch);
curl_close($ch);

if ($curlErr || $httpCode < 200 || $httpCode >= 300) {
    error_log('CAPI error (' . $httpCode . '): ' . ($curlErr ?: $response));
    http_response_code(502);
    echo json_encode(['ok' => false]);
    exit;
}

http_response_code(200);
echo json_encode(['ok' => true]);
