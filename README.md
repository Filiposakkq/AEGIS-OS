# AEGIS OS

A fake "secure workstation" for the fictional **AEGIS Directorate**, played in the browser. You log in as Operator A-7742-06 and look around a desktop with windows, files, an archive of 200 classified records, an inbox, a terminal, an AI analyst (AEGIS-9), camera feeds and a rumor database. Somewhere in it is a sealed record, `0x00`, and the reason every clock on the network is eleven minutes wrong.

It is a static site: plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Run it

- **On your computer:** open `index.html` in a browser. It works straight from the file (`file://`), with no server needed.
- **GitHub Pages:** Settings → Pages → Deploy from branch → `main`, folder `/ (root)`.
- **Local server (optional):** `python3 -m http.server` in this folder, then open http://localhost:8000.

On a phone (narrower than 700px) the desktop becomes an app grid. Apps open full-screen one at a time, and **‹ Back** closes them. On wider screens you get the normal desktop: drag windows by the title bar and double-click to open files.

### Spoiler: the main puzzle
Open the **Secure Terminal** and type `audit`, then `unlock 0x00`, then `open 0x00`. AEGIS-9 will hint at this if you ask it about the missing record.

## File map

| Path | What it is |
|---|---|
| `index.html` | Page skeleton: top bar, desktop, taskbar, start menu, lock screen. Loads the scripts below in order. |
| `css/style.css` | All styles. The phone layout is the `body.mobile` block at the end. |
| `js/app.js` | All behaviour: windows, apps, explorer, terminal, AEGIS-9, feeds, boot screen. The image paths are in the `A` table at the top. |
| `js/data/archive.js` | The 200 archive records (one per line), the sealed record `hidden` (0x00), and the `crossLinks` table. |
| `js/data/messages.js` | Secure Comms inbox. |
| `js/data/rumors.js` | Rows of `Conspiracy_Tracking.db`. |
| `img/` | Wallpaper, logo, taskbar icons and the 14 evidence photos. |
| `docs/LORE.md` | The world bible: factions, projects, timeline, characters and the answers to the mysteries. |
| `docs/IMAGES.md` | Every image slot, with its size and a ready-to-paste prompt for generating a replacement. |

## Editing

- **Add or change a record:** edit a line in `js/data/archive.js`. Every record needs `id`, `title`, `file`, `folder` (one of the folders listed in `js/app.js`), `class`, `status`, `date`, `size`, `subject`, `body`, `evidence`, `assessment` and `annex`. `photos`, `lore` and `related` are optional. Put each link in `related` on one side only; the app adds the link back automatically.
- **Replace an image:** save the new file over the old one in `img/` with the same name. See `docs/IMAGES.md`.
- Keep the lore consistent with `docs/LORE.md`.

Everything here is fiction. The rumor database refers to real-world conspiracy theories only to label them as unsupported.
