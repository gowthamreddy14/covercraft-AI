const fetch = require('node-fetch');
 const GEMINI_URL ='https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';



async function callGemini(apiKey, prompt) {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) throw new Error('NO_API_KEY');

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.8, maxOutputTokens: 2048 }
  };

  const res = await fetch(`${GEMINI_URL}?key=${key}`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body)
  });

  if (!res.ok) {
    const err    = await res.json().catch(() => ({}));
    const msg    = err?.error?.message || 'Gemini API error';
    const status = res.status;
    if (status === 429)                              throw new Error('QUOTA_EXCEEDED');
    if (status === 400 && msg.includes('API_KEY'))  throw new Error('INVALID_API_KEY');
    throw new Error(msg);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function validateKey(apiKey) {
  try {
    const text = await callGemini(apiKey, 'Reply with the single word: OK');
    return text.trim().toLowerCase().includes('ok');
  } catch {
    return false;
  }
}

module.exports = { callGemini, validateKey };