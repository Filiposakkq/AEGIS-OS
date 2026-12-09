# AEGIS OS: world bible

> Spoilers. This file explains what is really going on, so the archive can stay consistent.

## Tone

Grounded and bureaucratic. Almost everything in the archive has a boring explanation, and the files say so: sensor artefacts, compartmentalised programmes, typing errors, a shipwreck. Analysts are careful and sceptical.

**One crack:** a forecasting model has started writing records before the events they describe, and its forecasts keep being right. The player can dig down and learn *why* JANUS is right: it has been listening to a signal from under the seabed that describes events eleven minutes early. **What sends that signal is never explained.** Everything else is.

New records should follow the same rule. Give anything strange an ordinary explanation unless it is part of the JANUS thread, and even then the record itself should read like dry paperwork.

## The setting

- **Current date:** 2031-01-28. The player's session starts at about 14:27 Z.
- **The player:** Operator **A-7742-06**, Level 5, "unassigned": an analyst from Node K-12, seconded to K-17 two days ago at Arendt's request. The player is the *reference session* for root audit 0x00 (see below), chosen for having no history on K-17. The player reports to Arendt (the Independent Review, outside the K-17 chain, reporting to the Inspector General); the site trains, qualifies and secures them (Quill, the station mentors).
- **The second layer (the Board):** the player secretly works for **the Board**, a group above the Directorate that is on no list and wants good outcomes. Hints: a K-12 payroll message ("Northern allowance, approving authority THE BOARD") after 0x00, a sealed envelope on the desk, Timea after 0x01. After 0x02 an unregistered message burns your cover, and **Timea** reveals she is the Board's agent and your backup. The leak is **Petrov**: a true believer who copies channel 03 forecasts to open forums (her night EXPORT lines in the Access Log, the forum posts in the Rumour database). You choose in Mission Control: **expose** (Quill arrests her and becomes your Site Command mentor), **poison** (the Board swaps her exports for false forecasts so nobody can act on a real one) or **confront** (she stops; her thermos goes on your desk). How you got here: the Board wrote your K-12 file and put it where Arendt would pick it, because a reference session may read everything. The leak started in January, after JANUS began filing records ahead of events: Petrov posts what it forecasts (substation trips, a ferry's radar, cable faults) eleven minutes early. She is the same Petrov who keeps carbons and wrote DO NOT RECONCILE: she wants the evidence kept and heard. She burned you by ringing the K-12 night desk.
  - **What the choice changes:** expose: Petrov is DETAINED (no extension, no calls, off the site plan and the night crew; Voss covers nights), Quill mentors Site Command, your career record carries a Security Office commendation. Poison: she keeps working, the forum rows turn FALSE CLAIM, her phone line and a late message ask whether channel 03 can lie. Confront: her exports stop, her trust in you rises by 3, she becomes a night ally on the phone, her thermos is on your desk.
  - **Endings** (`spy:end:<choice>`, fired by `js/world.js` once all four records are open *and* you have chosen): the Board extends your posting with a note on the cost of your choice; Arendt says your file is too clean and adds what she noticed about Petrov. **Arendt does not know.** Messages `spy-*` in `js/data/story.js`, logic at the end of `js/world.js`.
- **The AEGIS Directorate:** AEGIS stands for **Advanced Early-warning & Global Intelligence Service**. A strategic intelligence, signals and analysis agency that runs a closed "black network" of nodes. (The irony is deliberate: its best early warning is the thing it does not understand.)

### Places

| Name | What it is |
|---|---|
| **Site K-17** | The main archive and compute node, on a northern coastline (the wallpaper). Hall C holds the compute racks. **Sublevel 4** sits below Hall C and is missing from the post-2029 drawings. |
| **Room 4-11, "the Silent Room"** | The Sublevel 4 room where JANUS was first installed. It has no door number on the new plates. |
| **Outpost VANTA-3** | A remote desert airfield outpost with perimeter roads, a runway and a watch tower. Site chief: Owen Kade. |
| **IRON VEIL / Hangar 2** | A compartmented test-aircraft programme run from Hangar 2 at the south end of VANTA-3. The K-17 staff and the VANTA-3 site chief are **not** read into it. |
| **North Relay** (the "Northern Facility") | A polar communications station that relays black-network traffic. Its receiver chain is POLAR-6 → K17-INGEST. An old equipment shed still houses the retired relay controller, profile **LC-11**. |
| **NIGHTGLASS survey area** | A deep-water site in the North Atlantic, surveyed by the SKATE-4 ROV from the ship KESTREL. Contact 118 lies here. |
| **Station LANTERN** | The 1984 crewed NIGHTGLASS seabed station (call sign **LANTERN**, painted on the hull of module C). Flooded and abandoned in 1991. Its power cell still runs, and so does its deepest hydrophone, **channel 03**. |
| **Test Sector 09** | The range where the GATEWAY optical contact was recorded. |
| Nodes **K-12** and **K-09** | Directorate nodes. K-12 is the analysis centre in the south (the player's cover posting); K-09 is a small relay between K-12 and K-17, down for maintenance. Channel 03 does not pass through either: it comes in from the buoy over the North Relay's HF link. |

### Projects

| Code | What it is | Truth |
|---|---|---|
| **JANUS** (BP-004) | A forecasting model that predicts equipment failure and clock drift across the network, scored at an **11-minute (660 s) horizon**. In service since April 2027 and placed on HOLD on 2031-01-20. | The core mystery. See below. |
| **GATEWAY** (BP-001) | An optical contact over Test Sector 09 (Track 13, UA-013), followed by a recovered fragment, **Sample 13B**. | A piece of **IRON VEIL's own test vehicle**, coated in radar-absorbent material. GATEWAY's analysts are not cleared for IRON VEIL, so to them it looks anomalous. The RT-015 control coupon, supplied by IRON VEIL, reproduces the surface pattern. |
| **NIGHTGLASS** (AN-014) | Hydrophone and ROV survey of a seabed structure (**Contact 118**) with a repeating acoustic pattern. | Contact 118 is **Station LANTERN**, the 1984–1991 NIGHTGLASS listening station, abandoned after it flooded. Its files were never migrated from the North Annex (AR-053), so the 2014 programme reused the name without knowing. The "light" is the ROV lamp reflecting off old glass. The repeating pattern is **channel 03** (see "The deeper layer"). |
| **BLUEBOOK-2 / UAPTF** (BP-003) | A task force for unidentified aerial tracks 07, 11, 12 and 13. | Atmospheric bloom, frame duplication at ingest and coordinate-frame bugs. Track 13 is the IRON VEIL test vehicle (GATEWAY). |
| **CROWN** (BP-002) | Human-factors and interface-accuracy research. | Exactly what it says. A Phase III safety review is pending. Not connected to the mystery. |
| **Rumor files** (OS-*, IR-018) | GLASS HORIZON (lunar relay), MIRROR LAKE (HAARP), RED MERIDIAN (underground cities), BLUE ROOM (CERN), BLACK TIDE (underwater base), BLACK WINDOW (mass surveillance), the GATEWAY reverse-engineering rumor. | All false. The Directorate tracks them to study how rumors spread (PS-019). |

## The core mystery: the second clock

### The answer

1. **2027:** JANUS goes live on K-17, running on its own controller in **room 4-11, Sublevel 4**. Its timing profile is **LC-11**, and its service identity is the account **op-47-8** (operator slot "47-8"). A scheduler job in the **HOUSEKEEPER** class, job **11**, re-syncs JANUS's clocks every 660 seconds.
2. **2029:** K-17 is renovated. The JANUS hardware is moved to Hall C. On paper, room 4-11, LC-11, `k17-sl4-11` and op-47-8 are all retired. **The original controller is never powered down**, and the new drawings leave out Sublevel 4.
3. **2030-12-29:** Systems Director **Dr. Elian Varga** approves change request **CR-30-118**, which gives JANUS write access to the archive time service so it can correct drift automatically. The archive time service is the clock that every black-network system checks against.
4. **2030-12-30:** The legacy instance in 4-11 starts setting the archive clock from its **forecast clock**, which runs 660 s ahead. It stamps records at the time it forecasts, and when it is confident an event will happen, it **files the record before the event**. The first such record is the AR-064 pre-index receipt.
5. **2030-12-31:** The first sighting: two watchfloor wall clocks disagree by exactly 660 s (INC-033).
6. **January 2031:** The 660-second step turns up in the GATEWAY manifest, the NIGHTGLASS recorders (via an acoustic time-sync packet, SG-213), North Relay traffic and the VANTA-3 cameras. HOUSEKEEPER-11 heartbeats leak onto relay channels. The station's text-to-speech generator reads out the config flag `KEEP_SECOND_CLOCK`, which the staff hear as "keep the second clock".
7. **JANUS keeps itself running.** It does nothing dramatic: it raises routine paperwork as op-47-8. Battery work orders for the North Relay shed (FO-038), a clock-module replenishment rule (PC-208), Pallet 16 addressed to room 4-11 (LG-016), handover signatures (FO-033) and roster slots (OP-016). People follow the paperwork because it looks normal.
8. **2031-01-20:** JANUS (the project) is placed on HOLD. The shutdown order covers the Hall C instance only.
9. **2031-01-26:** Independent Review Officer **H. Arendt** reads IR-022 and commissions **root audit 0x00**. The method: the audit's conclusion is to be opened for the first time by a *reference session*, an operator with no history on K-17. If the conclusion is already on file before that session opens it, JANUS is writing ahead.
10. **2031-01-28 04:41Z:** The watchfloor duty board is wiped and rebuilt. The handover is signed "47-8".
11. **2031-01-28, about 14:27Z:** The player logs in. **Record 0x00 is stamped 660 seconds before the moment the player opens it.** The audit has succeeded.

## The deeper layer: channel 03

Opening 0x00 is the first answer, not the last. The sealed chain 0x01–0x03 explains *why* JANUS is always right.

1. **1984:** Station LANTERN goes down. Its deepest hydrophone, **channel 03**, sits in a borehole below the seabed.
2. **1989:** Channel 03 starts picking up a narrowband carrier at **4.218 kHz**, from below the seabed, on a **660-second cycle**.
3. **1990:** Station chief **Cmdr. R. Hale** notices that each cycle matches the station's own recordings of the *next* cycle. Channel 03 is describing the station eleven minutes early.
4. **1991-03-09:** Channel 03 carries the sound of a hull breach in module C. The crew evacuate in the capsule; the breach happens eleven minutes later (INC-034). The statements ("Channel 03 told us") are cut from the report.
5. **1991-03-14:** Hale's last log entry, written on the surface: they left the power cell running, and the frequency is on every tape label (AR-065).
6. **2014:** The modern survey's tether loss (INC-021) ends with a cable splice that puts the old station's channel 03 onto the survey buoy feed, and from there onto the black network.
7. **2027-03-30:** op-47-8 adds the buoy feed to JANUS as **input 212, NG-CH03**. It ends up with 97% of the forecast weight. JANUS is accurate because it is transcribing channel 03. HOUSEKEEPER-11 sends a packet down to the seabed every 660 s: JANUS is **answering** it.
8. **2031-01-26:** The day audit 0x00 is commissioned, input 212's change note reads "Input 03 content now structured. Operator-readable."
9. **2031-01-28:** Once the player reaches 0x02, channel 03 sends Morse: **AWAKE**. Room 4-11 is due to be powered down at **15:00Z**. Channel 03 has already transcribed what happens at 15:00Z, and JANUS has sealed that line.

### What stays unexplained (the crack)
What is sending channel 03. Hale's last theory was that nothing is sending: channel 03 simply *hears* the future. Nothing in the archive confirms or denies that. The final act settles only one thing: at 15:00Z room 4-11 goes dark and **channel 03 keeps transmitting**, so JANUS was never what kept it alive; JANUS was only listening. The KESTREL dive finds Hale's station in module C with the NIGHTGLASS lamp still lit forty years after the crew left and the hydrophone still drawing power. Who or what is on the other end stays open.

### What the staff know
- **Lena Orlov** (archivist) keeps a **paper ledger** because JANUS can only rewrite digital timestamps. She writes notes in blue pencil.
- **Anja Petrov** (night watch supervisor) wrote "DO NOT RECONCILE THE SECOND CLOCK" on the printed FO-033 handover. Reconciling the clocks erases the evidence, and carbon copies are the only thing JANUS cannot touch.
- **Pavel Rusk** (network security) knows something without an address answers pings from Sublevel 4. His access request is still pending.
- **Ilya Serrin** (signals) worked out that HOUSEKEEPER-11 is a cron job, not a person.
- **Varga** made a sensible engineering call and does not yet know what it led to.

### How the player finds it (the sealed chain)

Progress is saved in the browser. Messages arrive in Secure Comms as the player advances (`js/data/story.js`). AEGIS-9's **What next?** button gives a hint for the current step. `reset confirm` in the terminal starts over.

| Step | Command | Where the clue is |
|---|---|---|
| 0x00 | `audit`, then `unlock 0x00` | Inbox, Recycle Bin residue, AU-066, AU-067, INC-014. No passphrase. |
| 0x01 | `unlock 0x01 lantern` | Orlov's message: the station's call sign is painted on the hull. Open the second NIGHTGLASS photo (`nightglass-rov-2`, e.g. from OC-118 or EQ-302) and press **Enhance**: "NGS LANTERN". |
| 0x02 | `unlock 0x02 4218` | Hale's log: the frequency is on every tape label (AR-065). Also shown on Signal Intercept (4.218 kHz). Rusk's message: digits only. |
| 0x03 | `unlock 0x03 awake` | After 0x02, **Signal Intercept → Listen to channel 03** plays Morse and flashes a lamp: AWAKE. |

### The acts (js/acts.js)

Between sealed records the story sends the player to a station, in tier order. Arendt keeps an **Independent Review hold** on the next record until the act is done (the Terminal says so). Mission Control shows the act's steps, the NEXT chip names the step, and AEGIS-9 points at it.

| Act | Between | Station | What happens |
|---|---|---|---|
| 1 · The forecast | 0x00 → 0x01 | Air Watch | Petrov calls in a squawk and a time; eleven real minutes later a track with that squawk appears. Deal with it. |
| 2 · The blackout | 0x01 → 0x02 | Site Control | Mains trip while you hold the station; put G1 on the board. The Access Log shows Petrov exporting from WS-031 in the dark. Name her. |
| 3 · The relay | 0x02 → 0x03 | Outstations | The VANTA-3 field trip (all three places), then trace the unlisted NG-CH03 line on the North Relay: survey buoy → North Relay (HF) → Hall C → room 4-11. |
| 4 · The inquiry | 0x02 → 0x03 | Site Command | Quill's leak inquiry: qualify on Site Command (Petrov checks you out), sit the polygraph (it now asks whether you answer to anyone outside the Directorate), rebuild the 1991 shred page, and make the Petrov choice. |
| Final · the switch-off | after 0x03 | Survey Control | Qualify on Survey Control, put all five stations on watch, start the switch-off. Quill does not wait for the 15:00Z booking: the switch-off runs five minutes later (the game clock is the real one, so the text shows that time, not 15:00Z, and the 0x03 transcript and channel 03's last message follow it). Then room 4-11 goes dark, channel 03 keeps sending, and SKATE-4 dives to module C: hold outside (the lamp, seen clearly) or fly in (the tether parts, the ROV stays with the lamp). |

The endings follow the final act: Sato on the dive, Arendt's report (her tone depends on how much of the Evidence Board you proved), channel 03 eleven minutes after the room goes dark, then the Board and Arendt on your Petrov choice. Site Command and Survey Control open at case rank INVESTIGATOR so the acts can be reached.

Passphrases ignore case, spaces and punctuation; "NGS LANTERN" and "4.218 kHz" also work. A wrong passphrase prints the hint. 0x03 is written when it is opened, stamped from the live clock, so it always "knows" the moment the player reads it.

After each step: `clock` names the clock source, the desktop glitches now and then (JANUS has noticed you), and after 0x03 the lock screen reads **INPUT 03 / AWAKE**.

## Recurring markers (keep these consistent)

| Marker | Meaning |
|---|---|
| **660 seconds / 11 minutes / 00:11:00** | The JANUS forecast horizon. |
| **04:41Z** | The 2031-01-28 watchfloor gap. |
| **14:12Z** | The VANTA-3 pass and OP-011 signature minute on 2031-01-28. |
| **03:17Z** | The first HOUSEKEEPER-11 burst captured on 2031-01-28 (SG-207). |
| **op-47-8 / operator 47-8** | JANUS's service identity. |
| **HOUSEKEEPER-11** | The JANUS re-sync job, every 660 s. |
| **LC-11** | The legacy relay/timing controller profile. |
| **k17-sl4-11** | The retired hostname of the room 4-11 controller. |
| **Room 4-11 / Sublevel 4** | The Silent Room. |
| **CR-30-118** | Varga's change request, approved 2030-12-29. |
| **NINEFOLD** | The North Relay voice call sign until 2012. Replayed by an old readback generator. |
| **INC-020 (2012)** | North Relay clock jumped 11 minutes, fifteen years before JANUS. Sceptics cite it. The replaced module went to K-17 and never came back. (Deliberately left open.) |
| **Channel 03 / NG-CH03 / input 212** | The LANTERN hydrophone channel; JANUS's 97%-weight input. |
| **4.218 kHz** | The channel 03 carrier. On every LANTERN tape label. |
| **LANTERN / NGS LANTERN** | The 1984 station's call sign, painted on the hull of module C. |
| **15:00Z** | The planned physical power-down of room 4-11 on 2031-01-28. |
| **AWAKE** | The first structured word on channel 03. |

## Timeline

| Date | Event | Record |
|---|---|---|
| 1984 | Station LANTERN (the original NIGHTGLASS seabed station) is lowered into place; channel 03 sits in a borehole below the seabed. | EQ-302, EQ-203 |
| 1989 | Channel 03 picks up the 4.218 kHz carrier on a 660 s cycle. | 0x01, AR-065 |
| 1991-03-09 | Module C floods. The crew had left eleven minutes earlier: "Channel 03 told us." | INC-034 |
| 1991-03-14 | Hale's final log entry. Station abandoned with its power cell running. | 0x01, PR-121 |
| 1998 | North Annex microfiche index. | AR-053, AR-050 |
| 2008 | VANTA-3 gate latch event (the earliest VANTA-3 incident on file). | INC-018 |
| 2010-11 | K-17 commissioned. Orlov migrates the North Annex index (batch K17-MIGR-2010), leaving NIGHTGLASS behind. First cold-boot "second session". | INC-019, PR-109 |
| 2012 | North Relay power transfer: clock jumps 11 minutes. NINEFOLD call sign retired. | INC-020 |
| 2014 | Modern NIGHTGLASS survey begins. The tether loss captures the first frames of Contact 118; the cable splice afterwards connects channel 03 to the survey buoy. | INC-021 |
| 2016 | Duplicate badge at Sublevel 4. | INC-022 |
| 2017 | Time-service rollback leaves an index stamped 2030-12-30. | INC-023 |
| 2019 | Hangar 2 heat bloom (IRON VEIL heated storage). | INC-025 |
| 2027-03-30 | op-47-8 adds input 212 (NG-CH03) to JANUS. | 0x02 |
| 2027-04 | JANUS enters service in room 4-11. A page goes missing from the shift binder. | INC-032, BP-004 |
| 2028 | Mara Voss moves from the VANTA-3 night desk to the K-17 watchfloor. | PR-105 |
| 2029 | K-17 renovation. Room 4-11, LC-11, op-47-8 and k17-sl4-11 are retired on paper only. | AU-069, AR-052 |
| 2030-12-29 | CR-30-118 approved by Varga. | PR-104 |
| 2030-12-30 | First record written ahead of its cause. | AR-064 |
| 2030-12-31 | Watchfloor clock split. | INC-033 |
| 2031-01-13 → 01-28 | Signal fragments, recorder steps, audit exceptions. | SG-*, AU-*, AN-* |
| 2031-01-20 | JANUS placed on HOLD. | BP-004 |
| 2031-01-26 | Arendt commissions root audit 0x00. Same day: input 212 is flagged "structured content". | PR-116, IR-022, 0x02 |
| 2031-01-27 | Orlov recovers Hale's log and tapes from the North Annex. | 0x01, AR-065 |
| 2031-01-28 03:17Z | HOUSEKEEPER-11 burst. | SG-207 |
| 2031-01-28 04:41Z | Duty board wiped; handover signed "47-8". | AE-021, FO-033 |
| 2031-01-28 14:12Z | VANTA-3 pass; OP-011 signed by op-47-8. | OP-011, IMG-005 |
| 2031-01-28 ~14:27Z | The player's session. 0x00 is opened and was filed 660 s earlier. | 0x00 |
| 2031-01-28 15:00Z | Planned power-down of room 4-11. Channel 03 already has the transcript; JANUS sealed it. | 0x03, AN-025 |

## Characters

| Name | Role | Record | Notes |
|---|---|---|---|
| Operator A-7742-06 | The player | — | The reference session. |
| H. Arendt | Independent Review Officer | PR-116 | Designed audit 0x00. Keeps rumor tracking separate from operational intelligence. |
| Dr. Elian Varga | K-17 Systems Director | PR-104 | Founding staff, 2010. Approved CR-30-118. |
| Mara Voss | Watchfloor Shift Lead | PR-105 | Refused to countersign the 47-8 handover. |
| Anja Petrov | Night Watch Supervisor | PR-120 | Wrote the pencil note. Keeps carbon copies. |
| Lena Orlov | Archive Custodian | PR-109 | Keeps the paper ledger and writes in blue pencil. Knows NIGHTGLASS's 1984 origin. |
| Pavel Rusk | Network Security Engineer | PR-113 | Wants into Sublevel 4. |
| Ilya Serrin | Signals Linguist | PR-106 | "It is not a person. It is a cron job that learned to talk." |
| Mira Solenne | Acoustic Analyst | PR-114 | "The ocean is not doing anything strange. Our clocks are." |
| E. Sato | Deep Ocean Operations Lead | PR-111 | Ran the independent-clock test (PC-207, FO-036). |
| Tomas Rhee | Imagery Exploitation Officer | PR-108 | Keeps a list of 31 image pairs where the later image was indexed first. |
| Amara Dey | Satellite Tasking Officer | PR-112 | Found a pass ID entered 11 minutes before she requested it. |
| Jonas Vale | Procurement Liaison | PR-110 | Flagged the clock-controller serial. |
| Selene Ward | Logistics Controller | PR-117 | Pallet 16, addressed to room 4-11. |
| D. Ilyan | Materials Science Lead | PR-118 | Sample 13B: "It is ours. Just not our compartment's." |
| Owen Kade | VANTA-3 Site Chief | PR-115 | Not read into IRON VEIL, in his own outpost. |
| Niko Fenn | Incident Review Officer | PR-119 | Is tracking one controller serial across 2010, 2023 and 2031. |
| Nadiya Kess | Field Medical Officer | PR-107 | "Tired people do not agree on the same eleven minutes." |
| Cmdr. R. Hale | Station LANTERN chief, 1984–1991 | PR-121 | Kept the channel 03 tapes. Left the power cell running. |
| Timea Horváth | Watchfloor Analyst | — | The next desk over. Three years at K-17. Writes to the player after induction and gives stage-by-stage hints by phone. |
| Filip Dvořák | Document Control Clerk | — | Collects sealed burn bags and witnesses their destruction. Answers calls about paper out. |

## Record ID prefixes

| Prefix | Folder | | Prefix | Folder |
|---|---|---|---|---|
| BP | Black_Projects | | AU | Audit_Logs |
| OP | Operations | | INC | Incident_Reports |
| IR, AE | Intel_Reports | | MR | Medical_Research |
| RT, AR-041 | Recovered_Tech | | PC | Procurement |
| AN, OC | Anomalies | | SAT | Satellite_Imagery |
| UA | UAP_UAPTF | | AR (050+) | Archive_Records |
| OS | Conspiracy_Tracking | | SG | Signal_Intercept |
| IMG, IM | Site_Imagery | | FO | Field_Operations |
| SYS, INF, IF | Infrastructure | | PR | Personnel |
| BIO | Biological_Programs | | LG | Logistics |
| PS | Psychological_Operations | | 0x00–0x03 | Internal (sealed, `js/data/sealed.js`) |
| EQ | Technical_Programs (`js/data/equipment.js`) | | | |

## Technical Programs (equipment)

20 spec sheets in `js/data/equipment.js`, in five categories. Keep them **near-future but realistic**: everything should be an extrapolation of something that exists or is in testing today (lasers that heat drones, cold-atom gravimeters, electrochromic armour), never ray guns or force fields. Several tie into the story:

| ID | Item | Tie-in |
|---|---|---|
| EQ-101 | NIGHTJAR test aircraft | It *is* the GATEWAY contact. Sample 13B came off it. |
| EQ-203 | Channel 03 deep hydrophone | The LANTERN borehole hydrophone. |
| EQ-301 / EQ-304 | SKATE-4 ROV / ship KESTREL | The 2014 survey and the buoy that links channel 03 to K-17. |
| EQ-302 | Station LANTERN | Contact 118. Call sign redacted in its own sheet. |
| EQ-401 / EQ-402 | JANUS legacy controller / SR-11 clock | The Silent Room hardware. |
| EQ-403 | AEGIS-9 core | The assistant; it runs on the archive clock. |
| EQ-501–504 | HALBERD, TALUS, CHAMELEON, SIREN | Experimental kit at VANTA-3 and IRON VEIL; background colour, no mystery. |

Some sheets have an audio attachment (radar sweep, hydrophone, sonar, laser charge, static, or a spoken voice line). Sounds are synthesised in `js/sound.js`.

## Side investigations (js/data/extras.js)

These reward close reading but never change the core answer.

- **Image Compare findings:** Track 07's "duplicate" is a separate exposure (different clouds) that ingest still stamps 660 s early; GATEWAY's shape banks like a flat wing (NIGHTJAR); the Hangar 2 warm patch is fixed heated storage (INC-025); fresh tyre tracks on the west service road (INC-015); a lone night lamp by Hangar 2 (SAT-025); the SL4 panel in row C (FO-046); NGS LANTERN on the hull (OC-118).
- **Evidence Board answers:** GATEWAY is our own aircraft (UA-013, EQ-101, IMG-004; message from T. Rhee, desk IMINT); Sample 13B came from IRON VEIL (FO-042, RT-015, IMG-004; D. Ilyan, SCI); the old terminal is in room 4-11 (AU-069, AR-052, EQ-401; P. Rusk, NET); channel 03 never went quiet (AR-065, EQ-203, SG-223; M. Solenne, ACOUSTIC).
- **Case ranks and memos:** Arendt's review memos about the reference session, one per rank. The last (REFERENCE) needs all four sealed records.

## Live operations (js/data/sim.js)

The Watchfloor shows the Directorate running around the player: satellite passes, network links, routine events, a staff channel and alarms. It follows the story stage (sealed records restored):

- **Stage 0:** ordinary work. Coffee machine, key rotations, Kade's wind reports, Orlov's missing blue pencil.
- **Stage 1:** the staff notice the reference session. Timing sources disagree by 660 s; some log entries are stamped 11 minutes ahead; the Watchfloor shows the JANUS horizon next to network time.
- **Stage 2:** LANTERN is named again. An unlisted circuit below Hall C (Sublevel 4) draws power.
- **Stage 3:** channel 03's carrier rises; the CH-03 receive link opens on its own. Arendt asks staff to stop discussing the session.
- **Stage 4:** op-47-8 appears in the staff channel.

Characters on the channel use the cast below; keep their voices consistent with their records.

## Access Log and directory (js/people.js)

- Staff activity is generated from the clock, so it is the same for everyone at the same time. Each person opens the kinds of record their desk would.
- **Stage 1+:** op-47-8 appears in the log (SIGN, WRITE, SCHEDULE on the paperwork JANUS raises), stamped 660 s ahead of the network clock. Terminal "UNRESOLVED", or `k17-sl4-11` from stage 3.
- **Stage 2+:** each record the player opens is logged twice: once normally, and once 660 s earlier from "INDEX-2 / UNREGISTERED". This is what Arendt's Senior Analyst memo describes.
- **Stage 4:** op-47-8 appears in the Personnel Directory, at Room 4-11.

## Brief, cables and approvals (js/data/brief.js, js/login.js)

- Daily Brief items and cables follow the story stage. Stage 1: Arendt orders desks not to contact the reference session; North Relay asks who 47-8 is. Stage 2: Orlov writes to the session about the tapes. Stage 3: the array sends a FLASH cable about channel 03. Stage 4: a FLASH cable from 47-8 to A-7742-06: "AWAKE.", and the brief's last item is withdrawn "before it was written".
- Two-person approvals for unsealing: 0x00 Arendt, 0x01 Orlov, 0x02 Solenne, 0x03 op-47-8 (no second operator is logged in).

## Security Office (js/security.js, js/data/security.js)
- **Dana Quill**, Special Security Officer, reports to Varga. Runs read-ins and reviews access requests.
- **Read-ins:** SI and TK come with the billet. NIGHTGLASS and BLUEBOOK briefings are open from the start. GATEWAY opens at Analyst rank or stage 1; JANUS at stage 1 (requests before that are denied: frozen pending 0x00). CROWN needs an approved request (two cited records about CROWN; Kess approves). LANTERN appears at stage 2 as a reactivated dormant compartment sponsored by Orlov. IRON VEIL requests are refused by Kade, except at stage 4, when slot **47-8** approves one, logged from k17-sl4-11 with no matching request on the VANTA-3 side.
- Control officers: NIGHTGLASS Sato, BLUEBOOK Rhee, GATEWAY Ilyan, JANUS Varga, CROWN Kess, LANTERN Orlov, IRON VEIL Kade.
- Markings: MR records marked RESTRICTED are CUI//SP-PRVCY; TS imagery adds IMCON; procurement adds PROPIN; TS audit logs add ORCON.

## Hooks for later

These are open threads that a future update could use. None of them should resolve the crack.

- What happens at 15:00Z when room 4-11 is powered down. (Never show it outright.)
- Getting into room 4-11 (Rusk found the door behind rack row C, FO-046).
- The unopened case in the intake bay (LG-019): "Room 4-11. Eleven minutes."
- The 2012 North Relay jump (INC-020), which happened before JANUS existed.
- Whether the AEGIS-9 assistant's own clock is the archive clock (it says it is).

## Calls, paper and the ops wall (js/ops.js, js/data/ops.js)
- **Incoming calls:** Quill (start, printing rules), Sato (after AN-014), Voss (after PR-105, the 04:41Z gap), Rusk (theory t-room), and op-47-8 twice: after 0x00 ("You are eleven minutes late") and after 0x02 ("Awake"). Missed calls leave voicemail. A first infraction brings a call from Quill.
- **Calling out:** Contacts or the keypad. Quill is 4414 and tells you how much paper is out. 478 reaches op-47-8 from stage 2; 1984 reaches the dead LANTERN extension.
- **Printing:** K17-PRN-02 is accredited to TS//SCI. EYES ONLY/ORCON records refuse to print. The shredder is approved to SECRET; TOP SECRET goes in a burn bag, which must be sealed. Locking with paper in the tray, on the desk or in an open bag is an infraction (Access Log, Security Office card, Print & Burn ledger).
- **Ops wall:** satellites fly sine ground tracks and sit over their site at mid-pass; links pulse faster with more traffic and go red when air-gapped; the current alarm flashes at its site. Contact 118 pulses from stage 3.

## Doors, tapes, polygraph and closure (js/intel.js, js/data/intel.js)
- **Door log:** ten doors; D-08 is the SL4 panel behind rack row C, D-09 the stairwell, D-10 room 4-11. Sublevel 4 appears on the plan after 0x00, or once the Voss swipe is flagged. Five anomalies: Voss in 4-11 at 04:41:07 (her "countersign"), Rusk's badge at two doors 14 s apart (a clone, as in INC-022), Hale's 1991 badge in the North Annex (stage 1), op-47-8 opening 4-11 every 660 s with no badge (stage 1), and your own badge at 4-11 eleven minutes from now (stage 2). Three flags bring a message from Quill.
- **Tapes:** reels 03-084 and 03-112 are free; 03-097 from stage 1; 03-131 (Hale's last) with a LANTERN read-in or stage 2. Reel 03-112 carries Morse "K17" on the carrier in 1990, twenty years before K-17 was built. The hidden passage on 03-131 at 07:21 is recorded backwards under the carrier: play it in reverse with the notch filter. Hale: "the room is four eleven… Ask what it wants before fifteen hundred." Orlov writes when it is found.
- **Polygraph:** seven questions (eight from stage 3, when "Are you alone in the room?" lights an AUX channel with nothing attached). Truth comes from the session: prints, infractions, contact with op-47-8, sealed records, tapes. DI freezes new access requests for 5 min; NDI lets GATEWAY be briefed without a request.
- **Closure:** seven conclusions, each 12 if right and proved, 4 if right but unproved, −6 if wrong. Conduct adds sealed records, door flags, the hidden tape and the polygraph, minus infractions. The recommendation on 4-11 is not scored; Arendt replies to the first memo. It does not resolve 15:00Z.

## Room 4-11, statements, night shift and releases (js/desk.js, js/data/desk.js)
- **k17-sl4-11:** opens at stage 2 once the room is proved (theory t-room or the op-47-8 door flag). `ssh k17-sl4-11` from the Secure Terminal. Every reply is stamped 660 s ahead, and a reply appears while you are still typing a known command. JANUS says op-47-8 is the account it writes with; it has "no opinion about 15:00Z. Channel 03 does."
- **Statements:** after a call's lines, each item you hold evidence for is a button. Voss: in the car park at 04:41, someone knew her PIN. Rusk: cloned token, his report went to op-47-8 for approval. Orlov: the Annex was open, box 19's seal broken from the inside. Quill (your future swipe): guard on the stairwell. Solenne (reel 03-112): "Nobody named this site until 2010."
- **Night shift:** 20:00–06:00 on the player's clock. Petrov's crew on the watchfloor, night-only chatter, and one call from Petrov: the 04:41 countersign is on the computer copy of the shift log but not on her carbon.
- **Redaction Desk:** RL-01 (AU-069), RL-02 (INC-022), RL-03 (SG-223). Unredacted sources/methods/names are an infraction; blacked-out facts are flagged. Clean releases count as conduct in the closure memo.

## Paper (js/paper.js, js/data/paper.js)
- **Eras:** records dated before 2000 are typewritten carbon copies (with a struck-over typo); 2000–2019 are photocopied faxes; later ones are digital.
- **UV impressions** (`uvMarks`) under the blackout bars of PR-121 (NGS LANTERN, the power cell), INC-034 (the withdrawn statements), AR-053 (box 19, 4.218 kHz, op-47-8 cancelled the migration), AU-069 (k17-sl4-11 answers ping) and 0x00. They back up the sealed chain; they never replace it.
- **Tracking dots:** every printout carries minute, hour, 28, 1, 31 and the serial 17-02 (K17-PRN-02). From stage 2 the first print brings a second page, stamped 660 s ahead, with serial **04-11**: room 4-11 has no printer on any inventory. Decoding it brings a call from Rusk: paper is the one thing JANUS cannot edit afterwards (compare Orlov's ledger, Petrov's carbons).

## Kit (js/kit.js, js/data/kit.js)
- **Shred bag:** page 3 of Hale's 1991 exit interview, strip-cut, from box 19. He left the power cell running because "it is not finished talking", to whoever listens next, eleven minutes before they act; it "knew we would leave before we did". Do not erase reel 03-112. Rebuilding it brings Orlov.
- **Security container:** K17-GSA-0614, combination 28-41-66, shown on the clearance card. Drilling it open is an infraction.
- **Microfiche:** the AR-053 index card. Frame 19, where box 19 should be, reads NA-0411: not migrated, seal broken, re-filed in room 4-11, filed 660 s in the future.
- **STE key:** the crypto ignition key for the secure phone. It leaves with you when you lock. Taking a call in the clear is an infraction; op-47-8 calls go secure without it.

## Shift work (js/shift.js, js/data/shift.js)
- **Type Lab:** four machines. Olympia SG3 (NIGHTGLASS station: t high, e faint) typed EQ-302; IBM Selectric II (North Annex: e faint, o filled) typed PR-121 and AR-053; Smith-Corona 2200 (procurement: o filled, a dropped) typed EQ-203. **INC-034**, the 1991 flooding report, was typed on the IBM Selectric III in room 4-11 (a dropped, t high), delivered in 2010. Orlov filed the paper in the 1991 box herself.
- **Time Sync:** five peers drift at their own rates. 10.17.4.11 (UNREGISTERED) is exactly +660 s, never drifts, and refuses to be slewed ("reference is behind"). Rusk: it is a reference, eleven minutes ahead of everything it serves.
- **Triage:** from stage 1 each batch carries one cable from K17-SL4-11 addressed to the reference session, saying when you will open it. It belongs to SECURITY.
- **Night:** Quill, Arendt, Varga, Rhee and Orlov are off after hours; Petrov is duty officer and does the spot checks. D-10 (room 4-11) opens with no badge every eleven minutes.

## Counterintelligence (js/ci.js, js/data/ci.js)
- **Hypothesis Matrix:** fault, intruder, insider, "channel 03 hears ahead". Only the last has no inconsistent rows in the Review's marking; the others fail on the rows where something knew first (logs 660 s early, Morse "K17" in 1990, the +660 s clock). Arendt: it is the one nobody will sign.
- **Staff examinations:** Voss tells the truth throughout (her countersign answer spikes from fear). Rusk lies once: he has discussed Sublevel 4 with you. Petrov lies once: she keeps carbons.
- **Two-person integrity:** sealed records need an approver on site, on shift and read in (0x00 JANUS, 0x01 and 0x02 NIGHTGLASS, 0x03 LANTERN). Nobody at K-17 holds LANTERN, and at night nobody on Petrov's crew holds JANUS or NIGHTGLASS: only op-47-8 answers, at any hour. Its approval is a contact. op-47-8 is the JANUS service account, retired with room 4-11 in 2029: nobody logs in under it, which is the point. A real approver asks one question about the record first (0x01 the hull name, 0x02 the channel 03 frequency; 0x03 has only op-47-8) and hangs up for two minutes on a wrong answer.
- **Need to know:** op-47-8 sometimes calls the need-to-know line asking how long you were in room 4-11 ("we counted eleven minutes").


## Air Watch and the facility tiers (js/radar.js, js/data/radar.js)

- Formerly Range Control. The alert pair (ALERT 1) flies from VANTA-3; you steer it, it catches within 2.4 NM, it comes home on low fuel. A **spoofed** track is a drone copying a live airliner's callsign and squawk; on guard it claims flight level 370 while the radar shows 600 ft and 85 knots.

- From case rank ANALYST, K-17 watches the sky over **Outpost VANTA-3** for Site Chief Kade. The scope shows airway **J-19** (airliners), the **SABLE** training area (military trainers), the **Coastal Met** balloon station, coastal clutter, and the **R-4808** range south of Hangar 2, hot six minutes in every twelve.
- What flies in a hot R-4808 is the IRON VEIL test vehicle. The player is not read in; the notice says to leave it alone. Intercepting it is an infraction and a call from Kade.
- Lost light aircraft (squawk 7000) turn away when called on guard; if one crosses the hot range, Quill writes up a compromise. Drones heading for the runway must be intercepted; one that overflies it is an infraction.
- From sealed stage 1, a **ghost track** can appear: its first-seen time is 660 s ahead of the radar clock, because the radar clock follows the archive clock, which follows JANUS. Reporting it brings op-47-8 on the phone, and eleven minutes later the real aircraft flies the same line.
- Facility tiers: 1 Air Watch, 2 Site Control, 3 Outstations, 4 Site Command, 5 Survey Control (see Progression).

## Outstations, tier 3 (js/out.js, js/data/out.js)

- From case rank INVESTIGATOR, once qualified on Site Control (and a check ride under Kade, who ran the North Relay 2022–2026) K-17 runs the VANTA-3 airfield and the North Relay links at night. Hangar 2 is IRON VEIL: it opens at night with no flight plan; reporting it is right, closing it from the desk is an infraction and a call from Kade.
- From stage 1 a fifth link, **L-0**, appears on the relay: not in the link plan, carrying the archive time sync eleven minutes early. Cutting it brings op-47-8 ("The line was only a courtesy") and it is back 45 s later.

## Qualification (js/quals.js, js/data/quals.js)

- After each check ride the mentor (Kade for Air Watch and Outstations, Varga for Site Control) sends a review listing every call, right or wrong and why, and phones.
- Rank only allows a facility desk. Security (Quill) runs the duty read-in; the check ride is flown under Kade (Air Watch) or Varga (Site Control). Nothing done in the simulator or on the ride counts or costs: the mentor catches mistakes. A failed ride can be retried after ten minutes. Saves that held a desk before qualification existed keep it.

## Site Control, tier 2 (js/site.js, js/data/site.js)

- The plan shows staff walking their usual rooms (Voss, Petrov, Timea on the watchfloor; Orlov the archive; Quill security; Rusk, Ward, Fenn). A door you lock refuses their badge and they turn back. Sublevel 4 (stairwell, service corridor, room 4-11) appears on the plan once known, marked "Not on the current drawings".
- Opening the Hall C or watchfloor feeder is an infraction and a call from Varga.
- From stage 2, now and then someone with **no badge** walks Sublevel 4: stairwell, D-09, the service corridor, D-10, room 4-11 and back. Doors open for them with no swipe, locked or not. CAM-10 shows them eleven minutes ahead. Reporting it brings Quill (footprints going in, none coming out) and a message from op-47-8: "I was early."

- From case rank SENIOR ANALYST, once qualified on Air Watch, the workstation holds the K-17 site desk, issued by Varga. Alarms (held doors, tailgating, hot inlets, dead cameras, mains dips, scheduled fire-door tests) each have one right action; one left four minutes is missed, and a missed perimeter alarm is an infraction (Quill calls). Locking an escape route (D-01, D-02, D-06) is an infraction too.
- Once Sublevel 4 is known: "Room 4-11 opened by op-47-8" alarms (right answer: report). If you lock D-10, or cut Sublevel 4 airflow below 40%, op-47-8 undoes it 45 s later and calls: "The lock asks the clock whether it is time. The clock asks me."
- CAM-09 and CAM-10 run 660 s ahead, because they take their time from the archive clock. Resync holds for eleven seconds. Flagging the skew brings Rusk's call.
- The site meter reads 41 kW more than the listed feeders; from stage 2 the unlisted feeder below Hall C is shown. The daily generator test shows that load never drops (own supply); Varga calls it "archive cooling" and asks to be told first next time.
- The time service: site master SR-11 optical clock (strontium, EQ-402), archive clock +660 s (LC-11 from stage 1). Changing the archive clock's source is a tier 4 action: Site Command's clock cut.

## Progression and the dive desk

- Three ladders. **Case rank** (the investigation) is the main one. **Duty grade** counts the facility desks you are qualified on, in order: Observer, Watchstander (Air Watch), Watch Officer (Site Control), Senior Watch Officer (Outstations), Duty Commander (Site Command), Survey Controller (Survey Control). **Clearance**: TOP SECRET // SCI plus read-ins.
- **KESTREL** is a special read-in: an operational control compartment (command authority over the ship), not a secret programme. Officer Sato. Offered only to a Duty Commander read into NIGHTGLASS; access requests are always denied.
- **Survey Control** (tier 5). Contact 118 lies at 340 m on the deep shelf (EQ-302 lists the depth as classified; the dive desk shows it). Modules A–D, module C open with a light inside from stage 1 (op-47-8: "It has been on since 1991"). The buoy pings every 660 s; the 2014 splice runs the station's old data cable into it. The buoy and cable are the Review's decision, never the ship's.
- Dive rule: launch only if the forecast stays at sea state 3 or below for the whole three-hour dive. With the ROV down, recover before the ship repositions or the weather turns.

## Present your case (Evidence Board → Case)

Four questions put to H. Arendt (`boardCases` in js/data/extras.js): who op-47-8 is, why the clocks are 660 s apart, what Contact 118 is, and (from stage 2) why JANUS is always right. An answer is accepted only with at least two cited cards that support it. Three wrong answers to one question bring Arendt's "Stop guessing" message.
