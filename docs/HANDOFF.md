# Handoff: where the project stands

Read this first in a new chat. Last updated after PR #71 (all work merged into `main`; nothing open).

## State

- Static game, no build step: open `index.html` (works from `file://`). Story and world: `docs/LORE.md`.
- Built and merged: console and phone UI, archive and records, clearance and read-ins, secure phone with voiced calls, Print & Burn, shift work, induction day, Personnel Directory with dossiers and badge photos, Evidence Board with evidence cards and the **Case** tab, **Air Watch**, **Site Control**, **Outstations** and **Site Command** and **Survey Control** (tiers 1–5 of the facility controls, each behind a qualification: simulator, read-in, check ride; Site Control has a blueprint floor plan with doors in the walls and a one-line power diagram; every diagram zooms and pans via `js/zoom.js`, and on a phone the side pane is a bottom sheet), save backup files, a hint when you are stuck, room tone per app, handbook.
- Tests: `node tests/run.js` (Playwright, Chromium). `story` also checks every record link points to a real record.
- Timers in `js/*.js` start with `every(fn, ms)` (in `js/sound.js`), not a top-level `setInterval`: a timer that fires before `js/app.js` has loaded crashes on its globals.
- Live copy: the claude.ai artifact (multi-file), slug `ae4b5430-a806-4f61-9c35-14529e5cf347`, live version `1796922775-586d` after a direct push to main (Batch E part 5; PR creation failed with GitHub 500s) (read it with `get_artifact` before publishing; read mode is owner). Publish only the changed served files (not `tests/`, `docs/`, `tools/`, `README.md`) with `publish_files` in patch mode.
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
- Loose ends: the phone bottom sheet's fold-down handle was not tried on a real device; a few labels touch at some zoom levels (D-10 label and its camera on Sublevel 4).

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

## Tier 4 and audit (PR #55)

- **Site Command** (`js/cmd.js`, data `js/data/cmd.js`, qualification `QUALS.cmd`, mentor Petrov): issued at case rank REFERENCE. Situations (`CMD_SIT`) each have one right action: evacuate, lock down, cut JANUS off the clocks, report, or do nothing. Lockdown and the cut need the authenticator from the day's code card (`cmdCard`, grid square like C4). A fire lifts a lockdown; the slew situation needs the clock log printed before the cut. Training cuts are pretend (`cmdTrainCut`). Tabs: site map with evacuation arrows, clocks diagram, code card, log. Test: `tests/cmd.test.js`.
- Unopened apps show a dot (`progress.apps`, set in `openApp`; `railMeta` in `js/shell.js`).
- Empty Evidence Board offers starter cards (`boardStarters()` in `js/wall.js`).
- Site Control: a door close-up (`siteDoorCloseup` in `js/site.js`: frame, leaf, bolt, reader LED, exit button). Badge & Door Log's plan (`planHtml` in `js/intel.js`) now draws the same `SITE_PLAN` blueprint with swipe counts on the doors.
- Score rule in one place: `SCORE_RULE` in `js/extras.js`; facility desks add 2 per right call, up to 40 per desk.
- Fixed in the audit: wrong Stuck? hints (sync, tapes, access log), SR-11 is a strontium optical clock (not caesium), channel 03 carrier dates from 1989, tier text no longer says tier 2 does lockdowns. SR-11 is a module type: JANUS has them too, so the trusted clock is called "the site master".
- Still not read line by line: record bodies (only scanned for dates, ids, names and numbers).

## Progression and tier 5 (PR #57)

- **Apps issued as you rise:** `APP_ISSUE` in `js/data/ladder.js` (unlisted apps are core). `appIssued(id)` in `js/ladder.js`; unissued apps are hidden from the rail, phone home and start menu by a style element (`issueStyle`), dropped from search, and opening one shows why and goes to Mission Control. `issueTick` (every 2 s) announces new apps. Apps already opened stay issued (old saves). `settings.issue` = `rank` or `all`; tests get `all` because they set `aegis-induct` to `skip`.
- **Duty grade:** `dutyGrade()` = desks qualified in order (`DUTY_DESKS`, names in `DUTY`). Each `QUALS` entry may have `after` (the desk before) and `comp` (a read-in); `qualMissing(k)` lists what is missing and `qualClosed(k)` draws it on every closed desk. A desk already started keeps going.
- **Ladders view:** `laddersHtml()` in Mission Control and the Handbook section **Ranks, grades & clearance**.
- **Clearance gates:** Tape Deck needs NIGHTGLASS; Signal Intercept's channel 03 needs NIGHTGLASS (the 0x03 hint says so); Survey Control needs **KESTREL**, a new compartment in `compDefs` offered only to a Duty Commander read into NIGHTGLASS (`eligibility`, `decide` in `js/security.js`).
- **Survey Control** (`js/kes.js`, data `js/data/kes.js`, `QUALS.kes`, mentor Sato). Side view, Weather tab with the forecast, situations with one right action. Test: `tests/kes.test.js`.
- Fixed: desk tabs moved into the console side nav did nothing for Site Control, Outstations and Site Command (handlers checked the app's own container; now the window).

## Ranks and dependencies (PR #59)

- **Rank requirements:** `ranks` in `js/data/extras.js` can need `sealed` (records restored) and `theories` (board theories proven) besides points: SENIOR ANALYST needs 1 sealed, INVESTIGATOR 2 sealed and 1 theory (records alone are 225 points, enough to skip the story). `rankNeed(i)`, `rankNeedTxt(i)`, `rankNow()` in `js/extras.js`; `progress.rank` never drops, so old saves keep their rank.
- **Promotion moment:** `promote('rank'|'duty', i)` in `js/ladder.js` shows a card (insignia, stamp, memo, the apps it issues) that never blocks the desk: only its buttons take taps; it closes after 9 s, on Continue or Escape, and queues. Sound clip `promote` in `js/sound.js`. Called from `checkRank()` and a passed check ride.
- **Dependency fixes:** Time Sync is core (clock duty and the ticker send Trainees there); Case Closure is also issued once 4 sealed records are restored (`story` in `APP_ISSUE`); the Handbook app list shows what each locked app needs; desk texts name the desk you must qualify on first.

## Batch 7: navigation, records, the world (PR #61)

- **Voices:** `tools/voices/make.py` now voices one sentence at a time with a 0.42 s pause (0.5 s after ? and !); every clip was regenerated.
- **Navigation:** app groups in the rail, phone home and start menu fold (tap the heading; `aegis-rail-folds` in localStorage). New group STATIONS; a group with no issued apps hides its heading. The "What this is" strip is a `<details>`: open on a first visit, one tappable line after Got it.
- **Who you are:** an analyst from Node K-12 seconded at Arendt's request; reports to Arendt (outside the K-17 chain). In Mission Control (`WHO_YOU_ARE` in `js/data/ladder.js`), Arendt's first message, the Handbook and your dossier.
- **Records:** `recordWhy` (end of `js/data/archive.js`): an IN PLAIN WORDS box for the 49 records the story leans on. Figure captions under images (`figCaps` in `js/records.js`), and a reason on every cross-reference (`linkWhy`). Fixed: a record's STATUS was unreadable on paper.
- **Medals:** `MEDALS` in `js/data/ladder.js`, awarded by `medalTick()` in `js/ladder.js` with a promotion card; shelf in Mission Control (outlines for missing ones). Rank chevrons on your badge and the lock screen (`rankPips`, `lockRank`). Career record printout from Print & Burn or Mission Control (`printCareer`); it is SECRET paper like any other.
- **Strikes and trust** (`js/quals.js`): every desk infraction while qualified is a strike; 3 stand you down (`deskStrike`): the desk goes back to a check ride and the duty grade drops. `progress.trust[mentor]` from −5 to 5 changes the retry wait and the review's tone; shown in the mentor's personnel file.
- **The world** (`js/world.js`): storm fronts (`stormStart`) ground the alert pair, snow the runway and raise the sea; a strike can cause a blackout (`mainsLoss`): windows off the critical bus go dark one by one until G1 is started and closed onto the board (Site Control → Power & air). Your own badge on any door reader (`mySwipe`, rules in `MY_DOORS`). Field trip to VANTA-3 from Outstations (`fieldTripHtml`): three places tied to INC-015, INC-025 and SAT-025, pinnable as FIELD NOTE evidence. Test: `tests/world.test.js`.
- **Notifications** open what they are about (`alertGo` in `js/app.js`: issued app, mentor's station, a regex map, or a record ID), in toasts and the Notifications list. The Access Log ⚠ badge counts only flags you have not seen (`progress.accessSeen`).
- **Stations:** the facility posts are now *stations* (ON STATION, Take the station, the STATIONS group); "desk" is only the table with your medals. Six voiced lines changed and were regenerated.
- **Spoilers:** `LORE_AT` and `EARLY` (end of `js/data/archive.js`) hold back marginalia and swap the body of AN-025, SG-223 and FO-046 until the story reaches them.
- **K nodes:** K-17 north (archive, watchfloor), K-12 analysis centre south, K-09 relay; in Mission Control, the Handbook, Arendt's first message and the glossary.
- **The Board** (spy layer): see LORE.md. `spy-*` messages in `js/data/story.js`; `spyBox`, `SPY_CHOICES`, `spyApply`, `rumorList` and Petrov's exports (`spyExporting`, in `staffEntries`) in `js/world.js`/`js/people.js`. `progress.spy` = expose | poison | confront.
- **Desk items:** `shape: 'item'` in `MEDALS` draws `art` paths; `note` replaces `how` once earned. Keepsakes (reel, Hale's photo), mentor gifts at trust ≥ 4 (Kade, Varga, Sato; Petrov's thermos after confront), secret items (envelope, second badge, Polaroid, key to 4-11). The Outstations medal id is now `flash`.

## Batch 8: story gaps, the choice, plain records, a calmer screen (PR #63)

- **Story gaps closed:** Petrov's forecasts run eleven minutes ahead (not hours); the audit is one day; the Board wrote your K-12 file so Arendt would pick you; the burn came from Petrov's terminal; Arendt never learns. `spy-reveal`/`spy-burn` rewritten in `js/data/story.js`.
- **The choice ripples** (`spyRipple` in `js/world.js`): expose detains Petrov (desk DETAINED, out of the site plan, Voss on her night shift, calls refused, Security Office row on the career record); poison makes her forecasts fail and she rings to ask why; confront makes her an ally (+3 trust, new lines, her thermos). Endings `spy-board-*`, `spy-arendt-*`, `spy-petrov-poison` fire on `spy:end:<choice>` once all four sealed records are open; `storyStart` re-arms them after a reload. `WHO_SECRET` shows in Mission Control after the reveal.
- **Records:** all 206 bodies in `js/data/archive.js` rewritten in plain, fuller language (spoiler gating unchanged). Not rewritten: equipment sheets (`js/data/equipment.js`) and the sealed records.
- **Calmer screen:** a NEXT chip shows the first open task (`nextChip` in `js/guide.js`; tap for Mission Control; hidden on a phone while an app is open); at most two toasts at once (`pushAlert`); Mission Control's desk and ladders fold (`.fold`).
- Three new Petrov lines voiced (313 clips).

## Batch 9: the acts, the final act, a playtest pass (PR #65)

- **Acts** (`js/acts.js`, messages `act-*`/`fin-*` in `js/data/story.js`, table in `docs/LORE.md`): a station task between each sealed record, enforced by a Review hold in `unlockSealed` (`actBlock`). `progress.act` = `{ done, t, fc, fcOk, bo, boOk, who, trace, off, t0, dive }`. Shown in Mission Control (`actHtml`), the NEXT chip and AEGIS-9 hints. Hooks wrap `rdGrade`, `outRouteHtml`, `kesGrade` and `qualBanner`. The Board endings now wait for the final act.
- **Final act:** five-minute countdown to 15:00Z, room 4-11 goes dark, channel 03 keeps sending, the KESTREL dive to module C. CMD_RANK and KES_RANK are now 3 (INVESTIGATOR). The polygraph asks `p-board`.
- **Playtest fixes (PC and phone):** the NEXT chip sits in the taskbar or under the phone status strip; only newly issued apps get the dot; ANALYST's ten apps arrive over the story (`after` in `APP_ISSUE`); an issued app's toast says what to try; investigations list only issued apps; induction rings only Quill's call and says the phone way to open the Handbook and lock; Mission Control leads with stats, the act and the tasking (who you are and the job fold, the side menu opens a fold); the medal card no longer has a toast on top.
- **Approvals:** a real approver asks one question about the record before signing (`TPI_QUIZ` in `js/ci.js`, terminal `answer <n>`); a wrong answer means a two-minute wait (`progress.tpiNo`). op-47-8 never asks; its approval text says it is the JANUS service account retired with 4-11 in 2029. Act 3 needs the Evidence Board case `k-478`.
- **Records:** KEY FACTS box (`keyFacts` in `js/records.js`: gist, what it points to, the clues), recurring clues highlighted (`CLUES`, `clueMark` inside `linkIds`) and tappable to search, related records first in the sidebar, lighter watermark. Search is full text with a snippet, title hits first.

## Batch 10: debug panel and a full playthrough (PR #67)

- **Debug panel** (`js/debug.js`): open the game with `?debug` (`?debug=0` turns it off). A DBG button shows the live state, jumps (before each sealed record, with the acts, rank and induction that go with it), shortcuts (finish this act, qualify all stations, rank +1, issue all apps, reset) and **data checks**: broken record links and photos, record ids in texts that do not exist, story messages waiting for an event nothing fires, unknown apps in `APP_ISSUE`/acts/links/`guideHow`, act apps not issued in time, images that do not load, page errors. `tests/debug.test.js` fails on any check.
- **Fixed in the playthrough:** Act 2's Access Log Go button opened nothing (`access` → `accesslog`); Petrov's forecast banner only showed after a redraw, and stayed after the track was dealt with; every reload logged UNSEAL again for each open record (`storyEvent(ev, again)` skips the audit); the final act said "15:00Z in 300 s" against the real clock (now "brought forward to HH:MMZ"; the act is "The switch-off"); the final dive had no "fly in" button (any wrong order flew in, and ignoring it for 3 minutes did too); Survey Control redrew every second in the final act; the 0x03 approval question could never be asked (nobody holds LANTERN), removed.
- **QoL:** act Go buttons open the right tab (`openApp('out:trip')`, `out:relay`, `board:case`); the final act lists the five stations with a button for each one not on watch; the Petrov decision asks for a second tap; Mission Control opens larger with the act at the top; the taskbar NEXT chip shrinks before the window buttons do and ends in an ellipsis.

## Batch 11: easier on eyes and hands (PR #69)

- **Quieter alerts** (`settings.alerts`: `all`, `quiet` default, `off` = Do not disturb; switch in Settings and in Notifications): a routine station alarm (`routineAlarm` in `js/os.js`: a station title and a task id first) skips the pop-up and waits on the bell and as "N WAIT" on the station in the app list (`railMeta`). Story alerts still pop up. Calls still ring.
- **Tidy windows:** the ⊞ taskbar button (`tidyWindows` in `js/app.js`) lays up to four open windows side by side beside the app list and minimises older ones. Go and Open buttons with `data-focus` (act steps, tasking) hide the other windows first (`focusOnly`). PC only.
- **Fewer pop-ups:** medals that arrive together share one card ("3 NEW", `medalShow`). After one full sign-in on a browser (`aegis-signed`), the consent step offers a quick sign-in: card and print, no PIN or token.
- Test: `tests/ux.test.js`.

## Batch 12: bug and consistency run, PC and phone (PR #71)

- **Sweeps:** every app opened on both layouts (overflow, clipped text, tap sizes) and every button pressed in every app (no page errors). Scripts live only in the scratchpad; the debug panel's data checks still pass.
- **Fixed bugs:** Mission Control kept showing a finished act step until Refresh (the act tick now redraws it when the step changes); AEGIS-9's What next? said "all done" during the final act; the phone page could be scrolled up under the status bar (scroll guard in `js/phone.js`); phone tab labels lost both ends (they wrap now); small phone targets (station hand-back, archive ids, Slew, radar arrows, board checkboxes, map pins, terminal ↵); read-in alerts did not say which compartment; lock-screen message alerts showed only the desk.
- **Messages written on delivery:** a story message's `msg` may be a function; it runs once when the message arrives and the result is kept in `progress['m_' + id]` (`msgOf` in `js/story.js`). Used for: Arendt's first message (names whoever you chose as 0x00's second approver), Quill's leak-inquiry message (Petrov may already be detained), channel 03's last message (eleven minutes after the room went dark).
- **Story consistency:** if you expose Petrov before Act 4, the act and Quill's message say Quill checks you out, and Quill's ride review no longer speaks as Petrov; the switch-off is "set for" a time (it can be after 15:00Z on the real clock) and the 0x03 transcript follows it; channel 03 comes in buoy → North Relay HF → Hall C → room 4-11 (K-09 dropped; maps now put K-12 south and K-09 between K-12 and K-17); the lamp is lit "forty years after the crew left" and the hydrophone is "still drawing power"; no fixed hours or "tonight"/"within a week" in the spy messages (the game is one day); the 1991 shred page is Hale's own words, not something Petrov quotes; Petrov's eight years of night watches; Voss took the 04:30Z handover and went to her car; the dive brief no longer says "next week".
- Not changed: the lock screen repeats the consent notice under the card step; op-47-8's approval text still names the service account the Board case asks about; the phone NEXT chip hides while an app is open.

## Batch 13: QA run, fresh start to both dive endings, PC and phone (PR #73)

- **Played through:** sign-in, induction, every act, all four sealed records, debrief, read-ins, all three Petrov choices, Survey Control qualification, the switch-off, both module C choices; key steps again on phone.
- **Fixed bugs:**
  - Passing one debrief with 6+ infractions left you still suspended (`progress.debriefs` now jumps to `floor(infractions / 3)`).
  - The Petrov confirm tap was forgotten every 5 s, because Mission Control kept redrawing for an old Act 1 timer (now only during Act 1 and the switch-off countdown; the armed choice lives in `spyArmed`).
  - The light in module C appeared before Sato's "keep it outside" call (it now waits for that call to ring and end).
  - Flying into module C left SKATE-4 drawn on its tether (new ROV state `lost`).
  - Proving the board after the unproved ending sent nothing (it now sends Arendt's proved message).
  - Station task ids (SV-, OS-) restarted after a reload (the counter is saved).
  - Open buttons inside a window opened the app behind it; the induction call step passed without the call; a missed call step and Act 1 Go was dead without ANALYST.
  - Smaller fixes: lock-screen Tab escape, toast over alerts, cable DTG days, triage hours, FO-032 photo, terminal `open` of a sealed record, live UPS seconds, UNSEAL re-logged on reload, relay labels on a failed link.
- **Clearer:**
  - Signal Intercept and Survey Control say what blocks a read-in (debrief first, duty grade for KESTREL).
  - The header counts read-ins the way the Security Office does (SI and TK left out).
  - The first-hour list hides after 0x01.
  - Mission Control shows a closing line after the dive.
- **Follow-up (PR #75):** once the room is dark, Case Closure offers new room 4-11 options (`closureRecText`). The final act also holds the op-47-8 contact-report clock (`contactHeld` in `js/security.js`).

## Next (pick one)

1. **Morning briefing read aloud.**
2. The ideas in `docs/IDEAS.md`: the 15:00Z ending, the log that knows what you will do.
3. Czech translation.
