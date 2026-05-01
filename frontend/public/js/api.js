/* api.js — HTTP helpers & API key management */
const API = (() => {
  let _key = '';

  function getKey() { return _key || localStorage.getItem('cc_api_key') || ''; }

  function setKey(k) {
    _key = k;
    if (k) localStorage.setItem('cc_api_key', k);
    else    localStorage.removeItem('cc_api_key');
  }

  async function request(method, path, body = null, isForm = false) {
    const opts = { method, headers: {} };
    if (body && !isForm) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    } else if (body && isForm) {
      opts.body = body; // FormData — browser sets Content-Type automatically
    }
    const res = await fetch(path, opts);
    return res.json();
  }

  async function validateKey() {
    const k = document.getElementById('api-key-input').value.trim();
    if (!k) { UI.showToast('Enter an API key first', 'error'); return; }

    const btn     = document.querySelector('#api-modal .btn-primary');
    const infoBox = document.getElementById('api-info-box');
    btn.disabled  = true;
    infoBox.style.display = 'block';
    infoBox.className     = 'info-box';
    infoBox.textContent   = 'Testing key…';

    try {
      const data = await request('POST', '/api/gemini/validate', { apiKey: k });
      if (data.success) {
        infoBox.className   = 'info-box success';
        infoBox.textContent = '✅ API key is valid and connected!';
        setKey(k);
        UI.updateApiStatus(true);
      } else {
        infoBox.className   = 'info-box error';
        infoBox.textContent = '❌ ' + (data.error || 'Invalid key');
      }
    } catch (e) {
      infoBox.className   = 'info-box error';
      infoBox.textContent = '❌ Server error: ' + e.message;
    }
    btn.disabled = false;
  }

  function saveKey() {
    const k = document.getElementById('api-key-input').value.trim();
    setKey(k);
    UI.updateApiStatus(!!k);
    UI.closeApiModal();
    if (k) UI.showToast('API key saved!', 'success');
  }

  return { getKey, setKey, request, validateKey, saveKey };
})();