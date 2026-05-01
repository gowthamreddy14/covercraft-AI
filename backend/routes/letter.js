const router = require('express').Router();
const { callGemini } = require('../services/geminiService');

// POST /api/letter/generate
router.post('/generate', async (req, res, next) => {
  try {
    const { apiKey, resumeText, jobTitle, company, manager, jobDesc, tone, whyCompany } = req.body;

    if (!jobTitle || !company)
      return res.status(400).json({ success: false, error: 'Job title and company are required' });
    if (!resumeText || resumeText.trim().length < 20)
      return res.status(400).json({ success: false, error: 'Resume text is required' });

    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key)
      return res.status(402).json({ success: false, error: 'NO_API_KEY', fallback: true });

    const prompt = `You are a professional career coach and expert cover letter writer.
Write a highly personalized, compelling cover letter using ONLY the information provided. Do NOT invent facts.

APPLICANT PROFILE:
${resumeText}

JOB DETAILS:
- Position: ${jobTitle}
- Company: ${company}
- Hiring Manager: ${manager || 'Hiring Manager'}
- Tone: ${tone || 'professional'}
- Job Description: ${jobDesc || 'Not provided'}
- Why this company: ${whyCompany || 'Not specified'}

REQUIREMENTS:
1. Write a complete cover letter: header (name + contact from resume), today's date, greeting, 4 body paragraphs, professional sign-off.
2. Para 1 — Introduction: who you are, role applied for, genuine excitement.
3. Para 2 — Qualifications: specific skills and achievements from the resume matching the job. Include numbers where present.
4. Para 3 — Cultural fit: enthusiasm for ${company}'s mission, how your values align.
5. Para 4 — Call to action: thank the manager, request interview, confirm contact.
6. Naturally weave in keywords from the job description for ATS compatibility.
7. Tone: ${tone || 'professional'}. Body: 300–420 words.
8. Use actual data — NO placeholder brackets like [name].
9. Return ONLY the cover letter text. No commentary, no preamble.`;

    const letter = await callGemini(key, prompt);
    res.json({ success: true, letter, generated: 'ai' });

  } catch (e) {
    if (e.message === 'QUOTA_EXCEEDED')
      return res.status(429).json({ success: false, error: 'QUOTA_EXCEEDED', fallback: true, message: 'Gemini quota exceeded. Use manual mode.' });
    if (e.message === 'INVALID_API_KEY' || e.message === 'NO_API_KEY')
      return res.status(401).json({ success: false, error: e.message, fallback: true, message: 'Invalid or missing API key. Use manual mode.' });
    next(e);
  }
});

// POST /api/letter/improve
router.post('/improve', async (req, res, next) => {
  try {
    const { apiKey, letterText, jobTitle, company } = req.body;
    if (!letterText) return res.status(400).json({ success: false, error: 'Letter text required' });

    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key) return res.status(402).json({ success: false, error: 'NO_API_KEY' });

    const prompt = `Polish and improve this cover letter for the ${jobTitle} role at ${company}.
Fix grammar, enhance impact, improve flow. Keep a similar length.
Return ONLY the improved letter text.

LETTER:
${letterText}`;

    const improved = await callGemini(key, prompt);
    res.json({ success: true, letter: improved });
  } catch (e) { next(e); }
});

module.exports = router;