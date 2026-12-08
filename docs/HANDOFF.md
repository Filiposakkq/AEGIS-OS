# Handoff: where the project stands

Read this first in a new chat. Last updated after PR #45 (all work merged into `main`; nothing open).

## State

- Static game, no build step: open `index.html` (works from `file://`). Story and world: `docs/LORE.md`.
- Built and merged: console and phone UI, archive and records, clearance and read-ins, secure phone with voiced calls, Print & Burn, shift work, induction day, Personnel Directory with dossiers and badge photos, Evidence Board with evidence cards and the **Case** tab, **Air Watch** and **Site Control** (tiers 1 and 2 of the facility controls, each behind a qualification: simulator, read-in, check ride; Site Control has a live floor plan and a power diagram), save backup files, a hint when you are stuck, room tone per app, handbook.
- Tests: `node tests/run.js` (Playwright, Chromium). `story` also checks every record link points to a real record.
- Timers in `js/*.js` start with `every(fn, ms)` (in `js/sound.js`), not a top-level `setInterval`: a timer that fires before `js/app.js` has loaded crashes on its globals.
- Live copy: the claude.ai artifact (multi-file). Publish only the changed served files (not `tests/`, `docs/`, `tools/`, `README.md`).

## Images

- In the game: `img/*.jpg` (records, see `docs/IMAGES.md`) and `img/people/*.jpg` (badge photos; ids listed in `portraits` in `js/data/people.js`).
- **Parked:** the second set in `docs/EVIDENCE-PHOTOS.md` (camera stills, exhibits, floor plans, 1989 crew photo, places). Nothing in the game uses it, so the game is complete without it. A first batch was reviewed; see the notes at the end of that file before trying again.

## Voices

Clips in `audio/voice/`, manifest `js/data/voices.js`. New or changed call lines play the browser's speech voice until clips are made:
`node tools/voices/collect.js > lines.json`, then `python3 tools/voices/make.py lines.json <model dir>` (setup in the header of `make.py`; get the Kokoro model from the kokoro-onnx GitHub releases, Hugging Face may be blocked). On phones every clip must go through the shared `vox` element in `js/sound.js`, or only the first line plays.

## Conventions

- Plain classic scripts sharing globals; data in `js/data/`, code in `js/`. A new app touches `apps`, `shortName`, `appGroups`, `content()` and the window size in `js/app.js`, plus `REFRESHABLE` in `js/console.js`.
- Story hooks: `storyEvent('name')` fires `storyMessages` and `callScript` entries with `on: 'name'`.
- Prettier on JS, CSS and tests only, never on `index.html`.
- One small test for new logic; add new test files to the plan in `tests/run.js`.
- Workflow per batch: test, commit, push the working branch, PR into `main`, merge, publish changed files.

## Next (pick one)

1. **Facility tier 3** (gate it with a qualification too: add an entry to `QUALS` in `js/data/quals.js`): other sites: VANTA-3 runway and hangar doors, North Relay links, KESTREL and the SKATE-4 ROV (`RADAR_TIERS` in `js/data/radar.js`; tier 2 is `js/site.js`, copy its shape). Then tier 4 (major actions: site lockdown, evacuation, the archive clock's source).
2. **Morning briefing read aloud.**
3. The ideas in `docs/IDEAS.md`: the 15:00Z ending, the log that knows what you will do.
4. Czech translation.
