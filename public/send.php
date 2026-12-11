<?php
/**
 * Receives submissions from the site forms and forwards them to Telegram.
 *
 * Setup: copy send-config.example.php → send-config.php
 * (next to this file or one level above the site root) and fill in token and chat_id.
 *
 * The JS form expects JSON; without JS the browser gets a simple "Thank you" page.
 */
declare(strict_types=1);

$config = null;
foreach ([__DIR__ . '/../send-config.php', __DIR__ . '/send-config.php'] as $path) {
    if (is_file($path)) { $config = require $path; break; }
}

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function respond(bool $ok, int $code, bool $json, string $message = ''): never {
    http_response_code($code);
    if ($json) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        $title = $ok ? 'Дякуємо, заявку отримали' : 'Не вдалося надіслати заявку';
        $text = $ok ? 'Майстер передзвонить, щойно звільниться.' : htmlspecialchars($message ?: 'Спробуйте ще раз або зателефонуйте нам.');
        echo "<!doctype html><html lang=\"uk\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>$title</title>"
           . "<body style=\"font:18px/1.5 system-ui,sans-serif;background:#F5F3EE;color:#10100E;padding:40px 20px;max-width:560px;margin:auto\">"
           . "<h1>$title</h1><p>$text</p><p><a href=\"/\">Повернутися на сайт</a></p></body></html>";
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') respond(false, 405, $wantsJson, 'Method not allowed');

// Bot trap: a human never sees the website field
if (!empty($_POST['website'])) respond(true, 200, $wantsJson);

$clean = static fn($v, int $max = 100): string =>
    mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string)($v ?? ''))), 0, $max);

$phone  = $clean($_POST['phone'] ?? '', 30);
$form   = $clean($_POST['form'] ?? '', 40);
$reason = $clean($_POST['reason'] ?? '', 60);
$cars   = $clean($_POST['cars'] ?? '', 5);
$lang   = ($_POST['lang'] ?? '') === 'ru' ? 'RU' : 'UA';

if (strlen(preg_replace('/\D/', '', $phone)) < 9 || !preg_match('/^[0-9+()\-\s]{9,30}$/', $phone)) {
    respond(false, 422, $wantsJson, 'Перевірте номер телефону.');
}

$forms = [
    'season-form'   => 'Сезонне перевзування',
    'fleet-form'    => 'Автопарк',
    'callback-form' => 'Передзвонити',
];

$lines = [
    '🔧 Нова заявка: ' . ($forms[$form] ?? 'Сайт'),
    '📞 ' . $phone,
];
if ($reason !== '') $lines[] = 'Що сталося: ' . $reason;
if ($cars !== '')   $lines[] = 'Кількість авто: ' . (int)$cars;
$lines[] = '🌐 Мова сайту: ' . $lang;
$lines[] = '🕒 ' . (new DateTime('now', new DateTimeZone('Europe/Kyiv')))->format('d.m.Y H:i');

if (!$config || empty($config['telegram_token']) || empty($config['telegram_chat_id'])) {
    error_log('send.php: send-config.php не налаштовано');
    respond(false, 500, $wantsJson, 'Форма ще не налаштована. Зателефонуйте нам.');
}

$ch = curl_init('https://api.telegram.org/bot' . $config['telegram_token'] . '/sendMessage');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => http_build_query(['chat_id' => $config['telegram_chat_id'], 'text' => implode("\n", $lines)]),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 10,
]);
$result = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($result === false || $status !== 200) {
    error_log('send.php: Telegram API error ' . $status . ' ' . (is_string($result) ? $result : ''));
    respond(false, 502, $wantsJson, 'Не вдалося надіслати заявку.');
}

respond(true, 200, $wantsJson);
