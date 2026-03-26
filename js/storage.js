const HABITS_KEY      = 'hc-habits-v1';
const COMPLETIONS_KEY = 'hc-completions-v1';

function loadHabits() {
  try { return JSON.parse(localStorage.getItem(HABITS_KEY) || '[]'); }
  catch { return []; }
}

function saveHabits(habits) {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

function loadCompletions() {
  try { return JSON.parse(localStorage.getItem(COMPLETIONS_KEY) || '{}'); }
  catch { return {}; }
}

function saveCompletions(completions) {
  localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(completions));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── BACKUP & RESTORE ───

function backupData() {
  const data = {
    version:    1,
    exportedAt: new Date().toISOString(),
    habits:     loadHabits(),
    completions: loadCompletions()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `habit-calendar-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function restoreData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!Array.isArray(data.habits) || typeof data.completions !== 'object') {
        throw new Error('Invalid backup file format');
      }
      saveHabits(data.habits);
      saveCompletions(data.completions);
      event.target.value = '';
      refreshAll();
      showToast('Backup restored successfully!', 'success');
    } catch (err) {
      showToast('Could not restore: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}
