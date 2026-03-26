let activeDayStr = null;

function openDayModal(ds) {
  activeDayStr = ds;

  const [yr, mo, d] = ds.split('-').map(Number);
  const date     = new Date(yr, mo - 1, d);
  const dayLabel = date.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  document.getElementById('day-modal-title').textContent = dayLabel;
  document.getElementById('day-modal-sub').textContent   = '';

  renderDayModalBody(ds);
  document.getElementById('day-overlay').classList.add('open');
}

function renderDayModalBody(ds) {
  const habits      = loadHabits();
  const completions = loadCompletions();
  const done        = (completions[ds] || []).filter(id => habits.find(h => h.id === id));
  const body        = document.getElementById('day-modal-body');

  if (habits.length === 0) {
    body.innerHTML = `
      <div class="empty-state" style="padding:40px 0">
        <div class="empty-state-text">No habits yet</div>
        <div class="empty-state-sub">Add habits to start tracking your progress</div>
      </div>`;
    return;
  }

  const pct     = Math.round(done.length / habits.length * 100);
  const allDone = done.length === habits.length;

  body.innerHTML = `
    <div class="day-progress-wrap">
      <div class="day-progress-info">
        <span>${done.length} of ${habits.length} completed</span>
        ${allDone ? '<span class="day-all-done">All done! &#10003;</span>' : `<span>${pct}%</span>`}
      </div>
      <div class="day-progress-track">
        <div class="day-progress-fill${allDone ? ' full' : ''}" style="width:${pct}%"></div>
      </div>
    </div>
    <div class="day-habit-list">
      ${habits.map(h => {
        const pill    = getPillColor(h.color);
        const checked = done.includes(h.id);
        const checkStyle = checked
          ? `background:${pill.bg};border-color:${pill.bg}`
          : '';
        return `
          <div class="day-habit-row${checked ? ' checked' : ''}" onclick="toggleHabit('${h.id}', '${ds}')">
            <div class="day-habit-check" style="${checkStyle}">
              ${checked ? '&#10003;' : ''}
            </div>
            <div class="day-habit-pill" style="background:${pill.bg}">${escHtml(h.name)}</div>
            ${h.notes ? `<div class="day-habit-notes">${escHtml(h.notes)}</div>` : ''}
          </div>`;
      }).join('')}
    </div>`;
}

function closeDayModal(event) {
  if (event && event.target !== document.getElementById('day-overlay')) return;
  document.getElementById('day-overlay').classList.remove('open');
  activeDayStr = null;
}

function toggleHabit(habitId, ds) {
  const completions = loadCompletions();
  if (!completions[ds]) completions[ds] = [];

  const idx = completions[ds].indexOf(habitId);
  if (idx >= 0) {
    completions[ds].splice(idx, 1);
    if (completions[ds].length === 0) delete completions[ds];
  } else {
    completions[ds].push(habitId);
  }

  saveCompletions(completions);

  // Update the modal in-place and refresh the calendar grid behind it
  renderDayModalBody(ds);
  renderCalendar();
}
