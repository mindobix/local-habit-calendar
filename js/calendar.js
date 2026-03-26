const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

let curMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let calFilterIds = [];

function renderCalFilterBar() {
  const habits = loadHabits();
  const bar = document.getElementById('cal-filter-bar');
  if (!bar) return;
  if (habits.length === 0) { bar.innerHTML = ''; return; }

  const chips = habits.map(h => {
    const pill   = getPillColor(h.color);
    const active = calFilterIds.includes(h.id);
    const style  = active
      ? `background:${pill.bg};border-color:${pill.bg};color:#fff`
      : `border-color:${pill.bg};color:${pill.bg}`;
    return `<button class="cal-filter-chip" style="${style}" onclick="toggleCalFilter('${h.id}')">${escHtml(h.name)}</button>`;
  }).join('');

  const resetBtn = calFilterIds.length > 0
    ? `<button class="cal-filter-reset" onclick="resetCalFilter()">Reset</button>`
    : '';

  bar.innerHTML = chips + resetBtn;
}

function toggleCalFilter(id) {
  const idx = calFilterIds.indexOf(id);
  if (idx >= 0) calFilterIds.splice(idx, 1);
  else calFilterIds.push(id);
  renderCalendar();
}

function resetCalFilter() {
  calFilterIds = [];
  renderCalendar();
}

function renderCalendar() {
  const allHabits   = loadHabits();
  const completions = loadCompletions();
  const habits      = calFilterIds.length > 0
    ? allHabits.filter(h => calFilterIds.includes(h.id))
    : allHabits;
  const yr    = curMonth.getFullYear();
  const mo    = curMonth.getMonth();
  const today = new Date();

  document.getElementById('month-label').textContent = `${MONTH_NAMES[mo]} ${yr}`;

  const firstDow    = new Date(yr, mo, 1).getDay();
  const daysInMonth = new Date(yr, mo + 1, 0).getDate();
  const prevDays    = new Date(yr, mo, 0).getDate();

  let html = DAY_NAMES.map(d => `<div class="day-hdr">${d}</div>`).join('');

  // prev-month padding cells
  for (let i = firstDow - 1; i >= 0; i--) {
    html += `<div class="day-cell other-month"><div class="day-num">${prevDays - i}</div></div>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const ds = dateStr(yr, mo + 1, d);
    const done = (completions[ds] || []).filter(id => habits.find(h => h.id === id));

    const isToday = today.getFullYear() === yr && today.getMonth() === mo && today.getDate() === d;
    const allDone = habits.length > 0 && done.length === habits.length;

    let cls = 'day-cell clickable';
    if (isToday) cls += ' today';

    // Day number area
    let numHtml;
    if (isToday) {
      numHtml = `<div class="day-num">
        ${allDone ? '<span class="day-complete-badge">&#10003;</span>' : ''}
        <div class="day-today-dot">${d}</div>
      </div>`;
    } else {
      numHtml = `<div class="day-num">
        ${allDone ? '<span class="day-complete-badge">&#10003;</span>' : ''}
        <span>${d}</span>
      </div>`;
    }

    // Habit pills (show up to 4, then "+N more")
    const MAX_PILLS = 4;
    let pillsHtml = '';
    if (done.length > 0) {
      const shown = done.slice(0, MAX_PILLS);
      const extra = done.length - shown.length;
      const pillItems = shown.map(id => {
        const h    = habits.find(h => h.id === id);
        const pill = getPillColor(h.color);
        return `<div class="day-pill" style="background:${pill.bg}" title="${escHtml(h.name)}">${escHtml(h.name)}</div>`;
      }).join('');
      const moreTag = extra > 0 ? `<div class="day-pill-more">+${extra} more</div>` : '';
      pillsHtml = `<div class="day-pills">${pillItems}${moreTag}</div>`;
    }

    html += `<div class="${cls}" onclick="openDayModal('${ds}')">
      ${numHtml}
      ${pillsHtml}
    </div>`;
  }

  // next-month padding to complete the last row
  const totalCells = firstDow + daysInMonth;
  const rem = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let i = 1; i <= rem; i++) {
    html += `<div class="day-cell other-month"><div class="day-num">${i}</div></div>`;
  }

  document.getElementById('cal-grid').innerHTML = html;
  renderCalFilterBar();
  renderStats();
}

function renderStats() {
  const habits      = loadHabits();
  const completions = loadCompletions();
  const today  = new Date();
  const yr     = today.getFullYear();
  const mo     = today.getMonth();

  const todayDs    = dateStr(yr, mo + 1, today.getDate());
  const todayDone  = (completions[todayDs] || []).filter(id => habits.find(h => h.id === id)).length;
  const todayTotal = habits.length;

  // This month aggregates
  const daysInMonth = new Date(yr, mo + 1, 0).getDate();
  let monthTotal  = 0;
  let perfectDays = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const ds   = dateStr(yr, mo + 1, d);
    const done = (completions[ds] || []).filter(id => habits.find(h => h.id === id));
    monthTotal += done.length;
    if (habits.length > 0 && done.length === habits.length) perfectDays++;
  }

  // Current streak: consecutive days (going back from today) with ≥1 habit done
  let streak = 0;
  const cursor = new Date(today);
  while (true) {
    const ds   = dateStr(cursor.getFullYear(), cursor.getMonth() + 1, cursor.getDate());
    const done = (completions[ds] || []).filter(id => habits.find(h => h.id === id));
    if (done.length === 0) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const todayLabel = todayTotal === 0 ? '—' : `${todayDone} / ${todayTotal}`;
  const todayCls   = todayDone === todayTotal && todayTotal > 0 ? 'pos' : 'neu';

  document.getElementById('stats-bar').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Habits</div>
      <div class="stat-value neu">${habits.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Today</div>
      <div class="stat-value ${todayCls}">${todayLabel}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">This Month</div>
      <div class="stat-value neu">${monthTotal}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Perfect Days</div>
      <div class="stat-value ${perfectDays > 0 ? 'pos' : 'neu'}">${perfectDays}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Current Streak</div>
      <div class="stat-value ${streak > 0 ? 'pos' : 'neu'}">${streak > 0 ? streak + 'd' : '—'}</div>
    </div>`;
}

function shiftMonth(dir) {
  curMonth = new Date(curMonth.getFullYear(), curMonth.getMonth() + dir, 1);
  renderCalendar();
}

function jumpToday() {
  curMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  renderCalendar();
}

function dateStr(yr, mo, d) {
  return `${yr}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
