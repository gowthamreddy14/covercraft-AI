/* resume.js — Resume upload & profile form */
const Resume = (() => {
  let profileMode = 'upload'; // 'upload' | 'fill'

  function getMode() { return profileMode; }

  function toggleMode() {
    profileMode = profileMode === 'upload' ? 'fill' : 'upload';
    const toggle   = document.getElementById('profile-toggle');
    const uploadEl = document.getElementById('upload-mode');
    const fillEl   = document.getElementById('fill-mode');
    const labelUp  = document.getElementById('mode-label-upload');
    const labelFl  = document.getElementById('mode-label-fill');

    toggle.classList.toggle('on', profileMode === 'fill');
    uploadEl.style.display = profileMode === 'upload' ? 'block' : 'none';
    fillEl.style.display   = profileMode === 'fill'   ? 'block' : 'none';
    labelUp.style.color = profileMode === 'upload' ? 'var(--accent)' : 'var(--text2)';
    labelFl.style.color = profileMode === 'fill'   ? 'var(--accent)' : 'var(--text2)';
  }

  async function handleUpload(input) {
    const file   = input.files[0];
    if (!file) return;
    const nameEl = document.getElementById('drop-file-name');
    nameEl.textContent  = '⏳ Uploading ' + file.name + '…';
    nameEl.style.display = 'block';
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const data = await API.request('POST', '/api/resume/parse', fd, true);
      if (data.success) {
        document.getElementById('resume-text').value = data.text;
        nameEl.textContent = `✅ ${data.filename} (${data.chars.toLocaleString()} chars extracted)`;
        UI.showToast('Resume parsed successfully!', 'success');
      } else {
        nameEl.textContent = '❌ ' + (data.error || 'Parse failed');
        UI.showToast(data.error || 'Failed to parse resume', 'error');
      }
    } catch (e) {
      nameEl.textContent = '❌ Upload failed — please paste text manually';
      UI.showToast('Upload error: ' + e.message, 'error');
    }
  }

  function getResumeText() {
    if (profileMode === 'upload') {
      return document.getElementById('resume-text').value.trim();
    }
    // Build a text block from the manual form fields
    const f = id => document.getElementById(id)?.value.trim() || '';
    return [
      f('p-name')         && `Name: ${f('p-name')}`,
      f('p-email')        && `Email: ${f('p-email')}`,
      f('p-phone')        && `Phone: ${f('p-phone')}`,
      f('p-location')     && `Location: ${f('p-location')}`,
      f('p-jobtitle')     && `Current Role: ${f('p-jobtitle')}`,
      f('p-years')        && `Experience: ${f('p-years')}`,
      f('p-edu')          && `Education: ${f('p-edu')}`,
      f('p-skills')       && `Skills: ${f('p-skills')}`,
      f('p-achievements') && `Achievements: ${f('p-achievements')}`,
    ].filter(Boolean).join('\n');
  }

  return { getMode, toggleMode, handleUpload, getResumeText };
})();