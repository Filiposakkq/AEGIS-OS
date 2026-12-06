# Image slots

Every picture in AEGIS OS is a plain file in `img/`. To replace one, generate a new image (ChatGPT, or any image tool), save it **under the same file name** and refresh the page. No code changes are needed.

## Ground rules for every prompt

- **Style:** photoreal, muted and cold (dark blues, greys, sodium-orange lights), like a real surveillance or archive still. No fantasy glow and no sci-fi UI chrome.
- **Grounded:** nothing should look obviously alien or supernatural. The lore says every image has an ordinary explanation (see `docs/LORE.md`).
- **No real places, logos, flags or faces you could recognise.**
- **Text:** image tools often garble lettering, so ask for little or no text. Where an overlay is wanted, keep it to a few short readouts.
- **Format:** evidence photos are **16:9**. Generate at 1280×720 or larger and save as `.jpg` (quality 80 is plenty). Icons and the logo are **square PNGs with transparent backgrounds**.
- Each "‑2" slot is a **second frame of the same scene** a moment later or from a slightly different angle. Generate it in the same chat right after the first, saying "same scene, second frame, slightly different angle", so the two match.

You can paste each prompt as it is.

---

## Desktop

### `img/wallpaper.jpg`
- **Current size:** 1024×576. **Make it:** 1920×1080 JPG.
- **Where:** the desktop background, darkened and slightly desaturated by CSS. The left side sits behind the icon grid; on phones it is cropped to the middle.
- **Lore:** Site K-17, the Directorate archive node on a northern coastline.
- **Prompt:**
  > Photoreal wide shot at blue hour of a low, modern concrete research facility on a rocky northern coastline, a few warm lit windows, two small satellite dishes and a thin radio mast with a red light, low cloud over dark sea and cliffs, cold blue-grey palette, quiet and isolated, cinematic but understated, no people, no text, 16:9.

### `img/aegis-logo.png`
- **Current size:** 27×26. **Make it:** 256×256 PNG, transparent.
- **Where:** top-left brand mark, the Start button and the lock screen (shown 24–66 px).
- **Prompt:**
  > Minimal flat emblem for a fictional intelligence agency called AEGIS: a pale steel-blue upward triangle with a smaller dark inner triangle and a short gold vertical bar in the centre, clean vector style, no text, transparent background, square.

### Taskbar icons: `img/icon-explorer.png`, `icon-terminal.png`, `icon-vault.png`, `icon-satellite.png`, `icon-hardware.png`
- **Current size:** about 44×40. **Make them:** 128×128 PNG, transparent. They are shown at 24 px.
- **Where:** pinned taskbar buttons (File Explorer, Secure Terminal, Data Vault, Surveillance Monitor, System Information).
- **Prompt (generate all five together so they match):**
  > A set of five matching flat desktop icons in a muted steel-blue and pale-gold palette, simple shapes readable at 24 px, soft drop shadow, transparent background, square, no text: 1) a manila file folder, 2) a terminal window with a green prompt chevron, 3) a heavy vault door with a round dial, 4) a small satellite with solar panels, 5) a computer monitor showing a chip.

---

## Evidence photos (16:9, used in records, feeds, gallery and viewer)

These appear in document galleries (about 170 px tall), in the Surveillance Monitor (large), as Reconnaissance Imagery cards, and full-size in the photo viewer (up to about 790 px wide). Current files are all **400×225**; make them **1280×720**.

### `img/vanta3-orbital.jpg`  (key `site`)
- **Where:** VANTA-3 records, the desktop "Live feed" widget, Surveillance Monitor, Mission Control map and Satellite Tasking. It is the most-used image.
- **Lore:** Outpost VANTA-3, a remote desert airfield outpost. Hangar 2 (IRON VEIL) sits at the south end.
- **Prompt:**
  > Photoreal high-altitude oblique satellite-style photo at dusk of a remote desert military airfield compound: one runway, aprons, a few large arched hangars, small buildings, perimeter roads and a fence line, scattered sodium lights, mountains on the horizon with a thin red sunset line, muted desaturated colours, slight haze, no text, 16:9.

### `img/vanta3-apron.jpg`  (key `site2`)
- **Lore:** the same outpost on a later pass, with vehicle tracks converging near the western hangar.
- **Prompt:**
  > Same desert airfield compound as the previous image, second orbital pass a little later and from a slightly different angle, a few more lights on, faint vehicle tracks on the western service road leading toward a hangar, no text, 16:9.

### `img/ironveil-thermal.jpg`  (key `thermal`)
- **Lore:** IRON VEIL, Hangar 2 at VANTA-3, seen in thermal infrared. A warm region along the western wall.
- **Prompt:**
  > Photoreal black-and-white thermal infrared surveillance still at night of two large arched aircraft hangars and a control tower at a desert airfield, one hangar door half open with a warm white glow inside, a parked vehicle and two small warm human figures on the apron, a faint warm patch along the left (western) hangar wall, white-hot palette, slight sensor noise, no text, 16:9.

### `img/ironveil-thermal-2.jpg`  (key `thermal2`)
- **Prompt:**
  > Same thermal infrared scene as the previous image, second frame a few seconds later, figures slightly moved, same white-hot palette and framing shifted a little to the right, no text, 16:9.

### `img/nightglass-rov.jpg`  (key `ocean`)
- **Lore:** Contact 118, the flooded wreck of the 1984 NIGHTGLASS seabed listening station, filmed by an ROV in the North Atlantic. It should read as **old human-made wreckage**: angular hull plates, an open hatch, and maybe a round porthole that could catch the lamp.
- **Prompt:**
  > Photoreal deep-sea ROV camera still: the angular, stepped steel hull of an old sunken research station on a dark seabed, covered in silt and pale growth, an open dark hatch, one small round porthole, harsh white ROV lamps from the top corners lighting particles in the water, the edge of the ROV's manipulator arm visible in the lower corner, teal-black palette, no text, 16:9.

### `img/nightglass-rov-2.jpg`  (key `ocean2`)
- **Prompt:**
  > Same sunken station as the previous image, second ROV frame from a slightly lower angle closer to the hatch, the lamp catching a brief reflection on the round porthole glass, same teal-black palette, no text, 16:9.

### `img/k17-compute-hall.jpg`  (key `server`)
- **Lore:** Hall C at Site K-17: liquid-cooled racks. Used by many infrastructure, audit and procurement records.
- **Prompt:**
  > Photoreal long corridor in a secure data centre: rows of tall black server racks with cool blue status lights on both sides, overhead liquid-cooling pipes, polished floor reflecting the lights, a closed steel door at the far end, clean and cold, no people, no text, 16:9.

### `img/k17-compute-hall-2.jpg`  (key `server2`)
- **Prompt:**
  > Same data-centre corridor as the previous image, a little closer to the far steel door, which has a small plain grey panel and no number, same lighting, no text, 16:9.

### `img/track07-ir.jpg`  (key `uap`)
- **Lore:** UAPTF Track 07, a long-range infrared contact. **No range solution**, so the overlay must not show a confident altitude or speed (the current image wrongly shows "ALT 28,400 ft / SPD 412 kt").
- **Prompt:**
  > Photoreal grey long-range infrared targeting-camera still: a small bright blurred point of light in the centre of a square tracking reticle, low cloud tops at the bottom, a minimal monochrome overlay with only these readouts: top left "TRK IR WHT", top right "RNG ---", bottom left "UAPTF-07", bottom right "2031-01-28 14:26Z", grainy sensor noise, 16:9.

### `img/track07-ir-2.jpg`  (key `uap2`)
- **Prompt:**
  > Same infrared targeting still as the previous image, next frame: the bright point slightly off-centre with a little more bloom, the same overlay text, 16:9.

### `img/gateway-optical.jpg`  (key `gateway`)
- **Lore:** GATEWAY / Track 13 over Test Sector 09. It is really IRON VEIL's test aircraft seen edge-on from far away, so keep it ambiguous: a dark flattened shape, not a flying saucer.
- **Prompt:**
  > Photoreal low-resolution grainy black-and-white long-lens photo at dusk of a distant dark flattened shape low above a flat desert horizon, edges blurred by heat haze, ambiguous enough to be an aircraft seen edge-on, faint light below it, heavy grain and slight motion blur, no text, 16:9.

### `img/gateway-optical-2.jpg`  (key `gateway2`)
- **Prompt:**
  > Same grainy long-lens scene as the previous image, next frame: the dark shape a little further right and slightly tilted, same haze and grain, no text, 16:9.

### `img/north-relay.jpg`  (key `polar`)
- **Lore:** the North Relay polar station: dishes, a mast, and a small separate equipment shed (which still houses the old LC-11 controller).
- **Prompt:**
  > Photoreal polar communications station at blue hour in deep snow: two large satellite dishes, a tall lattice radio mast with a red light, a few low lit buildings, and a small separate equipment shed off to one side with its roof clear of snow, snowy mountains behind, cold blue palette, no people, no text, 16:9.

### `img/signal-spectrum.jpg`  (key `signal`)
- **Where:** Signal Intercept app header and many SG- records.
- **Prompt:**
  > Clean dark-navy signal analysis display: three smooth cyan sine-like waveforms stacked over a faint square grid, one thin flat horizontal line crossing the middle, subtle glow, like an oscilloscope or spectrum screenshot, no text, no numbers, 16:9.

---

## Adding a new evidence image (optional)

1. Save it as `img/your-name.jpg` (16:9).
2. In `js/app.js`, add a line to the `A` table at the top, for example `bunker:"img/your-name.jpg",`.
3. To show it in a record, add `"photos":["bunker"]` to that record in `js/data/archive.js`.
4. To give it a caption in the photo viewer, add it to the `meta` list inside `openPhoto` in `js/app.js`.
