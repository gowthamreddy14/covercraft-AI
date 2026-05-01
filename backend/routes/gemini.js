const router = require('express').Router();
const { validateKey } = require('../services/geminiService');

// POST /api/gemini/validate
router.post('/validate', async (req, res, next) => {
  try {
    const { apiKey } = req.body;
    if (!apiKey) return res.status(400).json({ success: false, error: 'API key required' });

    const valid = await validateKey(apiKey);
    if (valid) {
      res.json({ success: true, message: 'API key is valid' });
    } else {
      res.status(401).json({ success: false, error: 'Invalid API key' });
    }
  } catch (e) { next(e); }
});

module.exports = router;