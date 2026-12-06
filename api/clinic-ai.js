// Health Passport — clinic owner's number assistant (Vercel serverless function)
// Uses the ANTHROPIC_API_KEY already set in your Vercel project. Optional: AI_MODEL.

const RULES = `You answer a clinic owner's questions about their clinic's activity numbers.
Rules:
- Use ONLY the JSON data you are given. Never invent numbers, names or dates.
- If the data doesn't contain the answer, say so in one sentence and suggest what the owner could look at instead.
- Be short and concrete: lead with the number, then one or two lines of explanation.
- When asked why a number went up or down, compare with the previous month and point to the drivers in the data: days worked, days off or leave, sessions per day, new patients, no-shows and cancellations.
- The current month is not finished; say "so far" for it. Days after today only have bookings.
- No money or revenue figures. No medical advice. Plain text, no markdown tables.`;

async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST only' }); return; }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { res.status(500).json({ error: 'ANTHROPIC_API_KEY is not set in Vercel' }); return; }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const question = String((body && body.question) || '').slice(0, 1000);
  const data = (body && body.data) || {};
  if (!question) { res.status(400).json({ error: 'Missing question' }); return; }
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'claude-sonnet-5-5',
        max_tokens: 700,
        system: RULES,
        messages: [{ role: 'user', content: 'Clinic data (JSON):\n' + JSON.stringify(data).slice(0, 60000) + '\n\nQuestion: ' + question }]
      })
    });
    const j = await r.json();
    if (!r.ok) { res.status(502).json({ error: (j && j.error && j.error.message) || 'AI error' }); return; }
    res.status(200).json({ text: (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n') });
  } catch (e) {
    res.status(502).json({ error: String((e && e.message) || e) });
  }
}

module.exports = handler;
module.exports.config = { api: { bodyParser: { sizeLimit: '1mb' } } };
