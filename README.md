# Local Habit Calendar
WRITTEN 100% USING CLAUDE CODE

A personal habit tracking web application for building consistent routines — visualized on a monthly calendar, all in the browser, no server required.



## Features

- **Habit management** — Create habits with custom names, colors, and optional notes
- **Calendar view** — Monthly calendar showing completed habits per day as colored pills
- **Daily check-in** — Click any day to open a modal and mark habits as complete
- **Habit filter** — Click habit chips to focus the calendar on one or more habits
- **Stats bar** — At-a-glance totals: habit count, today's progress, monthly completions, perfect days, current streak
- **Habits view** — List all habits with all-time completion counts
- **JSON backup/restore** — Export and re-import all data



## Running the App

No installation, build step, or server needed.

**Option 1 — Open directly:**
Double-click `index.html` or open it via your browser (`File > Open File`).

**Option 2 — Serve locally (recommended for some browsers):**
```bash
# Python
python -m http.server 8080

# Node.js (npx)
npx serve .
```
Then open `http://localhost:8080`.

**Browser requirements:** Any modern browser with ES6 and localStorage support (Chrome 51+, Firefox 54+, Safari 10+, Edge 15+).



## Data Storage

All data is stored in your browser's `localStorage` under two keys:

| Key | Contents |
|-----|----------|
| `hc-habits-v1` | All habits (JSON array) |
| `hc-completions-v1` | Daily completion records (JSON object keyed by date) |

Use **Backup** (header button) to export a JSON snapshot, and **Restore** to reload it. Data is browser-local — it does not sync between devices or browsers.



## Project Structure

```
local-habit-calendar/
├── index.html          # App layout and markup
├── css/
│   └── styles.css      # Dark theme styling
└── js/
    ├── storage.js      # localStorage read/write, backup/restore, ID generation
    ├── calendar.js     # Calendar rendering, stats bar, habit filter
    ├── habits.js       # Habit list view, add/edit/delete form
    ├── modal.js        # Day modal interactions and completion toggling
    └── app.js          # App init, view switching, toast notifications
```



## Habits

Each habit has a **name**, a **color** (chosen from 26 options), and optional **notes**. When you add a habit, the app automatically assigns the next unused color from the palette.

To create a habit: click **+ Add Habit** in the header, fill in the form, and save.
To edit or delete: switch to the **Habits** view and click **Edit** on any habit card.

Deleting a habit permanently removes all of its completion history.



## Daily Tracking

Click any day cell in the calendar to open the day modal. From there you can check or uncheck each habit for that day. The modal shows a progress bar and completion percentage that updates in real time.

Days where every habit was completed display a checkmark badge on the calendar cell. Today's date is highlighted with the accent color.



## Stats Bar

| Stat | Description |
|------|-------------|
| **Total Habits** | Number of habits currently tracked |
| **Today** | How many habits you've completed today (X / Y) |
| **This Month** | Total habit completions across all days this month |
| **Perfect Days** | Days this month where every habit was completed |
| **Streak** | Consecutive days (ending today) with at least one completion |

When a habit filter is active, all stats update to reflect only the selected habits.



## Habit Filter

Colored habit chips appear above the calendar. Click one or more chips to filter the calendar and stats to those habits only. A **Reset** button appears to clear the filter.



## Backup File Format

```json
{
  "version": 1,
  "exportedAt": "2026-03-26T12:00:00.000Z",
  "habits": [
    {
      "id": "unique-id",
      "name": "Morning run",
      "color": "emerald",
      "notes": "At least 20 minutes"
    }
  ],
  "completions": {
    "2026-03-25": ["habit-id-1", "habit-id-2"],
    "2026-03-26": ["habit-id-1"]
  }
}
```



## Color Palette

26 colors are available for habits: Indigo, Emerald, Rose, Amber, Sky, Violet, Pink, Teal, Orange, Cyan, Lime, Red, Fuchsia, Blue, Green, Yellow, Coral, Mint, Lavender, Peach, Cerulean, Chartreuse, Crimson, Gold, and more.



## No Dependencies

This app uses zero external libraries or frameworks — pure HTML, CSS, and vanilla JavaScript.