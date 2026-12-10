# QA audit

A map of the game, so a QA pass can cover all of it, and the findings ledger for the batch 14 audit.

## Map

### Apps (51)

- **Always:** explorer, archive, terminal, ai, comms, mission, internal, recycle, settings, notifications, search, casefile, board, watch, brief, people, accesslog, guide, security, phone, printer, vault.
- **Case rank (`APP_ISSUE` in `js/data/ladder.js`):**
  - ANALYST: imagery, compare, signals.
  - ANALYST plus a sealed record: satellite, map and feed (after 0x00); doors, hardware, server and taskman (after 0x01).
  - SENIOR ANALYST: network, tech, ach, redact, fiche.
  - INVESTIGATOR: typelab, polygraph, shreds, rumors; closure also needs all four sealed records.
- **Read-in:** tapes (NIGHTGLASS).
- **Story:** sl4 (after 0x01).
- **Stations (qualification in `js/quals.js`, each needs the one before):** radar (air), site, out, cmd, kes. kes also needs INVESTIGATOR and a KESTREL read-in, which needs duty grade DUTY COMMANDER.
- **Once:** induct.

### State (all in `progress`, saved to localStorage)

- **Story:**
  - `open` (sealed records restored); `stage()` is how many are restored.
  - `acts` via `ACT()`: `done`, `t`, `fc`, `bo`, `boOk`, `who`, `trace`, `off`, `t0`, `dive`.
  - `spy` (Petrov choice), `got` (story messages), `callsDone`, `vm`.
- **Ladders:**
  - `rank` and `score()`; duty grade = how many of `DUTY_DESKS` are qualified in order.
  - `quals[k]`: `sim`, `read`, `ride`, `done`, `suspended`, `strikes`.
- **Security:** `briefed` and `readins`, `infractions`, `debriefs`, `debriefFail`, `contacts`, `escorts`, `requests`.
- **Stations:** `radar`, `site`, `out`, `cmd`, `kes`, each with `on`, `ok`, `bad`, `log`; kes also has `rov` (deck, down or lost) and `seq`.
- **Casework:** `seen`, `finds`, `theories`, `links`, `cases`, `closure`, `poly`, `shredDone`, `hints`.

### Events

- Story messages and calls fire on `storyEvent(ev)` (`js/story.js`).
- Every `on:` in `js/data` has an emitter. The ones built at runtime are `final:`, `actdone:`, `act:`, `open:`, `infraction:`, `doors:`, `poly:`, `radar:`, `unlock:`, `spy:`, `theory:`, `case:` and `qual:`.

### Timers that redraw

- **acts:** `js/acts.js`, every 1 s. It redraws Mission Control only during Act 1 and the switch-off countdown.
- **nextChip:** every 1.5 s. **liveScreens:** every 1.5 s. **lockRank:** every 2 s. **issueTick:** every 2 s. **medalTick:** every 3 s.
- **Station ticks:** in shift, world, ops, security, kit and people.
- **Fast ticks:** the tape deck every 100 ms, the polygraph every 150 ms.

### Stage matrix (cells a pass must visit)

- **Before the first sealed record:** fresh, during induction, after induction.
- **Per sealed record:** after 0x00, after Act 1, after 0x01, after Act 2, after 0x02, after Act 3, during Act 4, after the Petrov choice (×3), after 0x03.
- **Final act:** final act steps 1–4, both dive endings, proved or unproved.
- **Cross-cutting, at any stage:** suspended, a station stood down, reload, lock, phone.

## Ledger

Fields: id · category (1 bug, 2 inconsistency, 3 nonsense, 4 confusing, 5 text, 6 visual, 7 touch/a11y, 8 robustness) · severity · repro → expected / actual · cause · status

Severity: blocker, major, minor, polish. Every item below was found by playing, on a 1366×800 desktop and a 390×844 phone.

| id | cat | sev | what was wrong | fix | status |
| --- | --- | --- | --- | --- | --- |
| F01 | 6 | polish | The lock-screen wallpaper's wordmark showed on either side of the enrolment card. | The lock screen darkens the middle of the wallpaper. | fixed |
| F02 | 2 | minor | Terminal and System info called LEVEL 5 a clearance; the clearance is TS//SCI, and level 5 is the access level. | Both say access level 5. | fixed |
| F03 | 3 | major | With Petrov detained, the night still named her: spot checks, the after-hours voicemail, the D-10 log, the Handbook. | `nightLead()` names M. Voss once she is gone; the Handbook says "the night watch supervisor". | fixed |
| F04 | 2 | polish | The Handbook section "Desks" looked like the stations. | It is "Desks (teams)": desks are teams, stations are consoles. | fixed |
| F05 | 3 | minor | Cable C-0122 promised the next key rotation at 18:00Z, though cable times follow the real clock. | "Keys rotate every 12 hours." | fixed |
| F06 | 2 | polish | Triage cables had no number, date-time group or classification line. | They carry all three. | fixed |
| F07 | 3 | minor | The induction had a trainee print AE-021, marked IRON VEIL, a compartment K-17 staff never hold. | The induction prints OP-010. | fixed |
| F08 | 2 | minor | `whoami` said "unassigned operator". | It prints the operator's surname. | fixed |
| F09 | 6 | polish | Done qualification steps showed "✓.". | "✓". | fixed |
| F10 | 5 | polish | "O. Kade, VANTA-3 Site Chief watches…" had no closing comma. | Comma added. | fixed |
| F11 | 4 | major | Air Watch: tapping the drone selected it instead of steering the alert pair, so the pair missed. | Tapping the pair's target steers too; the pair launches aimed at it. | fixed, test |
| F12 | 7 | blocker | Phone: the induction pill covered the last button of a window ("I have read the briefing", Collect, Request access) and nothing scrolled clear of it. | Windows get room under the pill; the pill hides while the Induction window is open. | fixed, test |
| F14 | 5 | minor | The induction said the PIN unlocks, then that any phrase does. | "Unlock again with your PIN (local mode accepts any phrase). Never type your PIN backwards." | fixed |
| F15 | 2 | minor | Mission Control said 0x00 needs a passphrase; it needs two-person approval. | Text says so. | fixed |
| F16 | 2 | polish | Restored sealed records still read SEALED. | They read RESTORED. | fixed |
| F17 | 3 | minor | Pre-2006 records showed "declassify on" dates already past in 2031. | Those show 25X1 (exempt). | fixed |
| F18 | 3 | major | Expose Petrov before Site Command: the "Site Command is yours" message, the code card and the countersign still named her. | The message is from Quill (Security); the card and countersign name the night lead. | fixed, test |
| F19 | 1 | major | Suspended to SECRET, TOP SECRET records still opened from the terminal, search, notifications and the induction. | The gate wraps `openFile`, which every path uses. | fixed, test |
| F20 | 4 | major | Stations keep running in other apps; one absence piled up three infractions, a suspension and a stand-down. | A miss while you are in another app hands that station back (one strike, not three). Act messages say to hand stations back. | fixed, test |
| F21 | 8 | minor | Track, alarm and situation ids restarted after a reload, so logs repeated ids. | The sequences are saved. | fixed, test |
| F22 | 2 | polish | The field trip said the flight takes a minute each way; the flight back is instant. | "The flight out takes a minute." | fixed |
| F23 | 4 | minor | Mission Control listed the act's qualification twice; "X is yours" duties pushed you onto stations with no warning. | The duty hides while the act step says it; duties say "when you can stay on it". | fixed |
| F24 | 3 | major | On the VANTA-3 field trip you stayed on station at K-17, and its tasks expired into infractions. | Taking the flight hands back every station. | fixed, test |
| F25 | 5 | minor | Act 4 says "Sit Quill's leak polygraph"; the exam never mentioned the leak. | During Act 4 the exam says it is the leak inquiry and asks about channel 03 forecasts. | fixed |
| F26 | 3 | polish | Petrov's staff exam asked "Do you lead the night watch?" (true) after her arrest. | "Did you lead the night watch this week?" | fixed |
| F27 | 1 | major | Blackout while qualified on Site Control but off station: mains never came back and windows went dark one by one. | The electricians come after two minutes whenever nobody is on Site Control; the dark overlay points to Site Control → Power. | fixed, test |
| F29 | 2 | minor | Approving 0x03 said nobody had used slot 47-8 since 2029; the records show it signing all week. | "No person has signed in to it since." | fixed |
| F30 | 4 | major | Stood down on a station, your duty grade drops and the KESTREL read-in only said "needs DUTY COMMANDER". | The refusal names the station that stood you down. | fixed, test |
| F31 | 4 | major | The blackout alert sends you to Site Control → Power; opening it silently took the station, and leaving it cost an infraction. | No auto-take during a blackout. | fixed, test |
| F32 | 2 | minor | The closure question on room 4-11 had "still running" as its right answer; by the memo the room is dark. | "Never decommissioned". | fixed |

| F33 | 3 | major | The app name "LANTERN Tape Deck" (and its medal, hint and polygraph question) gave away the 0x01 passphrase. | Renamed to Annex Tape Deck / North Annex tapes. | fixed |
| F34 | 2 | major | The clock is real UTC, but texts named a fixed 15:00Z switch-off, already past for anyone playing after 15:00 UTC. | The booking is "the end of the day shift"; 0x03 shows --:--Z until the switch-off sets a time. | fixed |
| F35 | 4 | minor | The VANTA-3 field trip proved nothing: its pins counted toward no case. | The K17-HOUSEKEEPER-11 lamp proves the room 4-11 closure answer. | fixed, test |
| F36 | 5 | polish | "Fly inside" at module C, an ending choice, toasted "WRONG CALL". | "TETHER PARTED". | fixed |
| F37 | 1 | major | A contact report held during the final act went late the moment the act ended, if the game had been reloaded or closed during it. | The held clock restarts from the last held moment. | fixed, test |
| F38 | 4 | major | Places, programmes and people (North Annex, VANTA-3, NIGHTGLASS, Orlov…) and story terms (channel 03, room 4-11, Review hold, duty grade…) could not be tapped for a meaning; only records had a side panel. | All glossary entries tap to define, names only as written; 13 new terms; also in app intros, the act box and station alarms. | fixed, test |
| F39 | 2 | minor | North Annex microfiche frames said MIGRATED 2021; the index moved in 2010. | INDEX MIGRATED 2010. | fixed |
| F40 | 2 | minor | VANTA-3 was a "desert airfield" with snow and −12 °C. | High-desert, freezing in winter. | fixed |
| F41 | 2 | major | Radar, power, radio, records and admin jargon (squawk, UPS, breaker, watchfloor, fiche, clearance…) had no explanation. | About 83 plain definitions added; tap any dotted word. | fixed |
| F42 | 2 | minor | Ranks and grades (SENIOR ANALYST, WATCH OFFICER, DUTY COMMANDER…) were undefined. | New "Ranks and grades" names in the Handbook, tappable. | fixed |
| F43 | 2 | minor | Induction steps, read-in briefings and station alarms did not mark terms. | Tap-to-define reaches them. | fixed |
| F44 | 2 | minor | Opaque sentences (clearance vs compartment, "local mode accepts any phrase", feeder/QG steps, "time peer", sealed 0x01). | Rewritten in plain words. | fixed |
| F45 | 2 | minor | Hale's tape still said "before fifteen hundred" after the fixed time was dropped. | Line rewritten and re-voiced. | fixed |
| F46 | 2 | major | Air Watch scope never said what SABLE, R-4808, HOT, J-19, MET or the colours meant. | Map key beside the scope, zone names on the map, status line with the range countdown and alert pair state. | fixed |
| F47 | 2 | major | A selected track showed numbers only; players could not tell what to look for. | "What the radar tells you": plain facts (plan, squawk, zone, low, closing, entering the hot range). | fixed |
| F48 | 2 | minor | Threats did not stand out; strips had no column names; action buttons explained themselves only on hover. | Pulsing ring on threats, predicted path for the selected track, strip headers, button hints. | fixed |
| F49 | 1 | major | Phone: tapping in an app jumped inner lists (stations, people, Watchfloor, Air Watch side panel, Handbook) back to the top. | Redraws keep every scrolled pane in place; unchanged apps are not redrawn. | fixed |
| F50 | 1 | major | Phone flicker: Time Sync redrew itself every second; switching back to an app replayed its slide-in; the page snap-back fought the iPhone bounce. | Live bars update in place; slide-in only on open; snap-back waits until the scroll settles, page overscroll off. | fixed |
| F51 | 1 | major | The scroll fix crashed a redraw when a scrolled pane had no class (the Air Watch side panel). | Selector built only from a real class. Test: radar asideKeep. | fixed |
| F52 | 2 | minor | "Call on guard" meant nothing to players. | "Radio it" with a line on the guard frequency (121.5 MHz); the radio panel is labelled. | fixed |
| F53 | — | feature | Air Watch had one kind of threat. | Emergency squawks 7700 (talk it down), 7600 (log), 7500 (report); jammers and a range-photographing light aircraft (report); multi-turn radio talks. | added |
| F54 | — | feature | No weather or after-action on the radar. | Storm cells (hide tracks, more clutter, ground the pair over VANTA-3); graded end-of-watch report on hand-over. | added |
| F55 | — | feature | Flat scope. | Sweep afterglow, longer trails, glow, spin-up on taking the watch, two jets that roll before take-off, scramble and visual-ID cards, height side view. | added |
| F56 | 1 | major | Reinvestigation gave an infraction for answers the player could not know (a logged copy, local-clock night hours, the exact infraction count) and never said which was wrong. | "Check my record" under each question; a mismatch sends the form back once, marked, with no infraction; only signing a false answer again is an infraction. | fixed |
| F57 | — | feature | Radar hints never went away, so the radar played itself. | Hints fade with the record: all until 15 right calls, urgent only until 40, then behind Show radar hints. | added |
| F58 | — | feature | Airliners could fly through each other unnoticed. | Conflict detection (same height, closing): red CONFLICT line with a countdown, alert and sound; radio again to order a climb; separated = right, passed at one height = wrong. | added |
| F59 | — | feature | A caught target was graded on its own. | The pair holds on its wing and waits for an order (shadow, force to land, shoot down) with a one-minute limit; fuel and bingo under the scope; firing on a crewed aircraft is an infraction. | added |
| F60 | — | feature | Traffic was the same all watch. | Live watches cycle rush, normal and quiet (eight minutes each) with more airliners and conflicts in the rush. | added |
| F61 | — | feature | Air Watch was silent. | Guard-radio squelch, warning alarm, conflict alarm and a jet take-off, on the existing sound toggle. | added |
| F62 | — | feature | Few law-enforcement calls. | Smugglers (transponder off at the coast, down at a hill strip, last-seen mark, 📍 mark-and-report) and REACH 41 escort orders. | added |
| F63 | — | feature | Report to Security was one button that did nothing visible. | 📞 Call it in: pick Security, Coast Guard or police and send proof (squawk, radio lie, IFF, first-seen time, track, mark); weak proof is sent back once; the agency reports back later. | added |
| F64 | — | feature | No way to ask a track if it is friendly. | 🔐 IFF challenge: after a moment, MODE 4 VALID for friendly military, an ordinary code for civil, a copied code for the spoof, silence for drones and test traffic. | added |
| F65 | — | feature | A caught target needed no looking. | The pair sends a photo; tap what gives it away (wrong spots crossed out) before the orders appear. | added |
| F66 | — | feature | Forcing a plane down was one tap. | Rock the wings, flares, warning shot: a smuggler may give in at any step; a drone ignores all three, which tells you nobody is flying it. | added |
| F67 | — | feature | The radio was only scripted lines. | Build a call (who, turn/climb-descend/land, the number) and Transmit; aircraft read back and comply or refuse; the wrong callsign makes the wrong aircraft do it. | added |
| F68 | 2 | minor | Two airliners could share a callsign, so a call reached the wrong one. | New airliners take a callsign nobody on the scope is using. | fixed |
| F69 | 2 | minor | On a phone the order panel was cut off inside the square scope. | On a phone it sits below the scope. | fixed |
| F70 | — | feature | The pair could only chase one thing. | A second scramble while the pair flies together sends ALERT 2 after it; tabs under the scope (or a tap on a jet) pick which one your taps steer. | added |
| F71 | — | feature | Fuel only ever ran out. | ⛽ Call the tanker once per sortie: TEXACO 51 flies to the jet, a hose line shows, and the jet is full again. | added |
| F72 | — | feature | Nothing to adjust on the radar itself. | Gain (high sees into storms but adds speckle) and clutter filter (sea, rain, slow: hides drones too) as knobs under the scope, saved. | added |
| F73 | — | feature | Headings only through the radio menus. | Drag a line out of a selected aircraft; the heading goes out as a radio call and is read back. | added |
| F74 | — | feature | Landings needed no control. | Runway 27 queue: trainers coming home, REACH 41, maydays and forced smugglers need a clearance; no clearance or a busy runway is a go-around; clearing ahead of a waiting mayday is a wrong call. | added |
| F75 | — | feature | New actions had no feedback on the scope. | IFF rings and a FRIEND / CIVIL / NO REPLY tag, a radio wave from VANTA-3 to the called aircraft, call, flare, warning-shot, refuel and split cards, a runway strip with the landing plane. | added |
| F76 | 3 | minor | Bingo warning showed for nearly the whole flight (fuel is about 75 s). | Bingo under 20 s. | fixed |
| F77 | 2 | major | Phones: the turning radar sweep and track fades re-laid out the whole scope every frame (about 210 ms a second at 4× CPU slowdown). | The sweep turns in its own svg over the scope (GPU); on phones animations inside the scope step 4 times per cycle. Layout about 22 ms a second. | fixed |
| F78 | 2 | major | The wallpaper rules (`.wall`: 70 s drift, `position: fixed`, darkening filter on phones) also hit the room outlines in Site Control and the site plan: walls slowly scaled off their labels and cost layout every frame. | Room outlines use their own class `rwall`. | fixed |
| F79 | 3 | minor | Small ID badges in People cut "TS//SCI" to "TS//S". | Smaller label on the small badge. | fixed |
| F80 | — | feature | Every watch drew from the same kinds of traffic. | Rare nights: a drone swarm (call Security, too many to shoot), an airliner squawking 7700 (bring it in, it lands first), a defector (scramble, read the photo, lead it down, never shoot), a trainer lost in cloud (radio it home, clear it, log it). | added |
| F81 | — | feature | Records never showed up in Air Watch. | Story echoes: after IMG-004 a faint no-squawk track out of Hangar 2; after UA-013 a slow, flat return at sea. They say which record they match, the Pin card carries it, and nothing needs them. | added |
| F82 | 3 | minor | A trainer coming home showed "Cleared to land" and no buttons before you had cleared it, so it could not be logged. | The landing note shows only once cleared; until then the cue says to clear it in the runway box. | fixed |
| F83 | — | feature | The only way to learn an Air Watch skill was the live scope or the graded simulator. | Drills tab: six drills (log an airliner, talk a lost pilot round, scramble and stop a drone, call it in with proof, separate two airliners, land a trainer) on a cleared scope, with a coach that names each step and highlights what to press. A wrong move offers a retry. Nothing counts; the watch comes back after. | added |
| F84 | — | feature | Air Watch had one medal (qualifying). | Four desk medals: Top Cover (REACH 41 escorted in), Clean Watch (8+ tracks, A grade), Low and Dark (a smuggler caught), Runway 27 (3+ landings, no runway mistakes in a watch). Live watches only. | added |
| F85 | — | feature | A door alarm was one button; nothing showed who did it. | 🎞 Footage on held-door and tailgate alarms: scrub six frames from the door camera, find the one where it happened, match its time to the reader log and name the person. Right is a point, wrong is a wrong call. | added |
| F86 | — | feature | Nobody ever got in who should not. | Live intruder (live station, rare): in through the loading dock with a cloned badge, heading for the Archive or Hall C. Call Security from the alarm (20 s to arrive) and lock the doors ahead; locked doors refuse them. Caught before a room is right; reaching a room or getting away is an infraction. | added |
| F87 | — | feature | Power had no pressure beyond the daily test. | G1 overloaded (live station, rare): both incomers lost, G1 limited to 420 kW against 448. The Power page shows its load, the limit and a 45 s countdown. Shed in order (offices, then intake, then archive): offices + intake is right; shedding the archive or a vital feeder is wrong; doing nothing trips G1. Explainer updated. | added |
| F88 | — | feature | The station never dealt with people at the desk. | Badge desk (live station): a Badges tab with temporary badges and visitor passes. Check each against the staff roster and the visitors booked today (name, host, room, hours). Right calls count; refusing a good one is wrong; issuing a bad one is an infraction. | added |
| F89 | — | feature | Site Control had no way to practise one skill. | Drills tab (not during the check ride): four coached drills (held door, footage tailgater, generator overload, badge desk) on a quiet board. The coach points at each step; a wrong move offers a retry; nothing counts, and the board, breakers and badges come back after. | added |
| F90 | — | feature | Handing back the station said nothing about the shift. | End-of-shift report on hand-back: grade A–F, a line from Varga, counts, and a "Read these again" tip for each kind of call you got wrong. Every graded live call is tallied (alarms, footage, intruder, overload, badges, escape routes, vital feeders). | added |
| F91 | — | feature | Site Control had one medal. | Four site medals: Clean Shift (8+ calls, A grade), Caught at the Dock (intruder caught), Load Shed (overload handled right), Front Desk (5+ badge calls on a shift, all right). | added |
| F92 | — | feature | The airfield had one runway and a painted-on wind. | Crosswind runway: a second runway 04/22, a live wind sock and a "Runway in use" control. Landing and take-off checklists need the crosswind on the runway in use under 15 kt; a wind-shift task brings a wind the current runway cannot take. Clearing a jet past the limit is an infraction. | added |
| F93 | — | feature | Nothing living ever crossed the airfield. | Wildlife: gulls or deer on runway 09/27 block landings and take-offs. Send the bird patrol (from the fire station): it drives to them, scares them off and leaves via A2. | added |
| F94 | — | feature | The relay only ever failed; nobody attacked it. | Jamming hunt: noise on MW or SAT drags its quality down. The relay tab shows the link spectrum (tap a clean sub-channel to hop) and a direction finder (turn it until the signal is 90% or more; the map draws the bearing and marks the jammer). Report it once both are done. | added |
| F95 | — | feature | The alert pair never needed fuel or crews. | Fuel and readiness: a good landing leaves ALERT 1 on the apron at 20% fuel with no weapons; refuel, then re-arm, never both at once. Kade changes the alert state (ready-5 / ready-15); scrambles need ready-5. | added |
| F96 | — | fix | With the jamming panel open, the North Relay map collapsed to a sliver on PC. | The Outstations left column scrolls and its parts keep their size. | fixed |
| F97 | — | feature | Outstations had no way to practise one skill. | Drills tab (not during the check ride): five coached drills (landing checklist, runway change for the wind, bird patrol, ALERT 1 turnaround, jammer hunt) on a quiet airfield and relay. The coach points at each step, a wrong move offers a retry, nothing counts, and the shift comes back exactly as it was. | added |
| F98 | — | feature | Handing back Outstations said nothing about the shift. | End-of-shift report on hand-back: grade, a line from Kade, counts (landings, scrambles) and a tip for each kind of call you got wrong. | added |
| F99 | — | feature | Outstations had one medal. | Four medals: Clean Night (8+ calls, A), Foxhunter (jammer found), Crosswind (alert pair home on 04/22), Quick Turn (turnaround within a minute of landing). | added |
| F100 | — | feature | Site Command evacuation was one click: no doors, no muster count. | Evacuate is live: open escape doors (the smoke or device door is wrong), sound the alarm, people move to the muster point, then decide about the one person missing (fire service, by name). | added |
| F101 | — | feature | The threat call gave the device place for free. | The threat card is a live call: up to 3 questions; where and when are required; "Is this a joke?" ends it; the device door is marked once asked. | added |
| F102 | — | feature | The two-person rule was only a code lookup. | Lockdown and the clock cut first ask who countersigns: a code card holder who is here (one of the two is away each time). Yourself, someone away or someone without a card is a wrong call. | added |
| F103 | — | feature | Major actions left no paperwork. | Every evacuation, lockdown and clock cut queues an incident write-up on the Log tab (what, what you did, countersign, time). Each line is checked; the archive time (660 s ahead) is wrong. Five wait at most; older ones are logged as never written. Choices survive redraws. | added |
| F104 | — | feature | SKATE-4 was never flown, only launched and recovered. | Survey run: an arrow pad flies SKATE-4 in a close side view to a ring, then takes the picture. Modules block, the tether limits reach, the seabed raises silt (picture spoiled), and the module C hatch is a wrong call. Closes itself if the ROV is recovered. | added |
| F105 | — | feature | No tether emergency. | Tether snagged: tension climbs to 100% and parts it (ROV floats up). Pay out slack, then fly back round the side the tether went down; flying while tight or the wrong way adds tension; hauling parts it. | added |
| F106 | — | feature | A dive window was launch-now or hold. | Dive plan: pick a start hour (any whose 3 hours stay at sea state 3 or below; none: hold) and a tether (400 m right; 360 too short, 600 snags). A later start launches when its hour comes (20 s an hour). | added |
| F107 | — | feature | No sonar work. | Sonar search (ship, ROV on deck): sweep 3 of 4 lanes, read shadows (length = height, straight = man-made), mark the 2 m frame; a drum or boulder is wrong, lane 1 is a wasted pass. | added |
| F108 | — | feature | Site Command and Survey Control had no drills. | Drills tab on both (not on the check ride): Site Command 4 (fire evacuation, threat call, countersigned lockdown, clock cut paper first), Survey 4 (dive plan, survey run, snag, sonar). Coach points at each step; nothing counts; the shift state comes back. Drill helpers shared in js/cmd.js. | added |
| F109 | — | feature | Handing back either station said nothing about the shift. | End-of-shift report on hand-back: grade, a line from the night watch supervisor or Sato, counts and a tip per kind of call missed (write-ups count on Site Command). | added |
| F110 | — | feature | Neither station had medals. | Eight medals: Clear Head, All Out, Keep Them Talking, Paper Trail (Site Command); Calm Sea, Steady Pilot, Slack Hand, Shadow Reader (Survey). | added |
| F111 | — | feature | Stations never shared an event: a storm touched each one on its own. | Linked incidents (js/incident.js): one event across the stations on duty (live and on station; at least two). Each station gets a leg settled by its own task or a world check; the incident closes when all settle or at its deadline, and is kept in progress.incs. | added |
| F112 | — | feature | No view of an incident across stations. | Incident board strip at the top of every station: the incident, its deadline, each leg (waiting, handled, wrong, missed) with what it asks; tap a leg to open that station. Storm night: airfield snow, KESTREL (swell if SKATE-4 is down, else a dive window) and a lightning strike on the site mains 20 s in. | added |
| F113 | — | feature | A Site Command evacuation left Site Control running as normal. | While evacuated: the Site Control plan shows no staff, the badge desk is held, open alarms wait (their clocks stop) and nothing new arrives until All clear. | added |
| F114 | — | feature | The missing person at the muster count was known without asking anyone. | Evacuation is a linked incident when Site Control is on duty: Site Control gets the missing person's three last badge reads and must pick the latest; Site Command's count panel waits for it, then shows what Site Control passed on. | added |
| F115 | — | feature | Intruders on Site Control had nothing to do with Site Command. | Intruder chase: a live intruder opens a linked incident with Site Control and Site Command legs; the lockdown makes every door refuse them. | added |
| F116 | — | feature | Site Command could not see where Site Control was tracking the intruder. | The fence task card says where Site Control has them on the plan. | added |
| F117 | — | feature | Jamming on the North Relay had no effect on KESTREL. | Relay down, ship blind: a live jam with Survey Control on duty opens a linked incident; KESTREL loses its data link and must recover SKATE-4 (or keep it on deck). | added |
| F118 | — | feature | A closed incident gave no feedback on how it went. | After-action report on the closed Incident board: grade, minutes taken and the call that mattered for that kind. | added |
| F119 | — | feature | Linked incidents earned nothing and were not in the Handbook. | Four medals (Storm Night, Everyone Counted, Doors Shut, Eyes Back) for an incident with every part handled; Handbook lines on the board and on the lost link. | added |
| F120 | — | minor | On phone, almost every station button is 32–37 px tall, under the 44 px tap target (task actions, tab buttons, Got it, More in the Handbook, Hand back, End drill, dive-plan and runway controls, incident board parts). | Found by the G1 sweep. G3: on phone every station button is at least 44×44 px (inline terms and record links stay inline). | fixed |
| F121 | — | minor | On phone, the map zoom buttons (+ − ⟲) are 32×32 px and the North Relay route circles 34×30 px. | Fixed by the same 44 px rule. The sweep now fails on any small target, overlap, sideways scroll or page error. | fixed |
| F122 | — | feature | Nothing checked every station tab in every state for layout problems. | tests/sweep.test.js opens the five stations, every tab, on duty, in a drill, in a live incident, evacuated and locked down, on PC and phone. It fails on page errors and sideways scroll and lists overlapping panels and small tap targets. First run: no errors, no sideways scroll, no overlaps. | added |
| F123 | — | minor | On phone, alert banners sit on top of the Qualified card, hiding its title and insignia. | Found by the G2 playthrough. G3: the Qualified card now sits above the alert feed. | fixed |
| F124 | — | feature | No repeatable fresh-start playthrough of the station ladder. | tools/playthrough.js: a fresh save through all five station qualifications (simulator, read-in, check ride) with screenshots and the task list at each step. First run on PC and phone: all five reach live, no page errors. | added |
| F125 | — | polish | With every station on duty, an intruder chase came about every 29 minutes and a storm night about every 30, after the first 15 minutes, so many sessions never met them. | Intruder weight 3 → 6 (about every 15 min on a live Site Control) and storm chance 1 in 60 per 20 s check (about every 20 min). Evacuation (~6 min) and relay jamming (~10 min) left as they are. Phone at 4× CPU slowdown: about 60 fps on all five stations with an incident on the board; the only long task is opening Air Watch. | fixed |
| F126 | — | minor | On PC the stations put their tabs in the side list, so the G1 sweep only checked the first tab of each station there. | The sweep also clicks the side-list tabs, counts the screens it checked (101 per size) and fails below 60; a passing slide-in animation is only flagged if still overflowing 400 ms later. | fixed |
| F127 | — | feature | Nothing checked that saves from before Batches C–F still load. | tests/saves.test.js with two saves made on the builds before Batch C and before Batch F (tests/saves): every station stays issued, every tab opens, a storm links the stations and earns its medal, and the save survives closing and reopening. Both pass on PC and phone. | added |
| F128 | — | feature | The Act 2 blackout hit Site Control alone; the other stations and the Access Log step were not part of it. | Story incident Blackout: Site power (G1 onto the switchboard yourself), Air Watch (no missed calls on UPS) and the Access Log (who used Hall C in the dark) on one board. A story incident takes the board from a random one. | added |
| F129 | — | feature | Tracing the unlisted relay line in Act 3 involved Outstations alone. | Story incident Channel 03 on the relay: Outstations traces the line, Site Control locks Hall C (D-05) where it lands, Air Watch keeps the watch with no missed calls. | added |
| F130 | — | minor | tests/kes.test.js failed in the evening: a time-of-day medal card (Night Owl) was already up, so the rank card queued behind it. | The test closes any open card before promoting. | fixed |
| F131 | — | feature | The final switch-off asked for all five stations but gave none of them a part. | Story incident The switch-off: Site Control, Air Watch, the North Relay and Site Command each hold their part until room 4-11 is dark; KESTREL settles at module C. The board shows ROOM 4-11 DARK AT hh:mmZ until then. | added |
| F132 | — | feature | Nobody in the story reacted to how a story incident went. | After the blackout, the relay and the switch-off, the station mentor (Varga, Kade, Sato) and H. Arendt each write to the inbox with the parts handled; a grade of A or B raises that mentor’s trust by one, lower drops it by one. | added |
| F133 | — | feature | Incidents left no record once the board cleared, and the story incidents earned nothing. | Incident log (id, title, time, parts handled, grade) in the Case File and on the printed career record; medals Dark Hours, Line Owner and Last Watch for a clean blackout, relay and switch-off; the Handbook explains story incidents and the log. | added |
| F134 | — | feature | Mentors went silent after the switch-off; nothing showed how the relationship ended. | Each mentor you qualified under writes a farewell three minutes after the switch-off. Trust 3 or more: reference signed with a personal note and a keepsake on the desk (Kade’s patch, Varga’s slide rule, Sato’s watch, new Petrov’s Night Roster and Quill’s Old Lanyard). Trust −2 or less: reference refused. Handbook line added. | added |
| F135 | — | feature | A messy switch-off made no difference to how the story ended. | When the switch-off incident is graded C or lower, H. Arendt’s last message (proved or not) adds that the Inspector General will use the incident log against her report. Handbook line added. | added |
| F136 | — | feature | The story stopped at the switch-off messages; nothing told you what your choices led to. | “One month later” arrives six minutes after the switch-off, built from your Petrov choice, the module C dive, whether Arendt’s report was proved (and weakened), and your mentor references; channel 03 has the last line. Handbook line added. | added |
| F137 | — | feature | There was no single place to see how the whole posting ended. | A Final report card opens half a minute after the epilogue: rank, duty grade, the three story incident grades, each mentor reference (signed, with a note, or missing), medals, the Petrov choice, the module C dive, theories proven and the fate of Arendt’s report. Reopen it from Mission Control or the career record. Handbook line added. | added |
| F138 | — | fix | A reload during a story incident dropped it from the board, ungraded; a reload in the Act 2 blackout quietly restored the mains, so the act waited for a fix that could never happen. | Story incidents are kept in the save and rebuilt on load with the same id, deadline and settled parts. A reload in the blackout keeps feeder QA-3 tripped until you restore power. | fixed |
| F139 | — | polish | Only the confront ending and clean incidents were tested; the expose and poison endings and the critical mentor replies had no check. | Endings test plays the expose ending on a fresh save (Quill writes for Site Command, Petrov does not, the dive went inside, the board unproved), checks the poison epilogue line, and a badly handled story incident (trust down, critical replies from mentor and Arendt). | added |
| F140 | — | minor | Two parts of the switch-off incident (Site Control, North Relay) only checked that you were on station. | Site Control must check camera CAM-10 (SL4 corridor) during the countdown to confirm nobody is in room 4-11; the North Relay must confirm on the route table, after dark, that NG-CH03 is still running. Both are logged. (The code landed in the HANDOFF commit of PR 145.) | added |

## Story answers

- Q1 rename the tape deck: yes (F33).
- Q2 the 15:00Z booking: no answer, so the fixed time was removed (F34).
- Q3 M. Voss as night lead, Quill as Site Command mentor after the expose: confirmed.

## Checked, by design

- Channel 03 Morse plays only when you press Listen; with sound off the lamp shows it.

## Covered after the first report

- Poison and confront branches of the Petrov choice: both play through; Petrov stays your Site Command mentor.
- Proved closure: fin-proved arrives after the unproved one once the board is proved.
- Final act and closure on the phone: no overflow (found F37).
