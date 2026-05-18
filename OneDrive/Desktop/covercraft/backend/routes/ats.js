const router = require('express').Router();
const { callGemini }       = require('../services/geminiService');
const { localATSAnalysis } = require('../services/atsService');

// POST /api/ats/score
router.post('/score', async (req, res, next) => {
  try {
    const { apiKey, resumeText, jobDesc } = req.body;
    if (!resumeText || !jobDesc)
      return res.status(400).json({ success: false, error: 'Resume and job description are required' });

    const key = apiKey || process.env.GEMINI_API_KEY;
    let result, source = 'local';

    if (key) {
      try {
        const prompt = `You are an expert ATS analyst. Analyze the resume against the job description.
Return ONLY a valid JSON object — no markdown, no backticks, no explanation.

RESUME:
${resumeText.slice(0, 3000)}

JOB DESCRIPTION:
${jobDesc.slice(0, 2000)}

Return exactly this JSON structure:
{
  "overall_score": <integer 0-100>,
  "keyword_match": <integer 0-100>,
  "relevance": <integer 0-100>,
  "formatting": <integer 0-100>,
  "experience_match": <integer 0-100>,
  "matched_keywords": ["word1", "word2"],
  "missing_keywords": ["word1", "word2"],
  "suggestions": ["tip1", "tip2", "tip3", "tip4", "tip5"],
  "summary": "Two sentence summary of match quality and main gaps."
}`;
        const raw   = await callGemini(key, prompt);
        const clean = raw.replace(/```json|```/g, '').trim();
        result = JSON.parse(clean);
        source = 'ai';
      } catch (aiErr) {
        console.warn('[ATS] AI fallback:', aiErr.message);
        result = localATSAnalysis(resumeText, jobDesc);
      }
    } else {
      result = localATSAnalysis(resumeText, jobDesc);
    }

    res.json({ success: true, source, ...result });
  } catch (e) { next(e); }
});


module.exports = router;