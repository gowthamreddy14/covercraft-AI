/* letter.js — AI generation & manual builder */
const Letter = (() => {
  let currentLetter = '';
  let manualVisible = false;

  async function generateAI() {
    const resumeText = Resume.getResumeText();
    const jobTitle   = document.getElementById('j-title').value.trim();
    const company    = document.getElementById('j-company').value.trim();
    const manager    = document.getElementById('j-manager').value.trim();
    const jobDesc    = document.getElementById('j-desc').value.trim();
    const tone       = document.getElementById('j-tone').value;
    const whyCompany = document.getElementById('j-why').value.trim();

    if (!jobTitle || !company) { UI.showToast('Job title and company are required', 'error'); return; }
    if (!resumeText)            { UI.showToast('Please provide your resume or fill in your profile', 'error'); return; }

    UI.setLoading(true);
    try {
      const data = await API.request('POST', '/api/letter/generate', {
        apiKey: API.getKey(), resumeText, jobTitle, company,
        manager, jobDesc, tone, whyCompany
      });

      if (data.success) {
        currentLetter = data.letter;
        showOutput(data.letter, 'AI Generated');
        UI.showToast('Cover letter generated!', 'success');
      } else if (data.fallback) {
        UI.showToast(data.message || 'AI unavailable — switching to Manual Builder', 'error');
        openManualEditor(true);
        prefillManual(jobTitle, company, manager);
      } else {
        UI.showToast(data.error || 'Generation failed', 'error');
      }
    } catch (e) {
      UI.showToast('Server error: ' + e.message, 'error');
    }
    UI.setLoading(false);
  }

  function buildManual() {
    const f = id => document.getElementById(id)?.value.trim() || '';
    const parts = [
      f('m-header'), '',
      f('m-date'),   '',
      f('m-salutation'), '',
      f('m-intro'),  '',
      f('m-quals'),  '',
      f('m-values'), '',
      f('m-closing'),'',
      f('m-signoff')
    ];
    const letter = parts.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (letter.length < 40) { UI.showToast('Please fill in the letter sections', 'error'); return; }
    currentLetter = letter;
    showOutput(letter, 'Manually Written');
    document.getElementById('btn-ai-improve').style.display = 'inline-flex';
    UI.showToast('Letter built!', 'success');
  }

  async function improveManual() {
    if (!currentLetter) return;
    if (!API.getKey())  { UI.showToast('Add a Gemini API key to use AI Improve', 'error'); return; }
    const jobTitle = document.getElementById('j-title').value.trim();
    const company  = document.getElementById('j-company').value.trim();

    UI.setLoading(true);
    try {
      const data = await API.request('POST', '/api/letter/improve', {
        apiKey: API.getKey(), letterText: currentLetter, jobTitle, company
      });
      if (data.success) {
        currentLetter = data.letter;
        showOutput(data.letter, 'AI Improved');
        UI.showToast('Letter polished with AI!', 'success');
      } else {
        UI.showToast(data.error || 'Improve failed', 'error');
      }
    } catch (e) { UI.showToast('Error: ' + e.message, 'error'); }
    UI.setLoading(false);
  }

  function showOutput(text, badge) {
    document.getElementById('output-placeholder').style.display = 'none';
    document.getElementById('output-loading').style.display     = 'none';
    document.getElementById('output-content').style.display     = 'block';
    document.getElementById('output-text').textContent  = text;
    document.getElementById('output-badge').textContent = badge;
    document.getElementById('output-content').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function openManualEditor(forceOpen = false) {
    const el = document.getElementById('manual-editor');
    if (forceOpen) {
      el.style.display = 'block';
      manualVisible    = true;
    } else {
      manualVisible      = !manualVisible;
      el.style.display   = manualVisible ? 'block' : 'none';
    }
    if (manualVisible) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function prefillManual(jt, co, mgr) {
    document.getElementById('m-salutation').value =
      mgr ? `Dear ${mgr},` : 'Dear Hiring Manager,';
    if (jt && co)
      document.getElementById('m-intro').value = `I am writing to apply for the ${jt} position at ${co}. `;
    const name = document.getElementById('p-name')?.value.trim();
    if (name) document.getElementById('m-header').value = name;
    if (!document.getElementById('m-date').value)
      document.getElementById('m-date').value =
        new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function copy() {
    if (!currentLetter) return;
    navigator.clipboard.writeText(currentLetter)
      .then(() => UI.showToast('Copied to clipboard!', 'success'))
      .catch(() => UI.showToast('Copy failed — select text manually', 'error'));
  }

  function download() {
    if (!currentLetter) return;
    const blob = new Blob([currentLetter], { type: 'text/plain' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = 'cover-letter.txt';
    a.click();
    URL.revokeObjectURL(a.href);
    UI.showToast('Downloaded!', 'success');
  }

  function clear() {
    currentLetter = '';
    document.getElementById('output-content').style.display    = 'none';
    document.getElementById('output-placeholder').style.display = 'flex';
    document.getElementById('output-text').textContent = '';
  }

  // exposed as UI.toggleManualEditor
  function toggle() { openManualEditor(false); }

  return { generateAI, buildManual, improveManual, openManualEditor, prefillManual, copy, download, clear, toggle };
})();