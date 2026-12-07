# Image slots

Every picture in AEGIS OS is a plain file in `img/`. To replace one, generate a new image (ChatGPT, or any image tool), save it **under the same file name** and refresh the page. No code changes are needed.

## Ground rules for every prompt

- **Style:** photoreal, muted and cold (dark blues, greys, sodium-orange lights), like a real surveillance or archive still. No fantasy glow and no sci-fi UI chrome.
- **Grounded:** nothing should look obviously alien or supernatural. The lore says every image has an ordinary explanation (see `docs/LORE.md`).
- **No real places, logos, flags or faces you could recognise.**
- **Text:** image tools often garble lettering, so ask for little or no text. Where an overlay is wanted, keep it to a few short readouts.
- **Format:** evidence photos are **16:9**. Generate at 1280×720 or larger and save as `.jpg` (quality 80 is plenty). Icons and the logo are **square PNGs with transparent backgrounds**.
- Each "‑2" slot is a **second frame of the same scene** a moment later or from a slightly different angle. Use the first image as the visual reference for the second. Keep the same buildings, equipment and light.

You can paste each prompt as it is.

---

## Desktop

### `img/wallpaper.jpg`
- **Size:** 1920×1080 JPG.
- **Where:** the desktop background, darkened and slightly desaturated by CSS. The left side sits behind the icon grid; on phones it is cropped to the middle.
- **Lore:** Site K-17, the Directorate archive node on a northern coastline.
- **Prompt:**
  > Photoreal wide shot at blue hour of a low, modern concrete research facility on a rocky northern coastline, a few warm lit windows, two small satellite dishes and a thin radio mast with a red light, low cloud over dark sea and cliffs, cold blue-grey palette, quiet and isolated, cinematic but understated, no people, no text, 16:9.

### `img/wallpaper-aegis.jpg` (retired; removed from the repo)
- **Size:** 2560×1440 JPG (16:9); the `-sm` copy (960×540) is the Settings thumbnail. Must still read when cropped to a tall phone screen (keep the emblem near the centre).
- **Where:** was the default wallpaper until the graphite theme. The graphite wallpapers below were made from it.
- **Was:** It replaced the photo choices (Settings now offers AEGIS or plain dark). Shown without CSS darkening on the desktop; the phone fades its lower half. `img/wallpaper.jpg` stays: records use it as the K-17 photo.
- **Lore:** the AEGIS Directorate's own system wallpaper, as a government IT department would ship it.
- **Prompt:**
  > A dark, minimal official system wallpaper for a fictional intelligence agency called the AEGIS Directorate. Near-black blue-grey background (#070d12 to #0f1c24) with a very subtle topographic contour pattern of a northern coastline and faint latitude and longitude grid lines. In the centre, a large, flat, low-contrast emblem: a stylised triangular "A" made of two angled strokes over a thin circular ring, like a shield seen edge-on, in muted steel blue (#84c7d4 at about 25% opacity), with a fine inner ring of tiny tick marks like a compass bezel. Below the emblem, small, widely spaced, crisp capital letters: "AEGIS DIRECTORATE", and under that, smaller: "ADVANCED EARLY-WARNING & GLOBAL INTELLIGENCE SERVICE". A faint radar sweep arc and a few tiny dots in the lower right quarter. Matte, flat vector look, no glow, no lens flare, no 3D bevel, no people, no flags, no real agency seals. Leave the left third and the right quarter calm and empty, because desktop icons and widgets sit there.
- **If the lettering comes out garbled:** ask for the same image *without any text*; the OS can add the name itself.

### `img/aegis-logo.png`
- **Size:** 256×256 PNG, transparent.
- **Where:** top-left brand mark, the Start button and the lock screen (shown 24–66 px).
- **Prompt:**
  > Make a steel-blue and white letter A from a sharp chevron. Cut a deep notch through its lower edge and keep the centre open. It should read at taskbar size. Use a transparent square background and leave out any bar, dot or warning-sign border.

### Taskbar icons: `img/icon-explorer.png`, `icon-terminal.png`, `icon-vault.png`, `icon-satellite.png`, `icon-hardware.png`
- **Size:** 128×128 PNG, transparent. They are shown at 24 px.
- **Where:** pinned taskbar buttons (File Explorer, Secure Terminal, Data Vault, Surveillance Monitor, System Information).
- **Prompt (generate all five together so they match):**
  > A set of five matching flat desktop icons in a muted steel-blue and pale-gold palette, simple shapes readable at 24 px, soft drop shadow, transparent background, square, no text: 1) a manila file folder, 2) a terminal window with a green prompt chevron, 3) a heavy vault door with a round dial, 4) a small satellite with solar panels, 5) a computer monitor showing a chip.

---

## Evidence photos (16:9, used in records, feeds, gallery and viewer)

These appear in document galleries (about 170 px tall), in the Surveillance Monitor (large), as Reconnaissance Imagery cards, and full-size in the photo viewer (up to about 790 px wide). Save each still at **1280×720**.

### `img/vanta3-orbital.jpg`  (key `site`)
- **Where:** the optical mast feed and VANTA-3 ground records. The mast looks north from the south end of the airfield.
- **Lore:** Outpost VANTA-3, a remote desert airfield outpost. Hangar 2 (IRON VEIL) sits at the south end.
- **Prompt:**
  > Look north from the optical mast at dusk. The runway runs north–south on the east side, with its striped threshold at the south end. Two arched hangars stand one behind the other on the west side. Their doors face east towards the runway. The control tower stands just north of them on the west edge. The gate road leads south. Keep the low mountains and a faint pink glow at the far left (west) edge of the horizon. The sky ahead is cool grey.

### `img/vanta3-apron.jpg`  (key `site2`)
- **Lore:** the same outpost from the same optical mast a little later, with vehicle tracks converging near the western hangar.
- **Prompt:**
  > Use the first optical mast photograph as a reference. Keep the dusk glow at the far left and the sky ahead grey. Shift the framing slightly as a few apron lights come on. Show faint tyre tracks on the west service road towards the western hangar.

### `img/vanta3-sat.jpg`
- **Where:** VANTA-3 orbital surveys and Satellite Tasking.
- **Prompt:**
  > Look straight down at the same desert airfield shown in the optical mast photograph. Show one runway, two arched hangars, the tower and the west service road. The ground fills the frame. Use a grainy, low-light dusk exposure.

### `img/vanta3-sat-2.jpg`
- **Where:** Repeat VANTA-3 passes and change detection.
- **Prompt:**
  > Use the first pass as a reference. Photograph the same airfield on a later pass, looking 10 to 15 degrees away from straight down. Show a little of the hangar walls and a change in the dusk light. Keep the runway, hangars and roads in place. Keep the same muted brown desert soil. A pair of tyre tracks follows the west service road and bends towards the western hangar.

### `img/vanta3-sat-night.jpg`
- **Where:** SAT-025, Night Lighting Pass.
- **Prompt:**
  > Use vanta3-sat.jpg as the reference. Keep the same north-up view, framing and airfield layout. Take the exposure at night with only a few runway edge lights on. One lone lamp lights the taxiway beside Hangar 2, the southern hangar. Leave the rest of the site dark enough for the lights to stand out.

### `img/north-relay-sat.jpg`
- **Where:** North Relay winter satellite passes.
- **Prompt:**
  > Look straight down on the station in January. The low polar sun gives the snow a dim blue cast. The mast, both dishes, the low buildings and the separate shed each cast a long shadow in the same direction. Show one ploughed service road.

### `img/nightglass-surface.jpg`
- **Where:** NIGHTGLASS satellite mosaics.
- **Prompt:**
  > Look straight down on the grey North Atlantic. Show the small survey ship from above, its wake, a tiny yellow buoy and faint seams between survey strips. The water hides the seabed.

### `img/sample-13b.jpg`
- **Where:** Sample 13B materials and custody records.
- **Prompt:**
  > Take a close-up on a plain lab bench. Light a thin, dark, palm-sized curved composite fragment from one side so a faint reflective grid shows on its surface. Put a small paper tag beside it marked only “13B”.

### `img/ironveil-thermal.jpg`  (key `thermal`)
- **Lore:** IRON VEIL, Hangar 2 at VANTA-3, seen in thermal infrared. A warm region along the western wall.
- **Prompt:**
  > Record the two arched hangars and tower at night with a white-hot thermal camera looking west. The control tower rises behind and slightly to the right of the right-hand hangar. People, the vehicle engine, a generator and a patch on the western wall stand out against cool buildings. The sky is uniformly dark grey. Show heat only. Leave out lamp glare, lit interiors and surface markings.

### `img/ironveil-thermal-2.jpg`  (key `thermal2`)
- **Prompt:**
  > Use the first thermal frame as the reference. A few seconds later the figures have moved slightly. Keep the tower behind the right edge of the right-hand hangar. Match the first frame’s buildings, vehicle, generator, warm patch and thermal exposure.

### `img/nightglass-rov.jpg`  (key `ocean`)
- **Lore:** Contact 118, the flooded wreck of the 1984 NIGHTGLASS seabed listening station, filmed by an ROV in the North Atlantic. It should read as **old human-made wreckage**: angular hull plates, an open hatch, and maybe a round porthole that could catch the lamp.
- **Prompt:**
  > Photoreal deep-sea ROV camera still: the angular, stepped steel hull of an old sunken research station on a dark seabed, covered in silt and pale growth, an open dark hatch, one small round porthole, harsh white ROV lamps from the top corners lighting particles in the water, the edge of the ROV's manipulator arm visible in the lower corner, teal-black palette, no text, 16:9.

### `img/nightglass-rov-2.jpg`  (key `ocean2`)
- **Prompt:**
  > Same sunken station as the previous image, second ROV frame from a slightly lower angle closer to the hatch, the lamp catching a brief reflection on the round porthole glass, same teal-black palette, 16:9. On one corroded hull plate, faded stencilled letters "NGS LANTERN", half-covered in silt but readable.
- **Puzzle:** this frame is the clue for sealed record 0x01. Keep “NGS LANTERN” legible on the hull. The **Enhance** button in the viewer also reveals the name.

### `img/k17-compute-hall.jpg`  (key `server`)
- **Lore:** Hall C at Site K-17: liquid-cooled racks. Used by many infrastructure, audit and procurement records.
- **Prompt:**
  > Photoreal long corridor in a secure data centre: rows of tall black server racks with cool blue status lights on both sides, overhead liquid-cooling pipes, polished floor reflecting the lights, a closed steel door at the far end, clean and cold, no people, no text, 16:9.

### `img/k17-compute-hall-2.jpg`  (key `server2`)
- **Prompt:**
  > Move a little closer to the end of rack row C in the first corridor photograph. Match the racks, pipes and lighting. Keep the same closed steel door on the end wall. Beside it, show a low grey service panel, slightly ajar, with a small stencil that reads “SL4”.

### `img/track07-ir.jpg`  (key `uap`)
- **Lore:** UAPTF Track 07, a long-range infrared contact. The sensor has no range solution. Keep “RNG ---” in both frames.
- **Prompt:**
  > Photoreal grey long-range infrared targeting-camera still: a small bright blurred point of light in the centre of a square tracking reticle, low cloud tops at the bottom, a minimal monochrome overlay with only these readouts: top left "TRK IR WHT", top right "RNG ---", bottom left "UAPTF-07", bottom right "2031-01-16 14:26Z", grainy sensor noise, 16:9.

### `img/track07-ir-2.jpg`  (key `uap2`)
- **Prompt:**
  > Same infrared targeting still as the previous image, next frame: the bright point slightly off-centre with a little more bloom, the same overlay text including “2031-01-16 14:26Z” at bottom right, 16:9.

### `img/gateway-optical.jpg`  (key `gateway`)
- **Lore:** GATEWAY / Track 13 over Test Sector 09. It is really IRON VEIL's test aircraft seen edge-on from far away, so keep it ambiguous: a dark flattened shape, not a flying saucer.
- **Prompt:**
  > Photograph the dusk desert horizon through a grainy monochrome long lens. Show the distant NIGHTJAR edge-on as a dark, flattened shape about 6% of the frame width, large enough to see in a small thumbnail. Heat haze blurs its outline and hides the wings and tail. A faint light sits just below it.

### `img/gateway-optical-2.jpg`  (key `gateway2`)
- **Prompt:**
  > Use the first GATEWAY frame as the reference. Move the blurred shape slightly to the right and tilt it a little. Keep its apparent size and contrast so it stays visible in the thumbnail. Match the horizon, haze, grain and faint light beneath it.

### `img/north-relay.jpg`  (key `polar`)
- **Lore:** the North Relay polar station: dishes, a mast, and a small separate equipment shed (which still houses the old LC-11 controller).
- **Prompt:**
  > Photoreal polar communications station at blue hour in deep snow: two large satellite dishes, a tall lattice radio mast with a red light, a few low lit buildings, and a small separate equipment shed off to one side with its roof clear of snow, snowy mountains behind, cold blue palette, no people, no text, 16:9.

### `img/signal-spectrum.jpg`  (key `signal`)
- **Where:** Signal Intercept app header and many SG- records.
- **Prompt:**
  > Capture a spectral waterfall. Frequency runs left to right and time runs down the image. Against dark-blue noise, show one thin vertical carrier line with short brighter bursts at regular intervals. Leave out numbers and labels.


## Technical Programs (equipment spec sheets, 16:9)

Use a dark “IMAGE WITHHELD // NOT DECLASSIFIED” card for a missing image. When the photograph is ready, replace the card under the same filename. Style: near-future but **realistic**, like a defence-industry press photo or a leaked test photo. No sci-fi glow, no fantasy weapons.

### `img/eq-nightjar.jpg`  (EQ-101, NIGHTJAR Low-Observable Test Vehicle)
- **Prompt:**
  > Photoreal long-lens photo at dusk of a small tailless flying-wing test aircraft, matte dark grey, sharp angular edges, no markings, low over VANTA-3 looking north, with a faint pink dusk glow at the far left of the horizon and grey sky ahead, heat shimmer, slightly soft focus as if shot from far away, 16:9, no text.

### `img/eq-swiftline.jpg`  (EQ-102, SWIFTLINE Long-Endurance Recon Drone)
- **Prompt:**
  > Photoreal photo of a slender long-wing surveillance drone with a small sensor ball under the nose, parked on the VANTA-3 apron at dusk looking west, with the control tower behind and slightly to the right of the right-hand hangar, technicians in plain coveralls at a distance, muted colours, no logos, no text, 16:9.

### `img/eq-stratos.jpg`  (EQ-103, STRATOS High-Altitude Relay Balloon)
- **Prompt:**
  > Photoreal photo of a tall, narrow, partly filled high-altitude research balloon being launched from a snowy polar field at dawn, a small gas-filled cap above a long folded envelope and a small equipment gondola with antennas hanging below, long shadows, cold blue light, no text, 16:9.

### `img/eq-aegis-sat.jpg`  (EQ-201, AEGIS-SAT 03 Imaging Satellite)
- **Prompt:**
  > Photoreal photo of a compact imaging satellite in a clean room before launch, gold foil insulation, folded solar panels, a telescope aperture with a cover, engineers in white suits blurred in the background, no logos, no text, 16:9.

### `img/eq-longsight.jpg`  (EQ-202, LONGSIGHT Over-the-Horizon Radar)
- **Prompt:**
  > Photoreal photo of a long row of tall lattice radar antennas stretching across a snowy tundra under an overcast sky, a small equipment building at one end, bleak and cold, no text, 16:9.

### `img/eq-ch03-array.jpg`  (EQ-203, Channel 03 Deep Hydrophone)
- **Prompt:**
  > Photoreal archive photo, 1980s colour film look: a heavy cylindrical deep-sea hydrophone on a steel frame being lowered from a ship's deck crane, cables coiled, sailors in orange jackets, grey North Atlantic sea, no readable text, 16:9.

### `img/eq-gravimeter.jpg`  (EQ-204, DEEPWELL Cold-Atom Gravimeter)
- **Prompt:**
  > Photoreal photo of a portable quantum gravimeter on a tripod in an underground concrete tunnel: a metal vacuum cylinder with laser fibres and a rugged control case, work lights, clean and technical, no logos, no text, 16:9.

### `img/eq-skate4.jpg`  (EQ-301, SKATE-4 Deep Work-Class ROV)
- **Prompt:**
  > Photoreal photo of a large yellow-and-black work-class ROV hanging from an A-frame on the deck of a survey ship, manipulator arms folded, thrusters, lamps, wet steel deck, grey sea, no logos, no text, 16:9.

### `img/eq-ng-station.jpg`  (EQ-302, NIGHTGLASS Seabed Station (1984))
- **Prompt:**
  > Keep the 1980s quayside photograph of the steel habitat before deployment. Preserve the connected modules, portholes, workers and film grain. Leave the corner clear of any date stamp.

### `img/eq-bastion.jpg`  (EQ-303, BASTION Armoured Courier Vehicle)
- **Prompt:**
  > Photoreal photo of a boxy armoured courier truck with no markings parked inside a dim aircraft hangar, matte sand colour, small windows, sodium lights, no logos, no text, 16:9.

### `img/eq-kestrel.jpg`  (EQ-304, Survey Vessel KESTREL)
- **Prompt:**
  > Photograph the same survey ship on the grey North Atlantic. Show the yellow A-frame crane spanning the stern, as seen in the SKATE-4 deck photograph, and the yellow buoy on deck. Keep the ship name out of view.

### `img/eq-janus.jpg`  (EQ-401, JANUS Legacy Controller (k17-sl4-11))
- **Prompt:**
  > Photograph the two old server racks and small timing-controller box in the bare concrete room. Show a few green lights, dusty cables and an unnumbered steel door under ordinary fluorescent light.

### `img/eq-sr11-clock.jpg`  (EQ-402, SR-11 Optical Lattice Clock Module)
- **Prompt:**
  > Photoreal close-up of a rack-mounted laboratory atomic clock module: brushed metal case, small vacuum chamber with a faint violet laser glow through a viewport, fibre cables, technical and clean, no logos, no text, 16:9.

### `img/eq-aegis9.jpg`  (EQ-403, AEGIS-9 Analyst Core)
- **Prompt:**
  > Photoreal photo of a compact liquid-cooled AI compute unit in a secure server room, black chassis with blue status lights and coolant hoses, glass door, no logos, no text, 16:9.

### `img/eq-halberd.jpg`  (EQ-501, HALBERD Laser Point-Defence)
- **Prompt:**
  > Photoreal photo of a trailer-mounted laser defence turret at a desert airfield at dusk, a boxy beam director with a large round lens on a pan-tilt mount, generator and cables in the foreground. Look north with the runway on the right. On the left the arched hangars recede one behind the other, seen side-on with their doors facing right towards the runway. Put the pink dusk glow at the far left edge of the horizon, no visible beam, no logos, no text, 16:9.

### `img/eq-talus.jpg`  (EQ-502, TALUS Load-Carrying Exoskeleton)
- **Prompt:**
  > Photoreal photo of a soldier-technician in plain grey fatigues wearing a powered lower-body exoskeleton carrying heavy crates in a warehouse, carbon-fibre leg frames, small battery pack, no logos, face not visible, no text, 16:9.

### `img/eq-chameleon.jpg`  (EQ-503, CHAMELEON Adaptive Armour Panel)
- **Prompt:**
  > Photograph the curved armour panel on its test stand as half of it changes colour to match the sand backdrop. On the thermal camera screen beside it, show a dark, cool left half and a brighter, warmer right half. Keep the tile seams faint but visible. Leave out logos and text.

### `img/eq-siren.jpg`  (EQ-504, SIREN Acoustic Hailing Array)
- **Prompt:**
  > Photoreal photo of a large flat square long-range acoustic hailing device mounted on a perimeter tower at a desert outpost, keep the grey mast, cables and floodlights in the foreground. Look north along the runway on the right. On the left the two arched hangars recede one behind the other with their doors facing right towards the runway. Keep the dusk glow at the far left of the horizon, no logos, no text, 16:9.

## Global Ops Map

### `img/world-map.jpg`
- **Where:** background of the Global Ops Map app. The pins are placed by percentage in `js/data/places.js`, so the map can be any fictional geography; keep 16:9.
- **Prompt:**
  > Dark navy stylised world map for a secure operations screen: fictional continents as flat dark-teal shapes with thin glowing cyan coastlines, faint square grid, subtle latitude lines, lots of empty ocean, no country borders, no labels, no text, minimal and clean, 16:9, 1600×900.

---

## Adding a new evidence image (optional)

1. Save it as `img/your-name.jpg` (16:9).
2. To show it in a record, add `"photos":["your-name"]` to that record. Any name that matches a file `img/<name>.jpg` works; the short keys in the `A` table at the top of `js/app.js` (`ocean`, `site`…) are older aliases.
3. To give it a caption in the photo viewer, add it to `photoMeta` in `js/app.js` (keyed by file name).

## Graphite wallpapers
`img/wallpaper-graphite.jpg` (2560×1440) and `img/wallpaper-graphite-sm.jpg` (960×540, used on phones) are greyscale, warm-toned versions of `wallpaper-aegis.jpg`, made with Pillow (grayscale, contrast 1.12, colorize black #0a0909 → mid #625c56 → white #ece4da). Baking the tone in avoids a live CSS filter.
