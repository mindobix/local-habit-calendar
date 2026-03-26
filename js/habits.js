const PILL_COLORS = [
  { id: 'indigo',      label: 'Indigo',      bg: '#6366f1' },
  { id: 'emerald',     label: 'Emerald',     bg: '#10b981' },
  { id: 'rose',        label: 'Rose',        bg: '#f43f5e' },
  { id: 'amber',       label: 'Amber',       bg: '#f59e0b' },
  { id: 'sky',         label: 'Sky',         bg: '#0ea5e9' },
  { id: 'violet',      label: 'Violet',      bg: '#8b5cf6' },
  { id: 'pink',        label: 'Pink',        bg: '#ec4899' },
  { id: 'teal',        label: 'Teal',        bg: '#14b8a6' },
  { id: 'orange',      label: 'Orange',      bg: '#f97316' },
  { id: 'cyan',        label: 'Cyan',        bg: '#06b6d4' },
  { id: 'lime',        label: 'Lime',        bg: '#84cc16' },
  { id: 'red',         label: 'Red',         bg: '#ef4444' },
  { id: 'fuchsia',     label: 'Fuchsia',     bg: '#d946ef' },
  { id: 'blue',        label: 'Blue',        bg: '#3b82f6' },
  { id: 'green',       label: 'Green',       bg: '#22c55e' },
  { id: 'yellow',      label: 'Yellow',      bg: '#eab308' },
  { id: 'coral',       label: 'Coral',       bg: '#ff6b6b' },
  { id: 'mint',        label: 'Mint',        bg: '#00d9a3' },
  { id: 'lavender',    label: 'Lavender',    bg: '#a78bfa' },
  { id: 'peach',       label: 'Peach',       bg: '#fb923c' },
  { id: 'cerulean',    label: 'Cerulean',    bg: '#38bdf8' },
  { id: 'chartreuse',  label: 'Chartreuse',  bg: '#a3e635' },
  { id: 'crimson',     label: 'Crimson',     bg: '#dc2626' },
  { id: 'gold',        label: 'Gold',        bg: '#f4b942' },
];

function getPillColor(id) {
  return PILL_COLORS.find(c => c.id === id) || PILL_COLORS[0];
}

// ─── HABITS VIEW ───

function renderHabitsView() {
  const habits      = loadHabits();
  const completions = loadCompletions();
  const el          = document.getElementById('habits-view');

  if (habits.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">&#10003;</div>
        <div class="empty-state-text">No habits yet</div>
        <div class="empty-state-sub">Click "+ Add Habit" in the header to get started</div>
      </div>`;
    return;
  }

  // Count all-time completions per habit
  const counts = {};
  for (const ids of Object.values(completions)) {
    for (const id of ids) counts[id] = (counts[id] || 0) + 1;
  }

  el.innerHTML = `
    <div class="habits-section-hdr">${habits.length} Habit${habits.length !== 1 ? 's' : ''}</div>
    <div class="habits-grid">
      ${habits.map(h => {
        const pill = getPillColor(h.color);
        return `
          <div class="habit-card">
            <div class="habit-card-left">
              <div class="habit-pill-preview" style="background:${pill.bg}">${escHtml(h.name)}</div>
              ${h.notes ? `<div class="habit-card-notes">${escHtml(h.notes)}</div>` : ''}
            </div>
            <div class="habit-card-right">
              <div class="habit-stat">
                <span class="habit-stat-val">${counts[h.id] || 0}</span>
                <span class="habit-stat-lbl">check-ins</span>
              </div>
              <button class="btn btn-ghost btn-sm" onclick="openHabitModal('${h.id}')">Edit</button>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

// ─── HABIT MODAL ───

function openHabitModal(id) {
  const habits = loadHabits();
  const habit  = id ? habits.find(h => h.id === id) : null;

  document.getElementById('habit-modal-title').textContent = habit ? 'Edit Habit' : 'Add Habit';
  document.getElementById('h-id').value    = habit ? habit.id    : '';
  document.getElementById('h-name').value  = habit ? habit.name  : '';
  document.getElementById('h-notes').value = habit ? (habit.notes || '') : '';

  const selectedColor = habit ? habit.color : pickNextColor();
  document.getElementById('h-color').value = selectedColor;
  document.getElementById('h-delete-btn').style.display = habit ? 'block' : 'none';

  renderColorPicker(selectedColor);
  document.getElementById('habit-overlay').classList.add('open');
  setTimeout(() => document.getElementById('h-name').focus(), 60);
}

function pickNextColor() {
  const habits = loadHabits();
  const used   = habits.map(h => h.color);
  const unused = PILL_COLORS.find(c => !used.includes(c.id));
  return unused ? unused.id : PILL_COLORS[habits.length % PILL_COLORS.length].id;
}

function renderColorPicker(selected) {
  document.getElementById('h-color-picker').innerHTML = PILL_COLORS.map(c => `
    <button type="button"
      class="color-swatch${c.id === selected ? ' selected' : ''}"
      style="background:${c.bg}"
      title="${c.label}"
      onclick="selectColor('${c.id}')">
    </button>`).join('');
}

function selectColor(id) {
  document.getElementById('h-color').value = id;
  renderColorPicker(id);
}

function closeHabitModal(event) {
  if (event && event.target !== document.getElementById('habit-overlay')) return;
  document.getElementById('habit-overlay').classList.remove('open');
}

function saveHabit() {
  const id    = document.getElementById('h-id').value.trim();
  const name  = document.getElementById('h-name').value.trim();
  const color = document.getElementById('h-color').value;
  const notes = document.getElementById('h-notes').value.trim();

  if (!name) {
    document.getElementById('h-name').focus();
    document.getElementById('h-name').style.borderColor = 'var(--red)';
    setTimeout(() => document.getElementById('h-name').style.borderColor = '', 1200);
    return;
  }

  const habits = loadHabits();
  if (id) {
    const idx = habits.findIndex(h => h.id === id);
    if (idx >= 0) habits[idx] = { ...habits[idx], name, color, notes };
  } else {
    habits.push({ id: uid(), name, color, notes });
  }
  saveHabits(habits);
  document.getElementById('habit-overlay').classList.remove('open');
  refreshAll();
  showToast(id ? 'Habit updated.' : 'Habit added!', 'success');
}

function deleteHabit() {
  const id = document.getElementById('h-id').value;
  if (!id) return;
  if (!confirm('Delete this habit and all its check-in history? This cannot be undone.')) return;

  let habits = loadHabits();
  habits = habits.filter(h => h.id !== id);
  saveHabits(habits);

  // Remove completions for deleted habit
  const completions = loadCompletions();
  for (const ds of Object.keys(completions)) {
    completions[ds] = completions[ds].filter(hid => hid !== id);
    if (completions[ds].length === 0) delete completions[ds];
  }
  saveCompletions(completions);

  document.getElementById('habit-overlay').classList.remove('open');
  refreshAll();
  showToast('Habit deleted.', 'success');
}
