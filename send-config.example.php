<?php
/**
 * Copy this file to send-config.php and put it ON THE HOST one level above
 * the site folder (public_html) so it cannot be opened from a browser.
 * Alternative: next to send.php (access is denied in .htaccess).
 *
 * 1. Create a bot with @BotFather → you get the token.
 * 2. Send the bot any message, open https://api.telegram.org/bot<TOKEN>/getUpdates → chat.id.
 *    For a group: add the bot to the group, chat_id will be a negative number.
 */
return [
    'telegram_token'   => '123456789:AA...',
    'telegram_chat_id' => '123456789',
];
