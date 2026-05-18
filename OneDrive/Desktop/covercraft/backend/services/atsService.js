const STOP_WORDS = new Set([
  'that','this','with','have','from','they','been','were','their','when','what',
  'will','your','which','about','more','than','then','these','those','some',
  'such','into','only','also','just','like','time','very','even','most','over',
  'after','before','where','here','there','would','could','should','shall',
  'must','might','need','want','make','made','each','both','used','work',
  'well','good','high','long','great','same','able','much','many','help'
]);

function extractKeywords(text) {
  const words = text.toLowerCase().match(/\b[a-z][a-z0-9+#.-]{2,}\b/g) || [];
  const freq  = {};
  for (const w of words) {
    if (!STOP_WORDS.has(w)) freq[w] = (freq[w] || 0) + 1;
  }
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 60)
    .map(([w]) => w);
}

function localATSAnalysis(resumeText, jobDesc) {
  const resumeLower  = resumeText.toLowerCase();
  const jdKeywords   = extractKeywords(jobDesc);
  const resumeKws    = extractKeywords(resumeText);

  const matched = jdKeywords.filter(k => resumeLower.includes(k));
  const missing = jdKeywords.filter(k => !resumeLower.includes(k)).slice(0, 10);

  const keywordScore = Math.min(Math.round((matched.length / Math.max(jdKeywords.length, 1)) * 100), 100);

  const hasEmail    = /[\w.-]+@[\w.-]+\.\w+/.test(resumeText);
  const hasPhone    = /[\d\s\-().+]{10,}/.test(resumeText);
  const hasDate     = /\b(20\d{2}|19\d{2})\b/.test(resumeText);
  const hasSections = /(experience|education|skills|summary|objective)/i.test(resumeText);
  const formattingScore = Math.round(
    ([hasEmail, hasPhone, hasDate, hasSections].filter(Boolean).length / 4) * 100
  );

  const resumeSet   = new Set(resumeKws);
  const overlap     = jdKeywords.filter(k => resumeSet.has(k)).length;
  const relevance   = Math.min(Math.round((overlap / Math.max(jdKeywords.length * 0.5, 1)) * 100), 100);

  const expMatch    = resumeText.match(/\b(\d+)\s*(years?|yrs?)\b/i);
  const expYears    = expMatch ? parseInt(expMatch[1]) : 0;
  const expScore    = Math.min(50 + expYears * 5, 95);

  const overall = Math.round(
    keywordScore * 0.35 + relevance * 0.30 + formattingScore * 0.15 + expScore * 0.20
  );

  return {
    overall_score:     Math.min(overall, 97),
    keyword_match:     keywordScore,
    relevance,
    formatting:        formattingScore,
    experience_match:  expScore,
    matched_keywords:  matched.slice(0, 14),
    missing_keywords:  missing,
    suggestions:       buildSuggestions(keywordScore, formattingScore, missing, resumeText)
  };
}

function buildSuggestions(kwScore, fmtScore, missing, resume) {
  const tips = [];
  if (kwScore < 60)
    tips.push(`Naturally add missing keywords: "${missing.slice(0, 4).join('", "')}"`);
  if (!/\d+%|\d+x|\$[\d,]+/.test(resume))
    tips.push('Quantify achievements with numbers (e.g. "increased sales by 35%")');
  if (fmtScore < 75)
    tips.push('Add clear section headings: Summary, Experience, Education, Skills');
  if (!/linkedin\.com|github\.com/i.test(resume))
    tips.push('Include a LinkedIn or GitHub profile URL');
  tips.push('Start bullets with strong action verbs: Led, Built, Launched, Optimized, Reduced');
  tips.push('Tailor your professional summary to directly mirror the job description');
  return tips.slice(0, 6);
}

module.exports = { localATSAnalysis };