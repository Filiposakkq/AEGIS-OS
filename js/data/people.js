// Personnel directory (js/people.js). One entry per staff member.
// id, name, role, desk, site, clearance, reads (compartments), boss (id of who they report to),
// pr (personnel record), find (surname used to find them in records), note (directory remark, staff-facing).
// stage: hide until that many sealed records are restored.
const people=[
{id:'varga',name:'Dr. Elian Varga',role:'K-17 Systems Director',desk:'DIRECTOR',site:'K-17',clearance:'TS//SCI',reads:['SI','TK','NIGHTGLASS','GATEWAY','JANUS','BLUEBOOK'],boss:'',pr:'PR-104',find:'Varga',note:'Founding staff, 2010. Chairs the change board.'},
{id:'arendt',name:'H. Arendt',role:'Independent Review Officer',desk:'REVIEW',site:'K-17',clearance:'TS//SCI',reads:['SI','TK','NIGHTGLASS','GATEWAY','JANUS','BLUEBOOK'],boss:'',pr:'PR-116',find:'Arendt',note:'Reports outside the K-17 chain, to the Inspector General.'},
{id:'voss',name:'Mara Voss',role:'Watchfloor Shift Lead',desk:'WATCHFLOOR',site:'K-17',clearance:'TS//SCI',reads:['SI','TK','NIGHTGLASS'],boss:'varga',pr:'PR-105',find:'Voss',note:'Day shift. Signs the shift log.'},
{id:'petrov',name:'Anja Petrov',role:'Night Watch Supervisor',desk:'NIGHT WATCH',site:'K-17',clearance:'TS//SCI',reads:['SI','TK'],boss:'voss',pr:'PR-120',find:'Petrov',note:'Night shift. Keeps carbon copies.'},
{id:'orlov',name:'Lena Orlov',role:'Archive Custodian',desk:'ARCHIVE',site:'K-17',clearance:'TS//SCI',reads:['NIGHTGLASS','BLUEBOOK'],boss:'varga',pr:'PR-109',find:'Orlov',note:'Keeps the paper ledger. Writes in blue pencil.'},
{id:'rusk',name:'Pavel Rusk',role:'Network Security Engineer',desk:'NET',site:'K-17',clearance:'TS//SCI',reads:['SI'],boss:'varga',pr:'PR-113',find:'Rusk',note:'Has requested Sublevel 4 badge access four times.'},
{id:'serrin',name:'Ilya Serrin',role:'Signals Linguist',desk:'SIGINT',site:'K-17',clearance:'TS//SCI',reads:['SI','NIGHTGLASS'],boss:'varga',pr:'PR-106',find:'Serrin',note:'Language and call-sign review.'},
{id:'solenne',name:'Mira Solenne',role:'Acoustic Analyst',desk:'ACOUSTIC',site:'K-17',clearance:'TS//SCI',reads:['SI','NIGHTGLASS'],boss:'serrin',pr:'PR-114',find:'Solenne',note:'Hydrophone arrays and the NIGHTGLASS recorders.'},
{id:'rhee',name:'Tomas Rhee',role:'Imagery Exploitation Officer',desk:'IMINT',site:'K-17',clearance:'TS//SCI',reads:['TK','BLUEBOOK','GATEWAY'],boss:'varga',pr:'PR-108',find:'Rhee',note:'Keeps a list of image pairs indexed out of order.'},
{id:'dey',name:'Amara Dey',role:'Satellite Tasking Officer',desk:'ORBITAL',site:'K-17',clearance:'TS//SCI',reads:['TK'],boss:'rhee',pr:'PR-112',find:'Dey',note:'Runs the tasking queue.'},
{id:'sato',name:'E. Sato',role:'Deep Ocean Operations Lead',desk:'DEEP OCEAN',site:'KESTREL (at sea)',clearance:'TS//SCI',reads:['NIGHTGLASS'],boss:'varga',pr:'PR-111',find:'Sato',note:'Aboard KESTREL for the NIGHTGLASS dive season.'},
{id:'ilyan',name:'D. Ilyan',role:'Materials Science Lead',desk:'SCI',site:'K-17',clearance:'TS//SCI',reads:['GATEWAY'],boss:'varga',pr:'PR-118',find:'Ilyan',note:'Laboratory controls for recovered samples.'},
{id:'fenn',name:'Niko Fenn',role:'Incident Review Officer',desk:'INCIDENT',site:'K-17',clearance:'TS//SCI',reads:['SI','TK'],boss:'arendt',pr:'PR-119',find:'Fenn',note:'Lessons-learned reports.'},
{id:'quill',name:'Dana Quill',role:'Special Security Officer',desk:'SECURITY',site:'K-17',clearance:'TS//SCI',reads:['SI','TK','NIGHTGLASS','GATEWAY','JANUS','BLUEBOOK','CROWN'],boss:'varga',pr:'',find:'Quill',note:'Runs read-in briefings, access requests and security incidents for K-17.'},
{id:'vale',name:'Jonas Vale',role:'Procurement Liaison',desk:'PROCUREMENT',site:'K-17',clearance:'SECRET',reads:[],boss:'varga',pr:'PR-110',find:'Vale',note:'Technical assurance on purchases.'},
{id:'ward',name:'Selene Ward',role:'Logistics Controller',desk:'LOGISTICS',site:'K-17',clearance:'SECRET',reads:[],boss:'varga',pr:'PR-117',find:'Ward',note:'Manifests for remote sites.'},
{id:'kess',name:'Nadiya Kess',role:'Field Medical Officer',desk:'MEDICAL',site:'K-17',clearance:'SECRET',reads:[],boss:'varga',pr:'PR-107',find:'Kess',note:'Shift fatigue and occupational health.'},
{id:'kade',name:'Owen Kade',role:'VANTA-3 Site Chief',desk:'VANTA-3',site:'VANTA-3',clearance:'TS//SCI',reads:['TK'],boss:'varga',pr:'PR-115',find:'Kade',note:'Not read into IRON VEIL.'},
{id:'hale',name:'Cmdr. R. Hale',role:'NIGHTGLASS Station Chief, 1984–1991',desk:'RETIRED',site:'—',clearance:'LAPSED',reads:[],boss:'',pr:'PR-121',find:'Hale',note:'Retired. Record migrated from paper.'},
{id:'me',name:'Operator A-7742-06',role:'Unassigned operator',desk:'UNASSIGNED',site:'K-17',clearance:'TS//SCI',reads:[],boss:'arendt',pr:'',find:'A-7742-06',note:'Reference session for root audit 0x00.',self:true},
{id:'op478',name:'op-47-8',role:'Operator slot 47-8',desk:'—',site:'Room 4-11',clearance:'TS//SCI//SAR-JANUS',reads:['JANUS'],boss:'',pr:'PR-101',find:'47-8',note:'Retired on paper in 2029. Still signs handovers.',stage:4}
];

// Staff who appear in the access log, and what they tend to open (record ID prefixes).
const auditHabits={voss:['OP','AE','FO','INC'],petrov:['OP','FO','INC'],orlov:['AR','AU','LG'],rusk:['AU','SYS','IF','INF'],serrin:['SG'],solenne:['SG','AN','OC'],rhee:['IMG','IM','SAT','UA'],dey:['SAT'],sato:['FO','OC','AN'],ilyan:['RT'],fenn:['INC','AU'],vale:['PC'],ward:['LG'],kess:['MR'],arendt:['AU','PR','BP'],quill:['AU','PR'],varga:['BP','SYS']};
