/* ui.js — UI state: modals, tabs, toasts, loading */
const UI = (() => {
  let toastTimer = null;

  function showToast(msg, type = '') {
    const el      = document.getElementById('toast');
    el.textContent = msg;
    el.className   = 'toast show ' + type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }

  function setLoading(on) {
    document.getElementById('output-loading').style.display     = on ? 'flex' : 'none';
    document.getElementById('output-placeholder').style.display = on ? 'none' : 'flex';
    document.getElementById('output-content').style.display     = 'none';
    document.getElementById('btn-ai-gen').disabled = on;
  }

  function switchTab(name, el) {
    document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-' + name).classList.add('active');
    el.classList.add('active');
  }

  function openApiModal() {
    document.getElementById('api-key-input').value    = API.getKey();
    document.getElementById('api-info-box').style.display = 'none';
    document.getElementById('api-modal').classList.add('open');
  }

  function closeApiModal(e) {
    if (e && e.target !== document.getElementById('api-modal')) return;
    document.getElementById('api-modal').classList.remove('open');
  }

  function updateApiStatus(connected) {
    const dot  = document.getElementById('api-dot');
    const text = document.getElementById('api-pill-text');
    dot.classList.toggle('connected', connected);
    text.textContent = connected ? 'Gemini Connected' : 'No API Key';
  }

  // Called from HTML onclick
  function toggleProfileMode() { Resume.toggleMode(); }
  function toggleManualEditor() { Letter.toggle(); }

  return { showToast, setLoading, switchTab, openApiModal, closeApiModal, updateApiStatus, toggleProfileMode, toggleManualEditor };
})();