/* main.js — App initialization */
document.addEventListener('DOMContentLoaded', () => {

  // Restore saved API key from localStorage
  const savedKey = localStorage.getItem('cc_api_key');
  if (savedKey) {
    API.setKey(savedKey);
    UI.updateApiStatus(true);
    document.getElementById('api-key-input').value = savedKey;
  }

  // Set today's date in manual editor
  document.getElementById('m-date').value =
    new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Setup drag-and-drop for both drop zones
  setupDropZone('drop-zone',    'resume-file');
  setupDropZone('ats-drop-zone','ats-file');

  // Close modal on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.getElementById('api-modal').classList.remove('open');
  });
});

function setupDropZone(zoneId, inputId) {
  const zone = document.getElementById(zoneId);
  if (!zone) return;

  zone.addEventListener('dragover', e => {
    e.preventDefault();
    zone.classList.add('over');
  });
  zone.addEventListener('dragleave', () => {
    zone.classList.remove('over');
  });
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('over');
    const file = e.dataTransfer.files[0];
    if (!file) return;
    // Inject file into the hidden input and trigger the change handler
    const input = document.getElementById(inputId);
    const dt    = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}