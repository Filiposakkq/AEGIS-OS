# Handoff: where the project stands

Read this first in a new chat. Last updated after PR #53 (all work merged into `main`; nothing open).

## State

- Static game, no build step: open `index.html` (works from `file://`). Story and world: `docs/LORE.md`.
- Built and merged: console and phone UI, archive and records, clearance and read-ins, secure phone with voiced calls, Print & Burn, shift work, induction day, Personnel Directory with dossiers and badge photos, Evidence Board with evidence cards and the **Case** tab, **Air Watch**, **Site Control** and **Outstations** (tiers 1–3 of the facility controls, each behind a qualification: simulator, read-in, check ride; Site Control has a blueprint floor plan with doors in the walls and a one-line power diagram; every diagram zooms and pans via `js/zoom.js`, and on a phone the side pane is a bottom sheet), save backup files, a hint when you are stuck, room tone per app, handbook.
- Tests: `node tests/run.js` (Playwright, Chromium). `story` also checks every record link points to a real record.
- Timers in `js/*.js` start with `every(fn, ms)` (in `js/sound.js`), not a top-level `setInterval`: a timer that fires before `js/app.js` has loaded crashes on its globals.
- Live copy: the claude.ai artifact (multi-file), slug `ae4b5430-a806-4f61-9c35-14529e5cf347`, live version `1796745598-13ef` after PR #53 (read it with `get_artifact` before publishing; read mode is owner). Publish only the changed served files (not `tests/`, `docs/`, `tools/`, `README.md`) with `publish_files` in patch mode.
- The full test run takes several minutes: start it in the background and wait on its output file.

## Images

- In the game: `img/*.jpg` (records, see `docs/IMAGES.md`) and `img/people/*.jpg` (badge photos; ids listed in `portraits` in `js/data/people.js`).
- **Parked:** the second set in `docs/EVIDENCE-PHOTOS.md` (camera stills, exhibits, floor plans, 1989 crew photo, places). Nothing in the game uses it, so the game is complete without it. A first batch was reviewed; see the notes at the end of that file before trying again.

## Voices

Clips in `audio/voice/`, manifest `js/data/voices.js`. New or changed call lines play the browser's speech voice until clips are made:
`node tools/voices/collect.js > lines.json`, then `python3 tools/voices/make.py lines.json <model dir>` (setup in the header of `make.py`; get the Kokoro model from the kokoro-onnx GitHub releases, Hugging Face may be blocked). On phones every clip must go through the shared `vox` element in `js/sound.js`, or only the first line plays.

## Diagrams (PR #47)

- Floor plan data: `SITE_PLAN` in `js/data/site.js`, per level. Rooms are `[name, number, x, y, w, h, furniture, air zone, door, waypoints]`; doors are `[id, x, y, h|v|hatch, swing ±1, room it opens into]` and must sit on a wall line (a test checks). Drawing and walkers: `js/siteplan.js`; power one-line: `js/sitepower.js`.
- Zoom: `zpAttrs(name, x0, y0, W, H)` on the `<svg>` plus `zpCtl(name)` after it, inside `.zp-wrap` (`js/zoom.js`). Redraw in place (update attributes) where possible so the view and CSS transitions survive; a full redraw keeps the zoom by name.
- Taps on a zoomable diagram must be `click` handlers (a drag swallows the click); convert screen points with `zpPoint(svg, x, y)`.
- Airfield geometry is fixed: runway x 15–145, y 40–50 (`outOnRwy` in `js/out.js`) and the vehicle paths in `OUT_VEH`. Move them together or the out tests fail.
- Loose ends: no separate door close-up view (zoom in instead); the phone bottom sheet's fold-down handle was not tried on a real device; a few labels touch at some zoom levels (D-10 label and its camera on Sublevel 4).

## Conventions

- Plain classic scripts sharing globals; data in `js/data/`, code in `js/`. A new app touches `apps`, `shortName`, `appGroups`, `content()` and the window size in `js/app.js`, plus `REFRESHABLE` in `js/console.js`.
- Story hooks: `storyEvent('name')` fires `storyMessages` and `callScript` entries with `on: 'name'`.
- Prettier on JS, CSS and tests only, never on `index.html`.
- One small test for new logic; add new test files to the plan in `tests/run.js`.
- Workflow per batch: test, commit, push the working branch, PR into `main`, merge, publish changed files.

## Audit pass (PR #49)

- Minimise works again on the desktop (`.window.min` needs `!important`: console windows set their own `display: grid`) and has a visible − button on the phone (‹ Back still closes).
- Triage buttons say what each desk owns (`triageDeskInfo` in `js/data/shift.js`); a wrong route says why.
- Badge & Door Log on the phone: help and the picked swipe sit above the plan.
- Rewrote meta and AI-sounding lines (app intros in `js/views.js`, several call and message lines). The changed call lines have new voice clips.
- Not yet reviewed line by line: the 225 record bodies in `js/data/archive.js` and the Handbook pages.

## Clarity pass (PR #51)

- **Mission Control** (`missionApp()` in `js/views.js`) is now the objectives screen: the job, the win condition, case rank and what the next rank opens, then `guideTasking()`. Induction ends by opening it.
- **First-visit cards:** `content(id)` in `js/app.js` is `appIntro(id) + appBody(id)`. `appIntro` (end of `js/guide.js`) shows `guideHow[id]` until **Got it** adds the id to `progress.intros`. Skipped ids: `INTRO_SKIP`.
- `guideHow` in `js/data/guide.js` was rewritten in plain words for every app (cables, desks, precedence, read-ins, squawk, guard, AOS/LOS…). Background screens say so.
- The Vault lists the sealed records (`sealedList()` in `js/views.js`). Brief, Cables and the Watchfloor have one-line explanations.
- More AI-sounding lines rewritten (records' "leading explanation" assessments, AEGIS-9 answers, sealed annexes). No call lines changed, so no new voice clips.

## Help features (PR #53)

- **First hour:** `firstHour()` in `js/guide.js`, shown at the top of `guideTasking()` until all six steps are done.
- **Tap-to-define:** `markTerms(w)` in `js/guide.js` runs from `afterRender` (js/phone.js) on both layouts. Terms: `guideAbbr` plus glossary `TERM` entries, minus `TERM_SKIP`. Areas: `TERM_AREAS`. First use per area only.
- **Stuck? hints:** `stuckBar(id)` is part of `content(id)`. Static hints: `puzzleHints` in `js/data/guide.js`; Board and Compare build theirs in `hintsFor()`. Counts live in `progress.stuck`, keyed per question for Board and Compare. `settings.help` (on / nohints / off) sets `body.no-hints` / `body.no-help`, which hide hints, cards and term underlines with CSS.
- **Live background screens:** `liveScreens()` in `js/views.js` updates `[data-load]` bars, `[data-jit]` numbers and GPU columns every 1.5 s (skipped in calm mode). Network map `netMap()`, orbit SVG, racks and coolant are CSS/SVG animations.

## Next (pick one)

1. **Facility tier 4** (major actions: site lockdown, evacuation, cutting JANUS off the clocks). Gate it with a `QUALS` entry in `js/data/quals.js`; copy the shape of `js/out.js`. KESTREL and the SKATE-4 ROV were left out of tier 3 on purpose (the user was unsure).
2. **Morning briefing read aloud.**
3. **Diagram polish:** a door close-up panel (reader, swipe, bolt) when a door is selected; Badge & Door Log's floor plan in `js/intel.js` still uses the old style.
4. The ideas in `docs/IDEAS.md`: the 15:00Z ending, the log that knows what you will do.
5. Czech translation.
