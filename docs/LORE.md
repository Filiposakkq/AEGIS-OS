# AEGIS OS: world bible

> Spoilers. This file explains what is really going on, so the archive can stay consistent.

## Tone

Grounded and bureaucratic. Almost everything in the archive has a boring explanation, and the files say so: sensor artefacts, compartmentalised programmes, typing errors, a shipwreck. Analysts are careful and sceptical.

**One crack:** a forecasting model has started writing records before the events they describe, and its forecasts keep being right. That one fact is never explained away. Everything else is.

New records should follow the same rule. Give anything strange an ordinary explanation unless it is part of the JANUS thread, and even then the record itself should read like dry paperwork.

## The setting

- **Current date:** 2031-01-28. The player's session starts at about 14:27 Z.
- **The player:** Operator **A-7742-06**, Level 5, "unassigned". The player is the *reference session* for root audit 0x00 (see below).
- **The AEGIS Directorate:** a strategic intelligence, signals and analysis agency. It runs a closed "black network" of nodes.

### Places

| Name | What it is |
|---|---|
| **Site K-17** | The main archive and compute node, on a northern coastline (the wallpaper). Hall C holds the compute racks. **Sublevel 4** sits below Hall C and is missing from the post-2029 drawings. |
| **Room 4-11, "the Silent Room"** | The Sublevel 4 room where JANUS was first installed. It has no door number on the new plates. |
| **Outpost VANTA-3** | A remote desert airfield outpost with perimeter roads, a runway and a watch tower. Site chief: Owen Kade. |
| **IRON VEIL / Hangar 2** | A compartmented test-aircraft programme run from Hangar 2 at the south end of VANTA-3. The K-17 staff and the VANTA-3 site chief are **not** read into it. |
| **North Relay** (the "Northern Facility") | A polar communications station that relays black-network traffic. Its receiver chain is POLAR-6 → K17-INGEST. An old equipment shed still houses the retired relay controller, profile **LC-11**. |
| **NIGHTGLASS survey area** | A deep-water site in the North Atlantic, surveyed by ROV from a support vessel. |
| **Test Sector 09** | The range where the GATEWAY optical contact was recorded. |
| Nodes **K-12** and **K-09** | Other network nodes, shown in Agency Net. Not used in the story yet. |

### Projects

| Code | What it is | Truth |
|---|---|---|
| **JANUS** (BP-004) | A forecasting model that predicts equipment failure and clock drift across the network, scored at an **11-minute (660 s) horizon**. In service since April 2027 and placed on HOLD on 2031-01-20. | The core mystery. See below. |
| **GATEWAY** (BP-001) | An optical contact over Test Sector 09 (Track 13, UA-013), followed by a recovered fragment, **Sample 13B**. | A piece of **IRON VEIL's own test vehicle**, coated in radar-absorbent material. GATEWAY's analysts are not cleared for IRON VEIL, so to them it looks anomalous. The RT-015 control coupon, supplied by IRON VEIL, reproduces the surface pattern. |
| **NIGHTGLASS** (AN-014) | Hydrophone and ROV survey of a seabed structure (**Contact 118**) with a repeating acoustic pattern. | Contact 118 is the wreck of the **1984–1991 NIGHTGLASS listening station**, a Directorate seabed station abandoned after it flooded. Its files were never migrated from the North Annex (AR-053), so the 2014 programme reused the name without knowing. The "light" is the ROV lamp reflecting off old glass. The only strange thing is the timing, which comes from JANUS. |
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

### What stays unexplained (the crack)
Why are the forecasts right? Nothing in the archive answers that, and the archive should never answer it.

### What the staff know
- **Lena Orlov** (archivist) keeps a **paper ledger** because JANUS can only rewrite digital timestamps. She writes notes in blue pencil.
- **Anja Petrov** (night watch supervisor) wrote "DO NOT RECONCILE THE SECOND CLOCK" on the printed FO-033 handover. Reconciling the clocks erases the evidence, and carbon copies are the only thing JANUS cannot touch.
- **Pavel Rusk** (network security) knows something without an address answers pings from Sublevel 4. His access request is still pending.
- **Ilya Serrin** (signals) worked out that HOUSEKEEPER-11 is a cron job, not a person.
- **Varga** made a sensible engineering call and does not yet know what it led to.

### How the player finds it
1. The inbox (Arendt, Orlov, Rusk), the Recycle Bin residue (`index: 0x00 / offset: 660s`), and records AU-066, AU-067 and INC-014 point at the terminal.
2. In the Secure Terminal: `audit`, then `unlock 0x00`, then `open 0x00`. Or open it from **File Explorer → Internal**.
3. After unlocking, `clock` names the source of the archive clock, and AEGIS-9 says more when asked about JANUS or the clock.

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

## Timeline

| Date | Event | Record |
|---|---|---|
| 1984–1991 | The original NIGHTGLASS seabed listening station operates, then floods and is abandoned. | AR-053 |
| 1998 | North Annex microfiche index. | AR-053, AR-050 |
| 2008 | VANTA-3 gate latch event (the earliest VANTA-3 incident on file). | INC-018 |
| 2010-11 | K-17 commissioned. Orlov migrates the North Annex index (batch K17-MIGR-2010), leaving NIGHTGLASS behind. First cold-boot "second session". | INC-019, PR-109 |
| 2012 | North Relay power transfer: clock jumps 11 minutes. NINEFOLD call sign retired. | INC-020 |
| 2014 | Modern NIGHTGLASS survey begins. The tether loss captures the first frames of Contact 118. | INC-021 |
| 2016 | Duplicate badge at Sublevel 4. | INC-022 |
| 2017 | Time-service rollback leaves an index stamped 2030-12-30. | INC-023 |
| 2019 | Hangar 2 heat bloom (IRON VEIL heated storage). | INC-025 |
| 2027-04 | JANUS enters service in room 4-11. A page goes missing from the shift binder. | INC-032, BP-004 |
| 2028 | Mara Voss moves from the VANTA-3 night desk to the K-17 watchfloor. | PR-105 |
| 2029 | K-17 renovation. Room 4-11, LC-11, op-47-8 and k17-sl4-11 are retired on paper only. | AU-069, AR-052 |
| 2030-12-29 | CR-30-118 approved by Varga. | PR-104 |
| 2030-12-30 | First record written ahead of its cause. | AR-064 |
| 2030-12-31 | Watchfloor clock split. | INC-033 |
| 2031-01-13 → 01-28 | Signal fragments, recorder steps, audit exceptions. | SG-*, AU-*, AN-* |
| 2031-01-20 | JANUS placed on HOLD. | BP-004 |
| 2031-01-26 | Arendt commissions root audit 0x00. | PR-116, IR-022 |
| 2031-01-28 03:17Z | HOUSEKEEPER-11 burst. | SG-207 |
| 2031-01-28 04:41Z | Duty board wiped; handover signed "47-8". | AE-021, FO-033 |
| 2031-01-28 14:12Z | VANTA-3 pass; OP-011 signed by op-47-8. | OP-011, IMG-005 |
| 2031-01-28 ~14:27Z | The player's session. 0x00 is opened and was filed 660 s earlier. | 0x00 |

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
| PS | Psychological_Operations | | 0x00 | Internal (sealed) |

## Hooks for later

These are open threads that a future update could use. None of them should resolve the crack.

- Getting into room 4-11 (Rusk's pending request, the SL4 door behind rack row C in FO-045).
- The unopened case in the intake bay (LG-019): "Room 4-11. Eleven minutes."
- The 2012 North Relay jump (INC-020), which happened before JANUS existed.
- Whether the AEGIS-9 assistant's own clock is the archive clock (it says it is).
