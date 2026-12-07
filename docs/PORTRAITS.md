# Staff portraits

The Personnel Directory shows each person's ID-badge photo. Without one the badge shows initials. To add photos:

1. Open **one** ChatGPT chat and paste the **style prompt** below first. Keep every portrait in that same chat so they share one look.
2. Then paste the prompts one at a time. If a picture drifts from the style, say "same style as the first one".
3. Save each picture as `img/people/<id>.jpg` (the id is in brackets after each name), 3:4 portrait, about 600×800.
4. Add the id to `portraits` in `js/data/people.js`. Only listed ids are shown, so a missing file never breaks the page. All 22 are in place now; to replace one, save over its file.

Or send the pictures in a Claude chat on this project with their names, and Claude saves them and updates the list.

## Style prompt (paste first)

> I am making ID-badge photos for the fictional staff of a cold, quiet government research site on a northern coastline. Make every portrait in this chat in the same style: a photoreal head-and-shoulders security badge photo, 3:4 portrait, the subject facing the camera with a neutral expression, flat even office light, a plain light-grey backdrop, muted cold colour, a slight film-grain and a little softness as from an older badge camera. Plain civilian work clothes in greys, navy and dark green, no logos, no insignia, no text, no jewellery that stands out. These are invented people, not anyone real. Wait for my first description.

## People

- **Dana Quill** (`quill`), Special Security Officer: a woman in her early thirties, naturally beautiful rather than severe. Dark-brown hair in a loose low bun with a few strands falling free, soft features, full brows, a hint of a smile at one corner of the mouth, clear grey-green eyes, a black turtleneck under a dark blazer. Calm and confident, someone people trust and then regret it. Real skin texture, not airbrushed.
- **Mara Voss** (`voss`), Watchfloor Shift Lead: a woman around forty, dark hair tied back with a few loose strands, slightly uneven features, faint lines around the eyes, visible skin texture and small imperfections, tired after a night shift, a navy cardigan over a slightly creased collared shirt. Head very slightly tilted, ordinary flat office light, no retouching, no perfect symmetry.
- **Anja Petrov** (`petrov`), Night Watch Supervisor: a woman in her fifties, short ash-blonde hair, a heavy knit cardigan, pale from night shifts, patient and a little sad.
- **Lena Orlov** (`orlov`), Archive Custodian: a woman in her sixties, silver hair in a low bun, round glasses, a dark-green cardigan, a blue pencil tucked behind one ear, kind but guarded.
- **Mira Solenne** (`solenne`), Acoustic Analyst: a woman in her early thirties, curly dark hair, headphones resting around her neck, a grey hoodie under a work jacket, thoughtful.
- **Amara Dey** (`dey`), Satellite Tasking Officer: a woman in her mid-thirties, South Asian, black hair in a neat braid, a navy blouse, alert and precise.
- **Selene Ward** (`ward`), Logistics Controller: a woman in her early thirties, auburn hair in a practical ponytail, freckles, a dark fleece vest over a work shirt, friendly and no-nonsense.
- **Nadiya Kess** (`kess`), Field Medical Officer: a woman in her forties, Eastern European, dark hair to the shoulders, a white medical coat over a grey top, an attentive, clinical gaze.
- **H. Arendt** (`arendt`), Independent Review Officer: a woman in her mid-forties, platinum-blonde hair in a precise chin-length bob, black-rimmed rectangular glasses, a charcoal turtleneck, elegant and unreadable, very still.
- **E. Sato** (`sato`), Deep Ocean Operations Lead: a Japanese woman in her forties, short black hair, a dark ship's fleece, weathered skin from time at sea, steady.
- **Timea Horváth** (`timea`), Watchfloor Analyst: a woman in her mid-twenties, Central European, long dark-brown hair, a warm half-smile, a soft dark-green sweater, friendly and quick. *(To make it look like someone real, attach their photo with this prompt, with their permission.)*
- **Dr. Elian Varga** (`varga`), K-17 Systems Director: a man around sixty, Hungarian, grey beard neatly trimmed, a dark suit without a tie, composed and slightly weary.
- **Pavel Rusk** (`rusk`), Network Security Engineer: a man in his late twenties, short dark hair, light stubble, a black hoodie under a zip-up jacket, restless eyes, slightly too intense.
- **Ilya Serrin** (`serrin`), Signals Linguist: a man in his forties, thin, receding dark hair, wire glasses, a grey cardigan, dry humour in the eyes.
- **Tomas Rhee** (`rhee`), Imagery Exploitation Officer: a Korean man in his early thirties, neat black hair, a light-blue oxford shirt, meticulous and slightly anxious.
- **Niko Fenn** (`fenn`), Incident Review Officer: a man in his early thirties, Finnish, sandy-blond hair neatly cut, clean-shaven, a navy V-neck over a white collar, handsome in a quiet, serious way.
- **Jonas Vale** (`vale`), Procurement Liaison: a man around fifty, balding, round face, a grey suit jacket and loosened tie, friendly but careful.
- **Owen Kade** (`kade`), VANTA-3 Site Chief: a man in his fifties, sunburnt, short grey hair, a sand-coloured field shirt, desert squint, blunt.
- **D. Ilyan** (`ilyan`), Materials Science Lead: a man in his forties, dark curly hair going grey, safety glasses on a cord around his neck, a lab coat, curious.
- **Filip Dvořák** (`filip`), Document Control Clerk: a man in his mid-twenties, Czech, short brown hair, a plain grey work shirt with a lanyard, earnest and careful. *(Same as above: attach a photo if you want it to look like someone real.)*
- **Cmdr. R. Hale** (`hale`), Station LANTERN chief, 1984–1991: an old badge photo from 1984, a man in his forties with a moustache and side-parted hair, a navy turtleneck, faded colour film with a slight yellow cast.
- **op-47-8** (`op478`): *optional.* An empty badge photo: the plain grey backdrop with a faint, blurred shape of a head and shoulders, as if the subject moved during the exposure, no face visible.
