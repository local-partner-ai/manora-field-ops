/* Seed data for the Manora Field Ops preview. All jobs, people (other than Ben),
   companies, vessels and figures are made-up samples modelled on the kind of work shown on manora.be. */
(function(){
const pad=n=>String(n).padStart(2,'0');
const dayKey=(off=0)=>{const d=new Date();d.setDate(d.getDate()+off);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const at=(off,hm)=>dayKey(off)+'T'+hm;

const USERS={
  director:{id:'u-ben',name:'Ben Goldwasser',initials:'BG',title:'Director',office:'Manora USA LLC · Charlottesville, VA',role:'director',color:'#01708e'},
  manager:{id:'u-jens',name:'Jens Verhoeven',initials:'JV',title:'Operations Manager',office:'Manora · Antwerp',role:'manager',color:'#1860aa'},
  field:{id:'u-marcus',name:'Marcus Tate',initials:'MT',title:'Loading Supervisor (subcontractor)',office:'Coastline Marine Supervision LLC',role:'field',color:'#2f7d5b'}
};
const ROLE_LABEL={director:'Director',manager:'Site Manager',field:'Field Rep / Subcontractor'};

const VESSELS=[
 {id:'v1',name:'Atlantic Mule 300',type:'RoRo deck barge',imo:'—',flag:'United States',built:2014,loa:'91.4 m (300 ft)',beam:'27.4 m (90 ft)',draft:'1.6 m light / 3.7 m max',dwt:'8,900 st',gt:'3,410',cranes:'None (shore crane / SPMT RoRo)',holds:'Open deck, 6 grillage positions',deck:'20 t/m²',master:'Capt. D. Romano (tug master)',operator:'Sample operator'},
 {id:'v2',name:'Schelde 33',type:'Deck pontoon',imo:'—',flag:'Belgium',built:2015,loa:'91.4 m',beam:'27.4 m',draft:'4.5 m',dwt:'8,400 t',gt:'4,050',cranes:'None (SPMT roll-on)',holds:'Open deck',deck:'25 t/m², ballastable',master:'Tow master J. Martens',operator:'Sample operator'},
 {id:'v3',name:'Fairwind 18',type:'Shoalbuster tug',imo:'9634210',flag:'Netherlands',built:2013,loa:'30.0 m',beam:'10.4 m',draft:'3.6 m',dwt:'—',gt:'366',cranes:'Bollard pull 48 t',holds:'—',deck:'Aft deck 60 m²',master:'Capt. P. Smit',operator:'Sample operator'},
 {id:'v4',name:'MV Baltic Carrier',type:'Multipurpose / container',imo:'9461882',flag:'Antigua & Barbuda',built:2009,loa:'168.0 m',beam:'25.2 m',draft:'9.7 m',dwt:'17,300 t',gt:'12,780',cranes:'3 × 60 t',holds:'4 holds',deck:'1,060 TEU',master:'Capt. A. Novak',operator:'Sample operator'}
];

const PROJECTS=[
 {id:'p1',ref:'MU20260411',name:'Secondary steel — barge shuttle',client:'Northshore Offshore Wind LLC',clientContact:'Project logistics desk',clientEmail:'logistics@northshore-ow.example',
  po:'PO 4800-7731',contract:'CT-26-0193',poc:'Marcus Tate, +1 (555) 014-2290',
  port:'Port of Paulsboro, NJ',berth:'Berth 2',from:'Paulsboro, NJ',to:'New London, CT',vessel:'v1',tug:'Tug Miss Delaney',status:'Loading',type:'Barge transport',
  phase:'Load-out',trip:4,tripsTotal:8,
  trips:[
   {no:1,pcs:6,loadArr:at(-41,'06:20'),dep:at(-38,'13:45'),arr:at(-36,'07:10'),done:at(-34,'16:40')},
   {no:2,pcs:6,loadArr:at(-29,'18:00'),dep:at(-26,'06:00'),arr:at(-25,'20:00'),done:at(-23,'10:00')},
   {no:3,pcs:6,loadArr:at(-16,'01:10'),dep:at(-13,'18:20'),arr:at(-12,'10:00'),done:at(-10,'15:30')},
   {no:4,pcs:6,loadArr:at(-1,'06:10')}
  ],
  start:dayKey(-41),end:dayKey(45),progress:30,lead:'u-marcus',office:'USA',
  dropbox:'/Manora Projects/2026/MU20260411 Secondary steel shuttle',
  cargo:[
   {id:'EWP C14',type:'EWP',desc:'External working platform',dims:'Ø11.2 × 3.4 m',wt:84,ms:{staged:at(-6,'15:00'),handover:at(-1,'08:00'),loaded:at(-1,'09:55'),lashed:at(0,'07:15')}},
   {id:'SIP C14',type:'SIP',desc:'Internal platform',dims:'Ø6.8 × 2.9 m',wt:31,ms:{staged:at(-6,'15:00'),handover:at(-1,'08:00'),loaded:at(0,'08:06')}},
   {id:'AC C14',type:'AC',desc:'Anode cage',dims:'Ø9.6 × 4.1 m',wt:58,ms:{staged:at(-6,'15:00'),handover:at(-1,'08:00'),loaded:at(-1,'13:31'),lashed:at(0,'08:30')}},
   {id:'AC C22',type:'AC',desc:'Anode cage',dims:'Ø9.6 × 4.1 m',wt:58,ms:{staged:at(-5,'11:00'),handover:at(-1,'08:00')}},
   {id:'EWP C22',type:'EWP',desc:'External working platform',dims:'Ø11.2 × 3.4 m',wt:84,ms:{staged:at(-5,'11:00'),handover:at(-1,'08:00')}},
   {id:'SIP C22',type:'SIP',desc:'Internal platform',dims:'Ø6.8 × 2.9 m',wt:31,ms:{staged:at(-5,'11:00'),handover:at(-1,'08:00')}}
  ]},
 {id:'p2',ref:'ML/2026-100387',name:'Transition pieces — barge shuttle',client:'Offshore Wind Fabricators BV',clientContact:'Logistics desk',clientEmail:'ops@owf.example',
  port:'Vlissingen (Flushing)',berth:'Quay 6, Sloehaven',from:'Vlissingen, NL',to:'Maasvlakte, Rotterdam',vessel:'v2',status:'Loading planned',type:'Barge transport',
  start:dayKey(1),end:dayKey(3),progress:25,lead:'u-jens',office:'Antwerp',
  dropbox:'/Manora Projects/2026/ML-2026-100387 TP shuttle',
  cargo:[
   {id:'TP-13',desc:'Transition piece, vertical stow',dims:'Ø7.5 × 25.5 m',wt:550,status:'Ready on quay'},
   {id:'TP-14',desc:'Transition piece, vertical stow',dims:'Ø7.5 × 25.5 m',wt:550,status:'Ready on quay'},
   {id:'TP-15',desc:'Transition piece, vertical stow',dims:'Ø7.5 × 25.5 m',wt:550,status:'Ready on quay'},
   {id:'TP-16',desc:'Transition piece, vertical stow',dims:'Ø7.5 × 25.5 m',wt:550,status:'In fabrication'}
  ]},
 {id:'p3',ref:'MU20260365',name:'Secondary steel — just-in-time',client:'Atlantic Foundations Inc.',clientContact:'Supply chain team',clientEmail:'scm@atlanticfdn.example',
  port:'ProvPort, Providence RI',berth:'Berth 5',from:'Bremerhaven, DE',to:'Providence, RI',vessel:'v4',status:'In transit',type:'Containerized',
  start:dayKey(-9),end:dayKey(4),progress:70,lead:'u-ben',office:'USA',
  dropbox:'/Manora Projects/2026/MU20260365 JIT steel',
  cargo:[
   {id:'CNT-1',desc:'40ft HC — boat landings',dims:'40ft HC',wt:18.4,status:'At sea'},
   {id:'CNT-2',desc:'40ft HC — anode cages',dims:'40ft HC',wt:16.9,status:'At sea'},
   {id:'CNT-3',desc:'40ft HC — ladders & platforms',dims:'40ft HC',wt:21.2,status:'At sea'},
   {id:'CNT-4',desc:'40ft flat rack — davit cranes',dims:'40ft FR',wt:24.0,status:'At sea'},
   {id:'CNT-5',desc:'40ft HC — bolts & small steel',dims:'40ft HC',wt:26.5,status:'At sea'},
   {id:'CNT-6',desc:'40ft HC — cable hang-offs',dims:'40ft HC',wt:15.7,status:'At sea'}
  ]},
 {id:'p4',ref:'ML/2026-100350',name:'Anvil plate — pre-shipment survey',client:'Hydraulic Hammer Systems',clientContact:'Project engineer',clientEmail:'pe@hhs.example',
  port:'Port of Antwerp-Bruges',berth:'Quay 1333',from:'Antwerp, BE',to:'Houston, TX',vessel:'v4',status:'Completed',type:'Survey',
  start:dayKey(-14),end:dayKey(-13),progress:100,lead:'u-jens',office:'Antwerp',
  dropbox:'/Manora Projects/2026/ML-2026-100350 Anvil survey',
  cargo:[{id:'AP-01',desc:'Anvil plate',dims:'Ø6.5 × 1.1 m',wt:215,status:'Shipped'}]}
];

/* today's field log for the live job (p1) and others */
const LOGS=[
 // yesterday p1 (trip 4 arrives at the load port)
 {id:'l1',pid:'p1',t:at(-1,'05:40'),kind:'Vessel',text:'First line — Tug Miss Delaney with barge Atlantic Mule 300, Berth 2',by:'u-marcus'},
 {id:'l2',pid:'p1',t:at(-1,'06:10'),kind:'Vessel',text:'All fast, Berth 2, starboard side to',by:'u-marcus'},
 {id:'l3',pid:'p1',t:at(-1,'07:00'),kind:'Crew',text:'TBT/JHA held — load-out plan and RoRo ramp arrangement reviewed, 10 attendees',by:'u-marcus'},
 {id:'l4',pid:'p1',t:at(-1,'07:30'),kind:'General',text:'Go/no-go meeting held — Go (wind 6 m/s, tide window 09:00–13:00)',by:'u-marcus'},
 {id:'l5',pid:'p1',t:at(-1,'08:00'),kind:'Survey',text:'Handover to Manora at quayside — 6 pieces inspected, component inspection form completed',by:'u-marcus'},
 {id:'l6',pid:'p1',t:at(-1,'09:20'),kind:'Lift',text:'EWP C14 driven onto barge via RoRo ramp',by:'u-marcus',piece:'EWP C14'},
 {id:'l7',pid:'p1',t:at(-1,'09:55'),kind:'Lift',text:'EWP C14 landed on barge, grillage 1 — no damage',by:'u-marcus',piece:'EWP C14',ev:'landed'},
 {id:'l8',pid:'p1',t:at(-1,'11:10'),kind:'Weather',text:'Weather hold — gusts 13 m/s, RoRo suspended (limit 10.7 m/s)',by:'u-marcus'},
 {id:'l9',pid:'p1',t:at(-1,'12:40'),kind:'Weather',text:'Weather hold lifted — wind 8 m/s, operations resumed',by:'u-marcus'},
 {id:'l10',pid:'p1',t:at(-1,'13:15'),kind:'Lift',text:'Hook on — AC C14',by:'u-marcus',piece:'AC C14',ev:'hookon'},
 {id:'l11',pid:'p1',t:at(-1,'13:20'),kind:'Lift',text:'AC C14 floated',by:'u-marcus',piece:'AC C14',ev:'floated'},
 {id:'l12',pid:'p1',t:at(-1,'13:31'),kind:'Lift',text:'AC C14 landed on barge, grillage 4',by:'u-marcus',piece:'AC C14',ev:'landed'},
 {id:'l13',pid:'p1',t:at(-1,'13:36'),kind:'Lift',text:'Hook off — AC C14',by:'u-marcus',piece:'AC C14',ev:'hookoff'},
 {id:'l14',pid:'p1',t:at(-1,'15:30'),kind:'Crew',text:'Lashing and lifting gangs away',by:'u-marcus'},
 // today p1
 {id:'l15',pid:'p1',t:at(0,'06:30'),kind:'Crew',text:'TBT/JHA held — lifting plan and exclusion zone reviewed, 9 attendees',by:'u-marcus'},
 {id:'l16',pid:'p1',t:at(0,'06:50'),kind:'Survey',text:'Rigging inspection — slings, shackles and tags checked',by:'u-marcus'},
 {id:'l17',pid:'p1',t:at(0,'07:15'),kind:'Lashing',text:'Lashing completed — EWP C14 (16 chain lashings)',by:'u-marcus',piece:'EWP C14'},
 {id:'l18',pid:'p1',t:at(0,'07:50'),kind:'Lift',text:'Hook on — SIP C14',by:'u-marcus',piece:'SIP C14',ev:'hookon'},
 {id:'l19',pid:'p1',t:at(0,'07:55'),kind:'Lift',text:'SIP C14 floated',by:'u-marcus',piece:'SIP C14',ev:'floated'},
 {id:'l50',pid:'p1',t:at(0,'08:06'),kind:'Lift',text:'SIP C14 landed on barge, grillage 5',by:'u-marcus',piece:'SIP C14',ev:'landed'},
 {id:'l51',pid:'p1',t:at(0,'08:11'),kind:'Lift',text:'Hook off — SIP C14',by:'u-marcus',piece:'SIP C14',ev:'hookoff'},
 {id:'l52',pid:'p1',t:at(0,'08:30'),kind:'Lashing',text:'Lashing completed — AC C14',by:'u-marcus',piece:'AC C14'},
 // p2
 {id:'l20',pid:'p2',t:at(-1,'10:00'),kind:'Survey',text:'Site visit Quay 6 — SPMT route walked, ground bearing confirmed 25 t/m²',by:'u-jens'},
 {id:'l21',pid:'p2',t:at(-1,'11:30'),kind:'General',text:'Barge Schelde 33 ballast plan received from tow master',by:'u-jens'},
 // p3
 {id:'l30',pid:'p3',t:at(-9,'09:00'),kind:'General',text:'6 × 40ft loaded at Bremerhaven — MV Baltic Carrier',by:'u-ben'},
 {id:'l31',pid:'p3',t:at(-2,'15:00'),kind:'General',text:'ETA ProvPort confirmed by carrier, trucking booked with Virginia team',by:'u-ben'},
 // p4
 {id:'l40',pid:'p4',t:at(-14,'09:30'),kind:'Survey',text:'Anvil plate inspected on quay — dimensions and weight verified against packing list',by:'u-jens',piece:'AP-01'},
 {id:'l41',pid:'p4',t:at(-14,'10:45'),kind:'Lashing',text:'Grillage and lashing points checked, 8 × 25 t chain lashings',by:'u-jens',piece:'AP-01'}
];

const CREW=[
 {id:'c1',pid:'p1',name:'Marcus Tate',role:'Loading Supervisor',company:'Coastline Marine Supervision'},
 {id:'c2',pid:'p1',name:'Luis Ortega',role:'Stevedore Foreman',company:'Penn Harbor Stevedoring'},
 {id:'c3',pid:'p1',name:'Tyrone Batiste',role:'Rigger',company:'Penn Harbor Stevedoring'},
 {id:'c4',pid:'p1',name:'Kyle Fontenot',role:'Rigger',company:'Penn Harbor Stevedoring'},
 {id:'c5',pid:'p1',name:'Andre Guidry',role:'SPMT Operator',company:'Gateway Heavy Transport'},
 {id:'c6',pid:'p1',name:'Ramon Vega',role:'Lashing Foreman',company:'Bayline Marine Services'},
 {id:'c7',pid:'p1',name:'Grace Thibodeaux',role:'Cargo Surveyor',company:'Independent'},
 {id:'c8',pid:'p2',name:'Jens Verhoeven',role:'Operations Manager',company:'Manora'},
 {id:'c9',pid:'p2',name:'Bart Claes',role:'Lashing Foreman',company:'Scheldt Lashing NV'}
];
// sign-ins: [crewId, dayOffset, in, out|null]
const SIGNINS=[
 ['c1',-1,'05:30','16:00'],['c2',-1,'06:40','15:40'],['c3',-1,'06:45','15:35'],['c4',-1,'06:45','15:35'],['c5',-1,'06:50','14:20'],['c6',-1,'06:50','15:40'],['c7',-1,'07:45','10:30'],
 ['c1',0,'06:00',null],['c2',0,'06:15',null],['c3',0,'06:20',null],['c4',0,'06:20',null],['c5',0,'06:25',null],['c6',0,'06:25',null]
].map(([cid,off,a,b],i)=>({id:'s'+i,cid,in:at(off,a),out:b?at(off,b):null,ack:true}));

const OBJECTIVES=[
 {id:'o1',pid:'p1',day:dayKey(0),text:'Rigging inspection and certificates checked before first lift',due:'07:00',done:true},
 {id:'o2',pid:'p1',day:dayKey(0),text:'Load AC C22 by crane, grillage 6',due:'10:30',done:false},
 {id:'o3',pid:'p1',day:dayKey(0),text:'RoRo EWP C22 onto barge, grillage 2 (tide window 11:00–14:00)',due:'13:00',done:false},
 {id:'o4',pid:'p1',day:dayKey(0),text:'Load SIP C22 and lash all six pieces',due:'15:30',done:false},
 {id:'o8',pid:'p1',day:dayKey(0),text:'Go/no-go meeting with tug master for departure',due:'16:00',done:false},
 {id:'o5',pid:'p1',day:dayKey(0),text:'Send Daily Report to client',due:'19:00',done:false},
 {id:'o6',pid:'p2',day:dayKey(0),text:'Confirm SPMT mobilisation for loading day',due:'12:00',done:false},
 {id:'o7',pid:'p2',day:dayKey(0),text:'Review barge stability calculation',due:'15:00',done:false}
];

/* photos: sample "field" pictures drawn as scenes */
const PHOTOS=[
 {id:'ph1',pid:'p1',t:at(-1,'08:05'),src:'photos/p1-quay.jpg',cap:'Quayside handover — pieces staged at Berth 2'},
 {id:'ph2',piece:'AC C14',pid:'p1',t:at(-1,'13:22'),src:'photos/p1-ac-lift.jpg',cap:'AC C14 floated, swinging to barge'},
 {id:'ph3',piece:'AC C14',pid:'p1',t:at(-1,'13:34'),src:'photos/p1-ac-deck.jpg',cap:'AC C14 landed on grillage 4, unhooking'},
 {id:'ph4',piece:'SIP C14',pid:'p1',t:at(0,'07:52'),src:'photos/p1-sip-hook.jpg',cap:'SIP C14 hooked on, spreader rigged'},
 {id:'ph5',piece:'SIP C14',pid:'p1',t:at(0,'08:09'),src:'photos/p1-sip-landed.jpg',cap:'SIP C14 landed on grillage 5'},
 {id:'ph7',piece:'TP-13',pid:'p2',t:at(-1,'10:10'),src:'photos/p2-barge.jpg',cap:'Previous trip — TPs seafastened, tug alongside'},
 {id:'ph8',piece:'TP-13',pid:'p2',t:at(-1,'10:12'),src:'photos/p2-antwerp.jpg',cap:'Previous trip — barge passing Antwerp'},
 {id:'ph9',piece:'TP-13',pid:'p2',t:at(-1,'10:14'),src:'photos/p2-tow.jpg',cap:'Previous trip — under tow to Maasvlakte'},
 {id:'ph10',pid:'p3',t:at(-9,'08:30'),src:'photos/p3-frame.jpg',cap:'Boat landing frame staged for stuffing'},
 {id:'ph11',pid:'p3',t:at(-9,'09:15'),src:'photos/p3-stuffing.jpg',cap:'40ft HC stuffed — lashing check'},
 {id:'ph12',pid:'p3',t:at(-9,'10:05'),src:'photos/p3-jig.jpg',cap:'Frames on stuffing beams'},
 {id:'ph13',pid:'p3',t:at(-9,'11:40'),src:'photos/p3-bundles.jpg',cap:'Secondary steel bundled and strapped'},
 {id:'ph14',piece:'AP-01',pid:'p4',t:at(-14,'09:40'),src:'photos/p4-hold.jpg',cap:'Anvil plate AP-01 wrapped in hold'},
 {id:'ph15',piece:'AP-01',pid:'p4',t:at(-14,'10:20'),src:'photos/p4-lift.jpg',cap:'AP-01 lifted from hold'},
 {id:'ph16',piece:'AP-01',pid:'p4',t:at(-14,'11:05'),src:'photos/p4-spmt.jpg',cap:'AP-01 on SPMT, ready for quay'}
];

const REPORTS=[
 {id:'r1',pid:'p4',type:'VSR',day:dayKey(-14),status:'Sent',by:'u-jens',preparedAt:at(-14,'17:42:18'),sentAt:at(-13,'08:10'),sentTo:'pe@hhs.example',signed:{name:'Jens Verhoeven',witness:'Capt. A. Novak (Master)',img:null,at:at(-14,'18:05:02')}},
 {id:'r2',pid:'p1',type:'DAR',day:dayKey(-1),status:'Sent',by:'u-marcus',preparedAt:at(-1,'16:42:05'),sentAt:at(-1,'18:10'),sentTo:'logistics@northshore-ow.example',shift:{start:'05:30',end:'16:00',fwd:'1.9',aft:'2.2',gangs:'2 lashing gangs, 1 lifting gang, SPMT crew'},scope:'Lash EWP C14 and AC C14. Load SIP C14 and AC C22 by crane, EWP C22 by RoRo, then SIP C22. Lash all pieces. Go/no-go with tug master at 16:00 for departure to New London.',signed:{name:'Marcus Tate',witness:'Capt. D. Romano (tug master)',img:null,at:at(-1,'17:05:33')}}
];

/* history of finished jobs, used by the ops insights and quote helper */
const HISTORY=[
 ['New Orleans','Heavy-lift MPP','Monopile / pile',3,918,1.4],['New Orleans','Heavy-lift MPP','Transformer',1,210,0.8],['New Orleans','Multipurpose','Breakbulk steel',42,1260,1.2],['New Orleans','Heavy-lift MPP','Monopile / pile',4,1180,1.6],['New Orleans','Multipurpose','Project crates',18,340,1.1],['New Orleans','Heavy-lift MPP','Crane components',6,480,1.3],
 ['Houston','Heavy-lift MPP','Transformer',2,420,1.1],['Houston','Multipurpose','Breakbulk steel',55,1640,1.7],['Houston','Heavy-lift MPP','Process module',3,960,2.2],['Houston','Multipurpose','Project crates',24,410,1.4],
 ['Antwerp','Deck pontoon','Topside / jacket',1,2100,2.5],['Antwerp','Heavy-lift MPP','Anvil plate',1,215,0.6],['Antwerp','Multipurpose','Breakbulk steel',38,1120,1.3],['Antwerp','Deck pontoon','Concrete segments',88,2640,3.1],
 ['Vlissingen','Deck pontoon','Transition piece',4,2200,1.9],['Vlissingen','Deck pontoon','Transition piece',4,2200,1.7],['Vlissingen','Deck pontoon','Monopile / pile',4,716,1.5],['Vlissingen','Heavy-lift MPP','Transition piece',5,2125,2.6],
 ['Rostock','Heavy-lift MPP','Monopile / pile',3,918,1.8],['Rostock','Heavy-lift MPP','Cradle / sea fastening',2,1300,2.4],
 ['Providence','Multipurpose','Containerized steel',6,124,0.7],['Providence','Multipurpose','Containerized steel',6,131,0.6],['Providence','Multipurpose','Containerized steel',6,118,0.7],
 ['Cape Town','Multipurpose','Mining equipment',12,560,2.1],['Cape Town','Heavy-lift MPP','Process module',2,640,1.9]
].map(([port,vtype,cargo,pieces,tons,days],i)=>({id:'h'+i,port,vtype,cargo,pieces,tons,days,ref:(['New Orleans','Houston','Providence'].includes(port)?'MU20'+(i<12?'25':'26')+String(100+i*7).padStart(4,'0'):'ML/20'+(i<12?'25':'26')+'-100'+String(110+i*11).padStart(3,'0'))}));

const OFFICES=[
 {name:'Manora Logistics',city:'Antwerp',addr:'Ellermanstraat 81, 2060 Antwerp, Belgium',tel:'+32 3 205 11 70',email:'info@manora.be'},
 {name:'Manora USA LLC',city:'Charlottesville',addr:'698 Berkmar Circle, Unit 4, Charlottesville, VA 22901',tel:'+1 804 404 6184',email:'info@manora.us'},
 {name:'Manora SA (Pty) Ltd',city:'Cape Town',addr:'19 Edison Way, Millennium Business Park, Century City 7441',tel:'+27 21 110 5570',email:'info@manora.co.za'}
];
/* scripted transcription of the sample notebook page */
const NOTEBOOK={
 lines:['Berth 2 Paulsboro — trip 4','0950 hook on AC C22','0956 AC C22 landed barge, no dmg','1005 hook off','1040 TBT w/ SPMT crew for RoRo','1120 wind ~11 m/s gusting, monitor','1145 EWP C22 set down on barge, grillage 2','go/no-go w/ tug master @ 1600'],
};
const VOICE_SAMPLES=[
 'At nine fifty we hooked on anode cage C twenty two. Nine fifty six landed on the barge, no damage. Ten oh five hook off.',
 'Eleven twenty wind picking up to about eleven meters per second, keep an eye on it. Eleven forty five working platform C twenty two set down on the barge'
];

window.SEED={OFFICES,USERS,ROLE_LABEL,VESSELS,PROJECTS,LOGS,CREW,SIGNINS,OBJECTIVES,PHOTOS,REPORTS,HISTORY,NOTEBOOK,VOICE_SAMPLES,dayKey,at};

/* ---------- sample photo scenes (SVG) ---------- */
function sky(a,b){return `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d5f78"/><stop offset="1" stop-color="#22394d"/></linearGradient><linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa6b2"/><stop offset=".5" stop-color="#d5dbe1"/><stop offset="1" stop-color="#7d8995"/></linearGradient></defs><rect width="800" height="600" fill="url(#s)"/>`}
const hull=(x,y,w,c='#2b3e55')=>`<path d="M${x} ${y} h${w} l-30 70 h${-w+60} z" fill="${c}"/><rect x="${x}" y="${y-6}" width="${w}" height="8" fill="#b5302a"/><rect x="${x+w-150}" y="${y-110}" width="110" height="104" fill="#eef1f4"/><g fill="#5d7894">${[0,1,2].map(r=>[0,1,2,3].map(k=>`<rect x="${x+w-140+k*25}" y="${y-100+r*28}" width="16" height="12"/>`).join('')).join('')}</g><text x="${x+40}" y="${y+40}" fill="#e9eef3" font-family="Arial" font-weight="700" font-size="22">ZEELAND PRIDE</text>`;
const crane=(x,y,ang,len=260)=>{const r=ang*Math.PI/180,ex=x+Math.cos(r)*len,ey=y-Math.sin(r)*len;return `<rect x="${x-14}" y="${y}" width="28" height="70" fill="#e1a21b"/><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#e1a21b" stroke-width="14" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#8a6110" stroke-width="2" stroke-dasharray="10 8"/>`;};
const pile=(x,y,w,h,rot=0)=>`<g transform="rotate(${rot} ${x+w/2} ${y+h/2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="url(#st)"/><ellipse cx="${x+w}" cy="${y+h/2}" rx="${h/5}" ry="${h/2}" fill="#5f6b77"/><ellipse cx="${x+w}" cy="${y+h/2}" rx="${h/7}" ry="${h/2.6}" fill="#3e4954"/><rect x="${x+w*.12}" y="${y}" width="10" height="${h}" fill="#f2c200" opacity=".85"/><rect x="${x+w*.8}" y="${y}" width="10" height="${h}" fill="#f2c200" opacity=".85"/></g>`;
const quay=`<rect y="470" width="800" height="130" fill="#7c8288"/><rect y="470" width="800" height="10" fill="#f2c200"/>`;
const stamp=t=>`<text x="784" y="584" text-anchor="end" font-family="Arial" font-size="18" fill="#fff" opacity=".85">${t}</text>`;
const SCENES={
 vessel:t=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${sky('#9cc3e4','#e8f0f6')}<rect y="390" width="800" height="210" fill="url(#w)"/>${hull(60,380,620)}${crane(260,310,58)}${crane(470,310,64)}${quay.replace('470','505').replace('470','505')}${stamp(t)}</svg>`,
 lift:t=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${sky('#8db7db','#dfeaf3')}<rect y="430" width="800" height="170" fill="url(#w)"/>${hull(-40,420,700)}${crane(230,350,62,300)}${crane(450,350,66,300)}<line x1="370" y1="85" x2="330" y2="230" stroke="#333" stroke-width="3"/><line x1="572" y1="75" x2="560" y2="230" stroke="#333" stroke-width="3"/>${pile(250,220,380,80,-3)}${stamp(t)}</svg>`,
 spmt:t=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${sky('#a9c9e6','#eef3f7')}<rect y="330" width="800" height="270" fill="#888e94"/><rect y="330" width="800" height="6" fill="#f2c200"/>${pile(90,250,560,130)}<rect x="110" y="385" width="540" height="40" fill="#d1c11a"/><g fill="#222">${Array.from({length:12},(_,i)=>`<circle cx="${130+i*45}" cy="440" r="16"/>`).join('')}</g><rect x="640" y="360" width="50" height="60" fill="#d1c11a"/>${stamp(t)}</svg>`,
 weather:t=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${sky('#5d6c7a','#a7b2bc')}<rect y="400" width="800" height="200" fill="#34495a"/>${hull(80,390,600,'#33465b')}${crane(280,320,80,240)}${crane(490,320,80,240)}<g stroke="#dfe6ec" stroke-width="2" opacity=".5">${Array.from({length:40},(_,i)=>`<line x1="${(i*53)%800}" y1="${(i*97)%400}" x2="${(i*53)%800-14}" y2="${(i*97)%400+34}"/>`).join('')}</g>${stamp(t)}</svg>`,
 lashing:t=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${sky('#6b7d8f','#9fb0c0')}<rect y="300" width="800" height="300" fill="#4a5560"/>${pile(-80,120,900,260)}<g stroke="#c9c9c9" stroke-width="10">${[120,300,480,660].map(x=>`<line x1="${x}" y1="380" x2="${x+60}" y2="560"/>`).join('')}</g><g fill="#e57d17">${[120,300,480,660].map(x=>`<rect x="${x-30}" y="370" width="60" height="24"/>`).join('')}</g>${stamp(t)}</svg>`,
 hold:t=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#2f3a45"/><rect x="40" y="40" width="720" height="520" fill="#55626f"/><rect x="40" y="440" width="720" height="120" fill="#6e7b88"/>${pile(80,260,640,190)}<g fill="#8a5a2b">${[150,330,510,640].map(x=>`<rect x="${x}" y="445" width="40" height="40"/>`).join('')}</g>${stamp(t)}</svg>`,
 barge:t=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${sky('#9cc3e4','#eef3f7')}<rect y="380" width="800" height="220" fill="url(#w)"/><rect x="60" y="370" width="680" height="50" fill="#3c4a57"/><text x="90" y="405" fill="#e9eef3" font-family="Arial" font-weight="700" font-size="22">SCHELDE 33</text>${[0,1,2].map(i=>`<rect x="${160+i*170}" y="150" width="90" height="220" fill="#f2c200"/><rect x="${160+i*170}" y="150" width="90" height="26" fill="#d0d6dc"/>`).join('')}${stamp(t)}</svg>`,
 plate:t=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${sky('#b8cfe2','#eef3f7')}<rect y="320" width="800" height="280" fill="#8a8f94"/><ellipse cx="400" cy="400" rx="300" ry="80" fill="#4e5660"/><rect x="100" y="330" width="600" height="70" fill="#5f6873"/><ellipse cx="400" cy="330" rx="300" ry="80" fill="#7b858f"/><g fill="#8a5a2b">${[160,300,440,580].map(x=>`<rect x="${x}" y="470" width="60" height="30"/>`).join('')}</g>${stamp(t)}</svg>`,
 notebook:()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><rect width="600" height="800" fill="#fffdf4"/>${Array.from({length:22},(_,i)=>`<line x1="0" x2="600" y1="${90+i*32}" y2="${90+i*32}" stroke="#cfe0ef" stroke-width="1.5"/>`).join('')}<line x1="60" x2="60" y1="0" y2="800" stroke="#f0a7a7" stroke-width="2"/><g font-family="Caveat,cursive" font-size="30" fill="#1f3d7a">${NOTEBOOK.lines.map((l,i)=>`<text x="72" y="${84+i*64}">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`).join('')}</g></svg>`
};
window.SCENES=SCENES;
})();
