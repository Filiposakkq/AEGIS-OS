# Handoff: where the project stands

Read this first in a new chat. Last updated after PR #42 (all work merged into `main`; nothing open).

## State

- Static game, no build step: open `index.html` (works from `file://`). Story and world: `docs/LORE.md`.
- Built and merged: console and phone UI, archive and records, clearance and read-ins, secure phone with voiced calls, Print & Burn, shift work, induction day, Personnel Directory with dossiers and badge photos, Evidence Board with evidence cards and the **Case** tab, **Range Control** (tier 1 of the facility controls), handbook.
- Tests: `node tests/run.js` (Playwright, Chromium). `display` and `intel` can flake under load; rerun them alone (`node tests/display.test.js`).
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

1. **Range Control tier 2:** K-17 site controls: doors and lockdown, cameras, power and generator, Sublevel 4 air, the time service (`RADAR_TIERS` in `js/data/radar.js`). Then tier 3 (other sites) and tier 4 (major actions).
2. **Morning briefing read aloud**, and ambient sound.
3. The ideas in `docs/IDEAS.md`: the 15:00Z ending, the log that knows what you will do.
4. Czech translation.
