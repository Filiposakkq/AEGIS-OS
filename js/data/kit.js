// Data for js/kit.js: the shredded 1991 page, the security container, the microfiche card and the STE key.

// ---------- Shred Bag 1991 ----------
// One page of Hale's exit interview, cut into vertical strips SHRED_W characters wide. Lines are padded to one width.
const SHRED_W = 5;
const shredPage = [
  'EXIT INTERVIEW / R. HALE / PAGE 3 OF 3',
  '',
  'Q. WHY LEAVE THE POWER CELL RUNNING?',
  'A. BECAUSE IT IS NOT FINISHED TALKING.',
  'Q. TALKING TO WHOM?',
  'A. TO WHOEVER LISTENS NEXT. ELEVEN',
  '   MINUTES BEFORE THEY DO ANYTHING.',
  'Q. YOU MEAN THE CARRIER ON CHANNEL 03.',
  'A. I MEAN WHAT KNEW WE WOULD LEAVE',
  '   BEFORE WE DID. DO NOT ERASE 03-112.'
].map(l => l.padEnd(40));

// ---------- Security container ----------
// Your GSA safe. The combination is on your clearance card (Security Office → Clearance).
// Dial it as on a real lock: turn one way to the first number, reverse to the second, reverse to the third, then Open.
const SAFE = { id: 'K17-GSA-0614', combo: [28, 41, 66], drillSecs: 60 };

// ---------- Microfiche AR-053 ----------
// The North Annex index card: 24 frames in accession order. Box 19's frame is out of sequence.
const ficheFrames = Array.from({ length: 24 }, (_, i) =>
  i === 18
    ? {
        n: 'NA-0411',
        odd: true,
        t: ['NORTH ANNEX · BOX 19', 'NOT MIGRATED · SEAL BROKEN', 'RE-FILED: ROOM 4-11', 'FILED 2031-01-28 +660 S']
      }
    : {
        n: 'NA-' + String(1001 + i),
        t: [
          `NORTH ANNEX · BOX ${i + 1}`,
          `${3 + ((i * 7) % 9)} REELS · CH 03`,
          `INDEX MIGRATED 2010-0${1 + (i % 9)}`,
          'CUSTODY L. ORLOV'
        ]
      }
);
const FICHE_FOCUS = 62; // where the reader's focus knob is sharp

// Messages for the finds (Secure Comms)
storyMessages.push(
  {
    id: 's-shreds',
    on: 'shreds',
    wait: 20,
    msg: [
      'ARCH',
      'You put it back together',
      'PR-121',
      'That is page three of the exit interview, the page nobody could find. Reel 03-112 is still in box 19. I have not erased it. I have not played it either. — L. Orlov'
    ]
  },
  {
    id: 's-fiche',
    on: 'fiche',
    wait: 20,
    msg: [
      'ARCH',
      'Box 19 on the fiche',
      'AR-053',
      'NA-0411 is not my handwriting and not my numbering. The fiche was made in 2021. That frame is dated today, eleven minutes from when you read it. — L. Orlov'
    ]
  }
);
