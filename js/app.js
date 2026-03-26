let currentView = 'calendar';

function switchView(v) {
  currentView = v;
  document.getElementById('view-cal').style.display    = v === 'calendar' ? '' : 'none';
  document.getElementById('view-habits').style.display = v === 'habits'   ? '' : 'none';
  document.getElementById('nav-cal').classList.toggle('active',    v === 'calendar');
  document.getElementById('nav-habits').classList.toggle('active', v === 'habits');

  if (v === 'calendar') renderCalendar();
  if (v === 'habits')   renderHabitsView();
}

function refreshAll() {
  renderStats();
  if (currentView === 'calendar') renderCalendar();
  if (currentView === 'habits')   renderHabitsView();
}

function showToast(msg, type) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className   = 'toast ' + (type || 'success');
  toast.style.display = 'block';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  renderCalendar();
});
