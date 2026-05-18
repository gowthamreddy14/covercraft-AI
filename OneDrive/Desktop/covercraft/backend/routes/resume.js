const router = require('express').Router();
const multer = require('multer');
const path   = require('path');

const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.txt', '.doc', '.docx'];
    const ext     = path.extname(file.originalname).toLowerCase();
    allowed.includes(ext) ? cb(null, true) : cb(new Error('Only PDF, TXT, DOC, DOCX allowed'));
  }
});

// POST /api/resume/parse
router.post('/parse', upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });

    const ext = path.extname(req.file.originalname).toLowerCase();
    let text  = '';

    if (ext === '.pdf') {
      const pdfParse = require('pdf-parse');
      const data     = await pdfParse(req.file.buffer);
      text = data.text;
    } else if (ext === '.docx' || ext === '.doc') {
      const mammoth = require('mammoth');
      const result  = await mammoth.extractRawText({ buffer: req.file.buffer });
      text = result.value;
    } else {
      text = req.file.buffer.toString('utf-8');
    }

    text = text.replace(/\n{3,}/g, '\n\n').trim();
    res.json({ success: true, text, filename: req.file.originalname, chars: text.length });
  } catch (e) { next(e); }
});

module.exports = router;