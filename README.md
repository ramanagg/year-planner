# Planner 2027

A planner in a single HTML file, covering 29 December 2026 to 31 December 2027. The planner itself needs no installation, internet connection or account.

## Features

- **Day:** hourly schedule, top 3 priorities, to-do list and notes
- **Year, Month and Week:** overview of your tasks and events
- **Goals:** yearly and monthly
- **Habits:** daily tick grid with monthly totals
- **Notes:** one page per month
- Backup, restore and print
- Light and dark themes, following your system setting

## Quick start

Double-click `Planner 2027.html` (or `index.html` if you renamed it). It opens in your browser.

## Run on a local server (optional)

From the folder containing the planner:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://localhost:8000/Planner%202027.html`, or `http://localhost:8000` if the file is named `index.html`. Press `Ctrl+C` to stop. On Windows, use `python` instead of `python3`.

## Custom local name (optional)

1. Add this line to `/etc/hosts` (Windows: `C:\Windows\System32\drivers\etc\hosts`), editing as administrator:

   ```
   127.0.0.1   planner.test
   ```

2. With the server above running, open `http://planner.test:8000` (add the file name if it is not `index.html`).

The hosts file accepts names only, not paths or ports. Avoid `.dev` names, because browsers force HTTPS on them.

## Your data

Entries are saved in your browser's `localStorage` under the key `planner-2027`. They are not written into the HTML file or sent to a server.

- Each browser and address keeps its own copy. A double-clicked file, `localhost` and `planner.test` do not share entries.
- Clearing site data erases entries. Private windows discard them when closed.
- Entries are not password-protected or encrypted.

### Backup and restore

1. Click **Save backup** to download `planner-2027-backup.json`.
2. Click **Restore backup** and choose that file. This replaces everything currently in the planner.

Back up regularly, and before changing browser, device or address.

## Troubleshooting

| Problem | What to try |
|---|---|
| Planner looks empty | Open it at the address and browser you used before, or restore a backup |
| Custom name does not load | Check the server is running, and type `http://` and the port |
| "Permission denied" on port 80 | Use port 8000, or run with `sudo` |
| "Address already in use" | Choose another port |
