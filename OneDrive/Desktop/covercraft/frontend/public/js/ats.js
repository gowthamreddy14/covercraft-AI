/* ats.js — ATS score analyzer */
const ATS = (() => {

  async function handleUpload(input) {
    const file   = input.files[0];
    if (!file) return;
    const nameEl = document.getElementById('ats-file-name');
    nameEl.textContent  = '⏳ Uploading…';
    nameEl.style.display = 'block';
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const data = await API.request('POST', '/api/resume/parse', fd, true);
      if (data.success) {
        document.getElementById('ats-resume').value = data.text;
        nameEl.textContent = `✅ ${data.filename}`;
        UI.showToast('Resume loaded!', 'success');
      } else {
        nameEl.textContent = '❌ Parse failed';
        UI.showToast(data.error || 'Failed to parse file', 'error');
      }
    } catch (e) {
      nameEl.textContent = '❌ Upload error';
      UI.showToast(e.message, 'error');
    }
  }

  async function analyze() {
    const resumeText = document.getElementById('ats-resume').value.trim();
    const jobDesc    = document.getElementById('ats-jd').value.trim();
    if (!resumeText) { UI.showToast('Please provide resume text', 'error'); return; }
    if (!jobDesc)    { UI.showToast('Please paste the job description', 'error'); return; }

    document.getElementById('ats-placeholder').style.display = 'none';
    document.getElementById('ats-result').style.display      = 'none';
    document.getElementById('ats-loading').style.display     = 'flex';

    try {
      const data = await API.request('POST', '/api/ats/score', {
        apiKey: API.getKey(), resumeText, jobDesc
      });
      document.getElementById('ats-loading').style.display = 'none';
      if (data.success) {
        renderResult(data);
      } else {
        document.getElementById('ats-placeholder').style.display = 'flex';
        UI.showToast(data.error || 'Analysis failed', 'error');
      }
    } catch (e) {
      document.getElementById('ats-loading').style.display    = 'none';
      document.getElementById('ats-placeholder').style.display = 'flex';
      UI.showToast('Error: ' + e.message, 'error');
    }
  }

  function renderResult(data) {
    const score = Math.round(data.overall_score    || 0);
    const kw    = Math.round(data.keyword_match    || 0);
    const rel   = Math.round(data.relevance        || 0);
    const exp   = Math.round(data.experience_match || 0);
    const fmt   = Math.round(data.formatting       || 0);

    const color = score >= 75 ? 'var(--success)' : score >= 50 ? 'var(--accent)' : 'var(--danger)';

    document.getElementById('ats-result').style.display = 'block';

    // Animate ring
    const circumference = 314.2;
    const offset = circumference - (score / 100) * circumference;
    setTimeout(() => {
      const ring = document.getElementById('ring-fill');
      ring.style.strokeDashoffset = offset;
      ring.style.stroke = color;
      document.getElementById('ring-num').style.color = color;
      animateNum('ring-num', 0, score, 1200);
      const label = score >= 75 ? '🟢 Strong Match' : score >= 50 ? '🟡 Moderate Match' : '🔴 Needs Work';
      document.getElementById('ring-label').textContent  = label;
      document.getElementById('ring-source').textContent = data.source === 'ai' ? '(AI Analysis)' : '(Local Analysis)';
    }, 60);

    // Bars
    setTimeout(() => {
      setBar('b-kw',  kw,  's-kw');
      setBar('b-rel', rel, 's-rel');
      setBar('b-exp', exp, 's-exp');
      setBar('b-fmt', fmt, 's-fmt');
    }, 100);

    // Summary (AI mode only)
    if (data.summary) {
      const el = document.getElementById('ats-summary');
      el.style.display = 'block';
      el.textContent   = data.summary;
    }

    // Keywords
    document.getElementById('kw-matched').innerHTML =
      (data.matched_keywords || []).map(k => `<span class="kw-tag match">✓ ${k}</span>`).join('');
    document.getElementById('kw-missing').innerHTML =
      (data.missing_keywords  || []).map(k => `<span class="kw-tag miss">✗ ${k}</span>`).join('');

    // Suggestions
    document.getElementById('sugg-list').innerHTML =
      (data.suggestions || []).map((s, i) =>
        `<li><span class="sugg-num">${i + 1}</span><span>${s}</span></li>`
      ).join('');

    document.getElementById('ats-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    UI.showToast('ATS analysis complete!', 'success');
  }

  function setBar(barId, val, spanId) {
    document.getElementById(barId).style.width  = val + '%';
    document.getElementById(spanId).textContent = val + '%';
  }

  function animateNum(elId, from, to, duration) {
    const el   = document.getElementById(elId);
    const step = (to - from) / (duration / 16);
    let cur    = from;
    const t    = setInterval(() => {
      cur = Math.min(cur + step, to);
      el.textContent = Math.round(cur);
      if (cur >= to) clearInterval(t);
    }, 16);
  }

  return { handleUpload, analyze };
})();