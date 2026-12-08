# AEGIS OS

A fake "secure workstation" for the fictional **AEGIS Directorate** (Advanced Early-warning & Global Intelligence Service), played in the browser. You log in as Operator A-7742-06 and look around a desktop with windows, files, an archive of 200+ classified records, equipment spec sheets, a world ops map, an inbox, a terminal, an AI analyst (AEGIS-9), camera feeds and a rumor database. Somewhere in it are four sealed records, `0x00`–`0x03`, and the reason every clock on the network is eleven minutes wrong.

Progress is saved in your browser, new messages arrive as you dig deeper, and some files have sound (synthesised in the browser, no audio files). Turn on ambient sound with the ♩ button in the taskbar.

It is a static site: plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Run it

- **On your computer:** open `index.html` in a browser. It works straight from the file (`file://`), with no server needed.
- **GitHub Pages:** Settings → Pages → Deploy from branch → `main`, folder `/ (root)`.
- **Local server (optional):** `python3 -m http.server` in this folder, then open http://localhost:8000.

On a phone (narrower than 700px) it turns into a **secure handset**: a PIN-pad lock screen (any 4 digits), a home screen with app tiles and a dock, and a phone status bar you tap for quick settings (sound, air-gap, full screen, lock). Apps open full-screen; **‹ Back** closes one and the home bar at the bottom goes back to the home screen. On wider screens you get the normal desktop: drag windows by the title bar and double-click to open files.

### Where to start
- **Mission Control** is the objectives screen: what the job is, how to win (restore the sealed records with `unlock <id> <passphrase>` in the terminal), your case rank and what the next rank opens, then your current tasking. Induction ends by opening it.
- **First visit:** every app opens with a short *What this is* card (what it is for and how to use it). **Got it** hides it for good; **More in the Handbook** opens the app's full page. Screens with nothing to solve say they are background screens.
- **Your first hour:** Mission Control (and the Handbook's Tasking) shows six first steps (read a cable, open a record, pin it, tie two cards, ask AEGIS-9, restore a sealed record) until they are done.
- **Tap-to-define:** jargon in records, cables and messages (SIGINT, ORCON, FLASH, read-in…) has a dotted underline; tap it for the meaning.
- **New apps:** a dot next to an app name means you have not opened it yet.
- **Stuck?** Puzzle apps (Evidence Board, Image Compare, Badge & Door Log, Time Sync, microfiche, shreds, type lab, redaction, hypothesis matrix, polygraph, tapes, Signal Intercept, Access Log) have a hint button: three hints, each clearer than the last. Board and Compare hints follow the question you are on. Settings → Help in apps turns hints (or all in-app help) off.
- **Background screens** (Agency Net, Satellite Tasking, Infrastructure Monitor, System Information, Task Manager) have nothing to solve but are live: packets on a network map, an orbit track, blinking racks and coolant flow, moving load bars. Reduced motion stops them.
- **The Vault** lists the sealed records and which are restored, with buttons to the terminal and to AEGIS-9's hints.

### Side investigations
- **Image Compare:** flip between two frames (Blink, Slider or Difference) and tap what changed to log a finding. Seven pairs.
- **Evidence Board:** pin records (**Pin to board** in any record, or `pin <id>` in the terminal), then tap two cards to tie them with string. An empty board suggests good first cards. The right strings answer four questions and bring new messages. Door swipes, calls, statements and radar tracks can be pinned as evidence cards. The **Case** tab lets you present an answer to H. Arendt with up to four cited cards; accepted cases raise your rank.
- **Air Watch** (case rank ANALYST, then qualification): a live radar over Outpost VANTA-3 and the coast. Flight strips sort every track into Pending, Watching and Done. Identify each track against the flight plans and notices, call pilots on guard and choose what you say, scramble the alert pair and steer it by tapping the scope, close the range when something is about to enter a hot R-4808, and leave the compartmented test traffic alone. Some transponders lie. Wrong calls bring calls from Kade or Quill and can be infractions.
- **Site Control** (tier 2, case rank SENIOR ANALYST and Air Watch qualified, then qualification): the K-17 site desk on a blueprint floor plan (zoom and pan; doors swing in their walls; a selected door shows a close-up of its reader, bolt and exit button). People badge through doors, doors open and close, alarms flash where they happen. Lock and release doors (never the escape routes; a locked door turns people back), check camera clocks, open breakers on a one-line power diagram, run the daily generator test, set airflow per zone. Sublevel 4 answers back.
- **Outstations** (tier 3, case rank INVESTIGATOR and Site Control qualified, then qualification): the VANTA-3 airfield on a live diagram (runway, lights, arrester cables, hangar doors, snow and the plough, vehicles) and the North Relay links (route traffic over four links when one fails; never secret traffic over HF). When Air Watch's alert pair comes home, the airfield gets a landing task.
- **Site Command** (tier 4, case rank REFERENCE and Outstations qualified, then qualification with Petrov): the three actions that change all of K-17. Situations arrive (fire, intruder, a cloned badge, a drill, the archive clock slewing); choose evacuate, lock down, cut JANUS off the clocks, report or nothing. Lockdown and the cut need the authenticator from the day's code card. A fire always lifts a lockdown; print the clock log before you cut.
- **Survey Control** (tier 5: after Site Command, at case rank REFERENCE, with a KESTREL read-in, then qualification with Sato): the NIGHTGLASS dive desk. A live side view of the survey ship KESTREL over Contact 118, the buoy, the tether and SKATE-4 beside the 1984 station. Judge dive windows from the sea-state forecast, recover the ROV before the ship moves or the weather turns, keep out of module C, and report what belongs to the Review.
- **Three ladders:** case rank is the main ladder (the investigation). Duty grade (Observer → Watchstander → Watch Officer → Senior Watch Officer → Duty Commander → Survey Controller) rises with each desk you qualify on, in order. Clearance: read-ins open compartments, and some apps need one (the Tape Deck and channel 03 need NIGHTGLASS; Survey Control needs the special KESTREL read-in). Mission Control and the Handbook draw all three.
- **Medals and your desk:** milestones put a medal, coin or pin on your desk in Mission Control; missing ones are outlines that say how to earn them. Your badge and lock screen carry your rank's chevrons, and Print & Burn prints your career record. Keepsakes, gifts from mentors who trust you, and a few items nobody explains also turn up there.
- **Notifications** open what they are about. Facility posts are *stations*; your *desk* is the table with your medals.
- **Strikes and mentors:** three infractions on a desk stand you down until you fly a new check ride. Mentors remember you: their trust changes how long you wait for a retry.
- **The world between desks:** storm fronts hit every desk at once (alert pair grounded, runway snow, rough sea), a lightning strike can black out the site until you start the generator, your own badge works (or not) on every K-17 door, and Outstations can fly you to VANTA-3 to look for yourself.
- **Apps issued as you rise:** you start with about 20 core apps; the rest arrive with case rank, duty grade, read-ins and the story, each with a message. Settings → Apps on your workstation can issue every app at once.
- **Qualification:** reaching the rank only allows a desk. Then: a training simulator (five right in a row), a duty read-in with Security (briefing, rules, quiz, signature) and a check ride under a mentor (four of five right). After every check ride the mentor sends a written review of each call to Secure Communications and phones.
- **Case File:** your progress and case rank (Trainee → Analyst → Senior Analyst → Investigator → Reference). Higher ranks also need sealed records restored and a board theory proven, not just points. Each rank unlocks a review memo, and each promotion (and each duty grade) gets its own moment: a card with the new insignia and the apps it issues. `progress` in the terminal shows the same.
- **Morse pad** in Signal Intercept decodes the pulses you tap in. AEGIS-9's **What next? (hint)** gets clearer each time you ask.
- **Install as an app:** when the site is served from a web address (for example GitHub Pages), browsers offer to install it and it works offline. On iPhone: Share → Add to Home Screen.

### Live operations
The workstation keeps running while you play. The **Watchfloor** app (and the WATCHFLOOR widget, the ticker above the taskbar, and the line under the clock on the phone) shows overhead satellite passes on a real-time schedule, live network traffic, a staff channel, an event log and the AEGIS readiness condition. Now and then an **alarm** goes off: acknowledge it, or inspect it in the app it points to. As you restore sealed records the chatter changes, the clocks slip and channel 03 comes online. `passes` in the terminal lists the schedule. Settings → Live operations: On, Quiet (no pop-ups) or Paused.

### Records, markings and clearance
Every record is laid out like a real classified document: a coloured classification banner at the top and bottom (green UNCLASSIFIED, blue CONFIDENTIAL, red SECRET, yellow TOP SECRET, orange special-access), compartments, numbered paragraphs with portion markings such as `(TS//SI//NF)`, and a declassification line. Record IDs inside the text are links. **About this record** (beside the document on wide screens, a button on phones) explains what kind of document it is, what the markings mean, and every programme, person, place and term it mentions.

You hold TOP SECRET // SCI, but clearance is not access. Markings now include **CUI** (purple, for privacy-controlled medical files) and the dissemination controls **IMCON** (imagery), **PROPIN** (procurement) and **ORCON** (audit trails). Compartments: the SI and TK control systems come with your billet; **NIGHTGLASS, BLUEBOOK, GATEWAY, JANUS, CROWN, LANTERN** (dormant until later in the story) and **IRON VEIL** each need a read-in. A record in a compartment you are not read into withholds its annex and offers **Get read in ›**.

**Security Office** (Casework, or `security` in the terminal):
- **Read-ins:** each compartment's status: read in, briefing ready, request access, frozen or not offered. You hold at most five read-ins (SI and TK not counted): **Read out** of one by signing Form 4414-D to make room. Reading in again means the briefing again.
- **Read-in briefing:** read the indoctrination briefing, answer three questions (a wrong answer explains itself), then sign the nondisclosure agreement (Form 4414) by typing your operator ID. The read-in is logged.
- **Access requests:** for compartments you are not yet eligible for, pick a reason and cite up to three records you have read. The Special Security Officer, Dana Quill, reviews it in a minute or two: two cited records that concern the compartment get it approved by its control officer, otherwise it is denied with the reason. JANUS is frozen until the root audit; IRON VEIL is refused… until much later.
- **Reports:** any call or message from op-47-8 must be reported within 10 minutes (pick what it wanted). A late report is an infraction, and the polygraph asks about it.
- **Escorts:** records kept in room 4-11 (INC-022, FO-046, LG-016) open only with an escort. Book Voss or Quill; for 10 minutes you can read them, then the escort leaves and they close.
- **Debrief:** every third infraction suspends your clearance to SECRET. Top secret records and new read-ins close until you pass a debrief: Quill reads entries from your own audit trail and you say which were you. Deny your own, or own one you did not do, and you fail and wait two minutes.
- **Clearance:** your clearance card (investigation, polygraph, reinvestigation, billet) and security events.

Photos used by several records appear whole in their source record and as a labelled detail crop elsewhere. The taskbar clock shows your local time; Directorate systems stay on Z (UTC). The Surveillance Monitor's **Reticle** button hides the crosshair.

### Signing in
The first time you open AEGIS OS in a browser you **enrol**: give the surname that goes on your access card. Then, once per browser session, you pass the checkpoint like at a real agency: **consent** to monitoring, **insert your access card** (click or tap it), enter a **card PIN** (any 4–8 digits that don't read the same backwards; 4 on the phone), type the six-digit code from the **AEGIS token** (it changes every 30 seconds), then **press and hold the fingerprint reader** until the ring closes. After that, locking and unlocking only asks for the PIN or any phrase, as before. Unsealing a record also needs a **second approver** (two-person rule); the terminal shows who approved, and so does the Access Log.

### Induction day
A new player (no saved progress in this browser) starts with **induction**: a first shift run by D. Quill of the Security Office. Eight steps, each with Quill's reason and what to press: sign the non-disclosure agreement, take Quill's secure call, read the conduct rules, read a cable, route one in Triage, get read in to NIGHTGLASS, print a record and shred it, lock and unlock the workstation. Apps are **issued** as the steps need them; the rest stay dimmed until induction ends. A reminder in the corner shows the current step. **Skip induction** (press twice) issues everything at once; the Induction app (System) keeps every step to reread or replay. Spot checks and need-to-know questions wait until it is over.

### Daily Brief & Cables
The Director's **Daily Brief** for 28 January 2031, with source records for each item; new UPDATE items appear as the story moves on. **Cables** arrive every few minutes from sites and desks in telegram format, marked ROUTINE, PRIORITY, IMMEDIATE or FLASH; story cables arrive soon after each sealed record.

### Personnel and access
- **Personnel Directory:** every staff member with an ID badge, desk, clearance and read-ins, who they report to, the records they appear in and their recent archive activity. **What you have** gathers their badge swipes, your calls, their statements and staff examination; **Notes** holds your own notes and a *Report a concern* to the Security Office, which Quill answers. Badge photos: `docs/PORTRAITS.md`. Switch to **Org chart** for the reporting tree. Names in *About this record* link here; `who <name>` in the terminal too.
- **Access Log:** the security audit trail: who opened, printed or changed what, from which terminal, including your own session. Filter to *My session* or *Anomalies*; `log` in the terminal shows the latest entries. Watch it as the story moves on.

### Operator Handbook
- **Operator Handbook** (the **?** in the top bar, F1, *Handbook* on the phone home screen, or `guide` in the terminal): plain-language explanations of security and conduct (what is logged, what is an infraction, with your live infraction count), paper and kit (printing, the safe, shred bag, microfiche, and a tap-to-decode tracking-dot column), classification levels and banner markings, clearances and read-ins (with which you hold), abbreviations and short names (SI, TK, NOFORN, SAR, ORCON, AOS/LOS, Z, COND, cable precedence…), record ID prefixes, programmes, places and people, desks, terminal commands and keyboard shortcuts. **Tasking** lists what to do next from your own record: the next sealed record, duties that are due (unread cables, paper out, clocks out of tolerance, briefings ready, reinvestigation) and which side investigations are closed. **Apps** gives every app its own page: why the Directorate issued it, how to use it step by step, and where it leads; **? Help** in any window opens that app's page. Searchable (search covers the app pages too), read section by section with Previous/Next. *About this record* and the Case File link into it.

### Workstation
- **Layout (desktop):** classification banners top and bottom; a command bar with your operator ID, clearance and read-ins, session time, network, watch condition, local time and Zulu time; the **app rail** on the left, grouped into Intelligence, Operations, Casework and System, with live counts (new cables and messages, sealed records, watch condition); the **status board** on the right. « collapses the rail to icons. Every window ends in a footer with its marking.
- **Layout (phone):** a status card (condition, new cables, sealed records, Handbook) and the apps as tiles in the same four groups.
- **Phone apps:** large titles that shrink into the nav bar as you scroll, the window's classification strip under the nav bar, filter chips, card lists, and a bottom tab bar in apps with tabs (Brief, People, Access Log, Security Office). Records, messages and photos open as sheets: drag the handle down to close.
- **Phone gestures:** swipe in from the left edge to go back; swipe up on the home bar for the app switcher (swipe a card up to close it); pull down on the status bar for quick settings and notifications.
- **Phone lock:** consent, scan your access card (NFC-style), enter the PIN, the token code, then hold your finger on the reader. Later unlocks offer **Face unlock** or the PIN, and the lock screen shows your latest notifications.
- **Settings** (app rail, Start menu or quick settings): wallpaper (AEGIS or plain dark), accent colour, reduced motion, **interface size** (Auto grows everything on large monitors, up to 150% at 2400 px wide), text size in windows, sound, **call voices** (recorded voices, or captions only), and **Move your progress**: copy a progress code on one device and paste it on another. Reset is here too (tap twice).
- **Notifications** (🔔 in the taskbar): every alert, message and rank promotion, with an unread badge.
- **Search:** type in the taskbar search and press Enter. An exact record ID opens the record; anything else lists matching records and apps.
- **Secure Terminal:** ↑/↓ for command history, Tab to complete commands and record IDs.
- **Windows (desktop):** drag a title bar to the left or right edge to fill half the screen, or to the top to maximise.
- **Session security:** after 10 minutes without input the workstation warns you, then locks itself. The screen blurs while you are in another tab or window, and a long absence is logged. Text copied from a record keeps its classification banner and is logged. Pressing Print Screen is a security infraction.
- **Paper:** old records look their age (typewritten, or a photocopied fax). **UV lamp** in a record's toolbar shows what was pressed into the paper under the blackout bars. In Print & Burn, **Blue light** shows the yellow tracking dots every printer adds; they decode to the print time and the printer serial.
- **Kit:** **Shred Bag 1991** (Casework) is a strip-cut page from box 19: tap two strips to swap them until the lines read. **Microfiche Reader** (Intelligence) is the North Annex index card: drag it under the lens, turn the focus knob, note the frame that is out of order. Print & Burn has a **Safe** tab, a GSA container with a dial lock: turn to each number of the combination on your clearance card, reversing between them. Paper in an open safe still counts as out. The phone's **STE key** comes out when you lock; without it a call is either answered in the clear (an infraction) or waits until you insert the key.
- **Shift work:** the Security Office does unannounced **spot checks** (20 seconds to get every page into a container and shut the safe). The Daily Brief has a **Triage** tab: route each routine cable to the desk that owns it, batch after batch. **Time Sync** (Operations) shows every clock on the network drifting; slew them back into tolerance. **Type Lab** (Casework) matches each page typed before 2000 to its typewriter by the letters' defects. The polygraph asks about what you did this session and one line of your own audit trail. After 20:00 your time, offices go to voicemail and room 4-11 opens on its own every eleven minutes.
- **Counterintelligence:** the **Hypothesis Matrix** (Casework) weighs four explanations of channel 03 against the evidence you have found. The Polygraph Suite's **Staff** tab puts Voss, Rusk and Petrov on the instrument: you judge each answer. The Security Office's Clearance tab holds your **periodic reinvestigation** form (checked against your audit trail) and your **CI file**. Staff ask about compartments on the secure line: answer only those with **need to know**. Restoring a sealed record needs a **second approver** (`approve [name]` in the terminal) who is on site, on shift and read in.
- **Watched:** every record carries a faint tracing watermark (operator, terminal, time it was opened). The Security Office reads your audit trail: Dana Quill calls about copies, screen captures, an unattended screen, a third infraction, and anything strange on your USB ports.
- **Power:** Log off and Shut down are in the Start menu and the phone's quick settings. Both end the session, so the next start asks for consent, card, PIN, token and fingerprint again; your progress stays. The boot log shows the clock drift once the story starts. Device control blocks a USB or Bluetooth device now and then, and logs it in the Access Log.
- **Shortcuts:** `/` search · Alt+T terminal · Alt+Q close window · Alt+M minimise · Alt+←/→ snap · Alt+↑ maximise · Alt+` next window · F1 handbook. Settings and the Handbook list them.

### Spoiler: the puzzle chain
Stuck? Ask AEGIS-9 **What next?**. Full answers, all typed in the **Secure Terminal**:

1. `audit`, then `unlock 0x00`, then `open 0x00`
2. `unlock 0x01 lantern` (the call sign on the hull in the second NIGHTGLASS photo; press **Enhance**)
3. `unlock 0x02 4218` (the channel 03 frequency on Hale's tape labels)
4. `unlock 0x03 awake` (the Morse on **Signal Intercept → Listen to channel 03**)

`reset confirm` erases saved progress and starts over. `docs/LORE.md` explains the whole story.

## File map

| Path | What it is |
|---|---|
| `index.html` | Page skeleton: top bar, desktop, taskbar, start menu, lock screen. Loads the scripts below in order. |
| `css/style.css` | All styles. The "Shell v3" block at the end sets the current layout (banners, command bar, app rail, status board, window footers, Handbook, phone tiles); desktop rules are `body:not(.mobile)`, phone rules start with `body.mobile`. |
| `js/app.js` | Core behaviour: windows, apps, explorer, terminal, AEGIS-9, feeds, boot screen. The image paths are in the `A` table at the top. |
| `js/story.js` | Story layer: saved progress, unlocking sealed records, messages that arrive as you play, glitch atmosphere, the Technical Programs and Global Ops Map apps, channel 03. |
| `js/os.js` | OS layer: Settings and interface scale, notification centre, search results, terminal history and Tab completion, progress codes, window snapping, keyboard shortcuts, AEGIS-9 typing effect. |
| `js/sim.js` | Live operations: satellite passes, network traffic, staff chatter, events and alarms; the Watchfloor app, widget and ticker. |
| `js/records.js` | Record markings and compartments, clearance and read-ins, the About this record panel, record-ID links and detail crops. |
| `js/people.js` | Personnel Directory (dossiers, badges, org chart) and the Access Log. |
| `js/brief.js` | Daily Brief and cable traffic. |
| `js/login.js` | Enrolment and the checkpoint sign-in (consent, card, PIN, token, fingerprint) and the two-person rule for sealed records. |
| `js/security.js` | Security Office: read-in eligibility, briefings with questions and the NDA, access requests and their review. Data: `js/data/security.js`. |
| `js/ops.js` | Secure phone (incoming calls from `callScript`, speech, call log, voicemail, keypad), Print & Burn (printouts, shredder, burn bags, infractions at lock) and the live ops wall on the Global Ops Map. Data: `js/data/ops.js`. |
| `js/intel.js` | Badge & Door Log (K-17 blueprint with swipe counts per door, Sublevel 4, swipe log and anomalies), the LANTERN tape deck (reels, scrub, reverse, carrier filters, hidden passages), the Polygraph Suite (timed questions, trace, effect on eligibility) and Case Closure (scored memo). Data: `js/data/intel.js`. |
| `js/desk.js` | The room 4-11 terminal (`ssh k17-sl4-11`), putting evidence to people on calls (statements), the night shift (20:00–06:00 local) and the Redaction Desk. Data: `js/data/desk.js`. |
| `js/paper.js` | Paper: records styled by era (typewritten before 2000, faxed before 2020), the UV lamp that shows impressions under blackout bars, printer tracking dots under blue light, and the page room 4-11 prints. Data: `js/data/paper.js`. |
| `js/views.js` | One function per simpler app window (archiveApp, feedApp, signalsApp…), called from `content()` in `js/app.js`. |
| `js/wall.js` | Evidence Board as an investigation wall: record, person, place, photo and note cards; strings pinned between cards, with labels; suggested strings, leads, timeline; theories (`pinRecord`, `pinItem`, `toggleLink`, `boardApp`). Saves `progress.pins`, `links`, `tags`, `wnotes`. |
| `js/console.js` | Desktop only: the common window frame (toolbar row, section sidebar, status line) and record tabs, so records open as tabs in one reader window (`consoleRender`, wraps `afterRender`, `focus`, `closeWindow`, `renderTasks`). |
| `js/kit.js` | Workstation kit: the shred-bag puzzle, the security container's dial lock, the microfiche reader and the STE crypto key. Data: `js/data/kit.js`. |
| `js/shift.js` | Shift work: spot checks, cable triage, Time Sync, Type Lab, the polygraph's audit-trail question and the night shift after hours. Data: `js/data/shift.js`. |
| `js/radar.js` | Air Watch: the live radar, flight strips, radio talk, the alert pair, grading and consequences. Data: `js/data/radar.js`. |
| `js/site.js` | Site Control (tier 2): alarms, desk, air and the time service. Data: `js/data/site.js` (`SITE_PLAN` holds the drawings). |
| `js/siteplan.js` | Site Control's blueprint floor plan: rooms, walls, doors that swing on their hinges with readers and bolts, cameras, people walking the corridors, the Sublevel 4 walker. |
| `js/sitepower.js` | Site Control's one-line power diagram: incomers, transformers, generator panel, UPS, breakers. |
| `js/zoom.js` | Zoom and pan for every diagram (scroll, pinch, drag, + / − / ⟲), and the phone bottom sheet. |
| `js/out.js` | Outstations (tier 3): the VANTA-3 airfield and the North Relay links. Data: `js/data/out.js`. |
| `js/kes.js` | Survey Control (tier 5): KESTREL, SKATE-4, dive windows, side view and forecast. Data: `js/data/kes.js`. |
| `js/ladder.js` | Progression: which apps are issued when (`APP_ISSUE` in `js/data/ladder.js`), the duty grade and the ladders view. |
| `js/cmd.js` | Site Command (tier 4): situations, actions, code card, site and clocks diagrams. Data: `js/data/cmd.js`. |
| `js/quals.js` | Qualification for every facility desk (Air Watch, Site Control, Outstations, Site Command, Survey Control), and what each desk needs first (`qualMissing`): simulator, duty read-in, check ride. Data: `js/data/quals.js`. |
| `js/induct.js` | Induction day: the eight-step first shift, the NDA form, app issuing and the step reminder. Data: `js/data/induct.js`. |
| `js/ci.js` | Counterintelligence and analysis: Hypothesis Matrix, staff examinations, reinvestigation, CI file, need-to-know questions and two-person integrity. Data: `js/data/ci.js`. |
| `js/phone.js` | Phone only: large titles, tab bars and sheets (`afterRender`), edge-swipe back, app switcher, notification shade, lock-screen notifications and face unlock. |
| `js/guide.js` | The Operator Handbook app. Its text is in `js/data/guide.js`. |
| `js/shell.js` | Shell: command-bar values, app-rail counts and collapse, window footers with markings, the phone status card. App groups are `appGroups` in `js/app.js`. |
| `js/extras.js` | Image Compare, Evidence Board, Case File, the Morse pad, AEGIS-9's step-by-step hints and app install. |
| `js/sound.js` | All sound, synthesised with Web Audio (clips, Morse, ambient hum) plus the browser's speech voice. |
| `js/data/archive.js` | The archive records (one per line) and the `crossLinks` table. |
| `js/data/sealed.js` | Sealed records 0x00–0x03, their passphrases and hints. |
| `js/data/story.js` | Messages that arrive when you unlock things, with their delays. |
| `js/data/equipment.js` | 20 equipment spec sheets (Technical_Programs folder). |
| `js/data/extras.js` | Image Compare pairs and their findings, Evidence Board questions and reward messages, hints, case ranks and memos. |
| `js/data/sim.js` | Live operations data: passes, network links, routine events, staff chatter and alarms, each optionally tied to a story stage. |
| `js/data/glossary.js` | Document types by ID prefix, and the programmes, people, places and terms explained in About this record. |
| `js/data/people.js` | Staff directory entries and which records each person tends to open. |
| `js/data/brief.js` | Daily Brief items and cables, each optionally tied to a story stage. |
| `js/data/security.js` | Compartments (billet, control officer, briefing text, handling rules, questions), general questions, request reasons. |
| `js/data/guide.js` | Operator Handbook text: getting started, abbreviations, desks, what each app does, terminal commands. |
| `js/data/places.js` | Pins and links on the Global Ops Map. |
| `js/data/messages.js` | Secure Comms inbox (starting messages). |
| `js/data/rumors.js` | Rows of `Conspiracy_Tracking.db`. |
| `img/` | Wallpaper, logo, icons, evidence photos, equipment placeholders (`eq-*.jpg`) and the map. |
| `manifest.webmanifest`, `sw.js` | Lets browsers install the site as an app and open it offline (only when served over http/https). |
| `docs/HANDOFF.md` | Where the project stands, conventions and what to build next. Read first in a new chat. |
| `docs/LORE.md` | The world bible: factions, projects, timeline, characters and the answers to the mysteries. |
| `docs/EVIDENCE-PHOTOS.md` | Prompts for a second image set (parked, not used by the game). |
| `docs/PORTRAITS.md` | Prompts for staff badge photos, and how to add them to the Personnel Directory. |
| `docs/IMAGES.md` | Every image slot, with its size and a ready-to-paste prompt for generating a replacement. |

## Editing

- **Add or change a record:** edit a line in `js/data/archive.js`. Every record needs `id`, `title`, `file`, `folder` (one of the folders listed in `js/app.js`), `class`, `status`, `date`, `size`, `subject`, `body`, `evidence`, `assessment` and `annex`. `photos`, `lore` and `related` are optional. Put each link in `related` on one side only; the app adds the link back automatically.
- **Add equipment:** copy a record in `js/data/equipment.js`. Extra fields: `cat` (category), `specs` (list of `[name, value]`), optional `audio` (`{"type":"radar","label":"..."}`; types: hydrophone, sonar, burst, static, radar, tape, charge, or `voice` with a `text`).
- **Script order matters:** `index.html` loads the data files, then `sound.js`, `story.js`, `extras.js`, `wall.js`, `os.js`, `sim.js`, `records.js`, `people.js`, `brief.js`, `login.js`, `security.js`, `ops.js`, `intel.js`, `desk.js`, `phone.js`, `console.js`, `guide.js`, `shell.js`, `views.js` (the HTML of the simpler apps), and `app.js` last.
- **Add live chatter, events or alarms:** edit `js/data/sim.js`. Give a line a stage (1–4) to hold it back until that many sealed records are restored.
- **Add a comparison or board question:** edit `js/data/extras.js`. A comparison's `spot` is the area that counts as the finding, in percent of the image: `[left, top, width, height]`.
- **Replace an image:** save the new file over the old one in `img/` with the same name. See `docs/IMAGES.md`.
- **Voices:** calls, voicemail and recordings play pre-made clips from `audio/voice/`, listed in `js/data/voices.js`; a line without a clip falls back to the browser's speech. The clips are made offline with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (open source, Apache-2.0), one voice per caller, through a light secure-line filter. Every clip plays through one shared audio element, unlocked by the first tap, because phones refuse audio that starts outside a tap. After changing any spoken line, regenerate: `node tools/voices/collect.js > lines.json`, then `python3 tools/voices/make.py lines.json <model dir>` (needs `pip install kokoro-onnx soundfile`, ffmpeg, and the model files `kokoro-v1.0.onnx` (or the smaller `kokoro-v1.0.int8.onnx`) and `voices-v1.0.bin` from the kokoro-onnx releases). Existing clips are kept; delete `audio/voice/` to redo them all. Voices per caller are at the top of `make.py`.
- Keep the lore consistent with `docs/LORE.md`.

## Tests and formatting

```bash
npm install
npx playwright install chromium
npm test
```

`npm test` opens the game in a headless browser and runs every suite in `tests/` at desktop (1366×800) and phone (390×844) sizes, one line per run. `node tests/run.js desk intel` runs only those suites. Screenshots go to `tests/out/` (not committed).

`npm run format` formats the JavaScript and CSS with Prettier (settings in `.prettierrc`).

Everything here is fiction. The rumor database refers to real-world conspiracy theories only to label them as unsupported.

## Deploy (Cloudflare)
`wrangler.jsonc` serves the repository as static assets on the Worker `aegis-os`, at `aegis.filiposakkq.dev`; `.assetsignore` keeps tests, docs and tooling out of the upload. Connected to Git in the Cloudflare dashboard, every merge to `main` deploys. By hand: `npx wrangler deploy`.

