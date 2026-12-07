// Data for js/paper.js: what the UV lamp shows under blacked-out lines, and printer tracking dots.

// The typewriter or printer pressed these lines into the paper under the three blackout bars.
// Under the UV lamp (record toolbar) the impression shows through. One line per bar.
const uvMarks = {
  'PR-121': [
    'call sign painted on the hull of module C',
    'N G S   L A N T E R N',
    'power cell left running at his request'
  ],
  'INC-034': [
    'crew statements withdrawn on the order of R. HALE',
    'all six say: CHANNEL 03 TOLD US',
    'breach heard 11 minutes before it happened'
  ],
  'AR-053': ['North Annex file group, box 19', 'reel labels all read 4.218 kHz', 'migration cancelled by op-47-8'],
  'AU-069': [
    'retired host k17-sl4-11 answers ping',
    'physical port: SUBLEVEL 4 / ROOM 4-11',
    'session token issued to op-47-8'
  ],
  '0x00': ['opened by reference session A-7742-06', 'stamped 660 s before it was opened', 'the audit has succeeded']
};

// Printer tracking dots, as colour laser printers really print them: a faint yellow grid on every page.
// Seven columns; each is a number, the sum of the dots in it (rows worth 64, 32, 16, 8, 4, 2, 1).
// Columns: minute, hour, day, month, year, serial, serial.
const printerSerials = { 'K17-PRN-02': [17, 2], ghost: [4, 11] };
const DOT_DATE = [28, 1, 31]; // 28 January 2031
