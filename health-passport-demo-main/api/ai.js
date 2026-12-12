// Health Passport demo – AI endpoint (Vercel serverless function).
// Needs the environment variable ANTHROPIC_API_KEY. Optional: DEMO_CODE (an access code testers must enter).
const MODELS = { quick: 'claude-haiku-5-5', default: 'claude-sonnet-5-5', complex: 'claude-sonnet-5-5' };
const ALLOWED_IMG = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'method_not_allowed' }); return; }

  const code = process.env.DEMO_CODE;
  if (code && req.headers['x-demo-code'] !== code) { res.status(401).json({ error: 'access_code' }); return; }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { res.status(500).json({ error: 'missing_api_key' }); return; }

  let { messages, images, docs, tier } = req.body || {};
  if (!Array.isArray(messages) || !messages.length) { res.status(400).json({ error: 'bad_request' }); return; }

  messages = messages.slice(-12).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content || '').slice(0, 60000)
  }));
  if (messages[messages.length - 1].role !== 'user') { res.status(400).json({ error: 'bad_request' }); return; }

  const blocks = [];
  if (Array.isArray(images)) images.slice(0, 2)
    .filter(im => im && ALLOWED_IMG.includes(im.type) && typeof im.data === 'string')
    .forEach(im => blocks.push({ type: 'image', source: { type: 'base64', media_type: im.type, data: im.data } }));
  if (Array.isArray(docs)) docs.slice(0, 1)
    .filter(d => d && d.type === 'application/pdf' && typeof d.data === 'string')
    .forEach(d => blocks.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: d.data } }));
  if (blocks.length) {
    const last = messages[messages.length - 1];
    last.content = [...blocks, { type: 'text', text: last.content }];
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODELS[tier] || MODELS.default, max_tokens: 1500, messages })
    });
    const j = await r.json();
    if (!r.ok) { res.status(r.status === 429 ? 429 : 502).json({ error: (j.error && j.error.type) || 'upstream_error' }); return; }
    const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    res.status(200).json({ text });
  } catch (e) {
    res.status(502).json({ error: 'upstream_error' });
  }
};
