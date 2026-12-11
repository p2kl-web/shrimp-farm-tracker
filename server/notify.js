// LINE alerts (LINE Notify closed in 2025 -> LINE Messaging API push).
// Set LINE_CHANNEL_TOKEN and LINE_TO (user/group id) in .env; without them alerts are only logged.
async function sendLine(text) {
  const token = process.env.LINE_CHANNEL_TOKEN;
  const to = process.env.LINE_TO;
  if (!token || !to) {
    console.log('[LINE not configured]', text.replace(/\n/g, ' | '));
    return;
  }
  try {
    const res = await fetch('https://api.line.me/v2/bot/message/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ to, messages: [{ type: 'text', text }] }),
    });
    if (!res.ok) console.error('LINE push failed', res.status, await res.text());
  } catch (e) {
    console.error('LINE push failed', e.message);
  }
}

module.exports = { sendLine };
