/* Manora Field Ops — preview build. Front-end only; data lives on this device. */
{
const S0=window.SEED, SC=window.SCENES;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>S0.dayKey(0);
const nowHM=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const hm=iso=>iso.slice(11,16);
const nowLocal=()=>{const d=new Date();return today()+'T'+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())};
const TZ=(()=>{try{return new Intl.DateTimeFormat('en-US',{timeZoneName:'short'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName').value}catch(e){return ''}})();
const stamp=iso=>iso?fmtShort(iso.slice(0,10))+', '+iso.slice(11,iso.length>=19?19:16)+(TZ?' '+TZ:''):'—';
const dayOf=iso=>iso.slice(0,10);
const parseLocal=iso=>{const [d,t='00:00']=iso.split('T');const [y,m,dd]=d.split('-').map(Number);const [h,mi]=t.split(':').map(Number);return new Date(y,m-1,dd,h,mi)};
const fmtDay=k=>{const d=parseLocal(k);const t=today();if(k===t)return 'Today';if(k===S0.dayKey(-1))return 'Yesterday';if(k===S0.dayKey(1))return 'Tomorrow';return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})};
const fmtLong=k=>parseLocal(k).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const fmtShort=k=>parseLocal(k).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});

/* ---------- icons ---------- */
const P={
 home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
 folder:'<path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 doc:'<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
 scan:'<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><path d="M8 9h8M8 12h8M8 15h5"/>',
 pen:'<path d="M4 20h4L20 8l-4-4L4 16z"/>',
 bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/>',
 check:'<path d="M5 12l5 5L20 7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0114 0"/><path d="M16 4.5a3.5 3.5 0 010 7M18 13.5a7 7 0 014 6.5"/>',
 ship:'<path d="M3 15l2 5h14l2-5z"/><path d="M6 15V9h12v6M12 9V4M9 4h6"/>',
 down:'<path d="M12 4v12M6 11l6 6 6-6M4 21h16"/>',
 share:'<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/>',
 send:'<path d="M3 11l18-8-8 18-2-8z"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 chev:'<path d="M9 5l7 7-7 7"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
 sync:'<path d="M20 12a8 8 0 01-14 5.3M4 12a8 8 0 0114-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
 table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
 swap:'<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
 wind:'<path d="M3 8h11a3 3 0 10-3-3M3 12h16a3 3 0 11-3 3M3 16h8"/>',
 box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
 sign:'<path d="M3 17c3-6 5-6 6-3s2 3 4-1 3-4 4 0 2 3 4 3"/><path d="M3 21h18"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 install:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 7v7M9 11l3 3 3-3"/>'
};
const ic=(n,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const MARK=(fill='#fff')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 47 46.5"><path fill="'+fill+'" d="M159.64,151.88a22.78,22.78,0,0,1-30.57-7.19c6.44-9.41,15.25-21.61,17.74-21.72,3.83-.18-3.43,12.31,1.6,14.58,4.72,2.13,5.15-4.44,10.84-4.09,4.82,0.3,2.62,10.83.39,18.42m-34.19-21.71A22.77,22.77,0,1,1,166,146.35a42.65,42.65,0,0,0,2.15-13.25c0.16-12.43-3.63-9.25-10-10-5.06-.57,6.22-11.2-4.62-10.59-9.16.51-21.77,11.5-28.11,17.61" transform="translate(-103.67 -109.43)"/></svg>';
const dbx='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#0061fe" d="M6 2l6 3.8L6 9.6 0 5.8zM18 2l6 3.8-6 3.8-6-3.8zM0 13.4l6-3.8 6 3.8-6 3.8zM18 9.6l6 3.8-6 3.8-6-3.8zM6 18.4l6-3.8 6 3.8-6 3.8z"/></svg>';

/* ---------- cargo milestones (per piece, per trip) ---------- */
const MS=[['staged','In storage'],['handover','Handover to Manora'],['loaded','Loaded on barge'],['lashed','Lashed & secured'],['departed','Barge departed'],['arrived','Barge arrived'],['unlashed','Un-lashed'],['discharged','Discharged from barge'],['delivered','Handover to receiver']];
const hasMs=p=>!!(p&&p.trips);
const msLast=(c,day)=>{let k=-1;MS.forEach(([m],i)=>{const t=c.ms&&c.ms[m];if(t&&(!day||dayOf(t)<=day))k=i});return k};
const phaseKey=p=>p.phase==='Discharge'?'discharged':'loaded';
const phaseWord=p=>p.phase==='Discharge'?'discharged':'loaded';
function msNormalize(p){if(!hasMs(p))return;p.cargo.forEach(c=>{c.ms=c.ms||{};const i=msLast(c);c.status=i>=0?MS[i][1]:'Planned'});p.progress=Math.round(p.cargo.reduce((s,c)=>s+(msLast(c)+1),0)/(p.cargo.length*MS.length)*100)}
function setMs(p,c,key,iso){c.ms=c.ms||{};if(!c.ms[key])c.ms[key]=iso;msNormalize(p)}
const LIFT=[['hookon','Hook on'],['floated','Floated'],['landed','Landed'],['hookoff','Hook off']];

/* ---------- state ---------- */
const KEY='manora-fieldops-v2';
const seed=()=>{const s={v:2,seededOn:today(),role:'director',active:'p1',
  projects:structuredClone(S0.PROJECTS),vessels:structuredClone(S0.VESSELS),logs:structuredClone(S0.LOGS),crew:structuredClone(S0.CREW),
  signins:structuredClone(S0.SIGNINS),objectives:structuredClone(S0.OBJECTIVES),photos:structuredClone(S0.PHOTOS),reports:structuredClone(S0.REPORTS),
  history:structuredClone(S0.HISTORY),nudged:{},dropboxAt:new Date(Date.now()-4*60000).toISOString()};s.projects.forEach(msNormalize);return s};
let st;
try{st=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!st||st.v!==2)st=seed();
// keep the demo "live": if opened on a later day, re-seed so the live job is always today
if(st.seededOn!==today()){
 // shift every date forward so the live job is always "today"
 const delta=Math.round((parseLocal(today())-parseLocal(st.seededOn))/864e5);
 const sh=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}/.test(v))return v;const d=parseLocal(v.slice(0,10));d.setDate(d.getDate()+delta);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+v.slice(10)};
 const walk=o=>{if(Array.isArray(o)){o.forEach((v,i)=>{if(typeof v==='string')o[i]=sh(v);else if(v&&typeof v==='object'&&!(typeof v==='string'))walk(v)})}else if(o&&typeof o==='object'){for(const k in o){if(k==='seededOn'||k==='dropboxAt'||k==='img'||k==='wimg')continue;const v=o[k];if(typeof v==='string')o[k]=sh(v);else if(v&&typeof v==='object')walk(v)}}};
 walk(st);st.objectives.forEach(o=>{if(o.day===today()&&delta>0)o.done=o.id==='o1'?true:o.done});st.seededOn=today();st.nudged={};
 try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}
}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){toast('Storage is full on this device')}};
const touch=()=>{st.userTouched=true;save();markSync()};
/* sync status shown under the logo */
let syncState=navigator.onLine===false?'offline':'synced',syncT,pending=0;
function syncLabel(){return {synced:'● Synced',syncing:'Syncing…',offline:'● Saved on device'}[syncState]}
function paintSync(){const el=$('#syncst');if(el){el.textContent=syncLabel();el.className='ss '+syncState}const ob=$('#offline');if(ob)ob.hidden=syncState!=='offline'}
function markSync(){if(navigator.onLine===false){syncState='offline';pending++;paintSync();return}syncState='syncing';paintSync();clearTimeout(syncT);syncT=setTimeout(()=>{syncState='synced';st.dropboxAt=new Date().toISOString();save();paintSync()},1100)}
addEventListener('offline',()=>{syncState='offline';paintSync();toast('Offline · everything is saved on this phone','alert')});
addEventListener('online',()=>{const n=pending;pending=0;syncState='syncing';paintSync();setTimeout(()=>{syncState='synced';st.dropboxAt=new Date().toISOString();save();paintSync();toast(n?`Back online · ${n} change${n>1?'s':''} synced`:'Back online · synced','sync')},1200)});
/* haptic tick: vibrate where supported, iOS 18+ switch trick otherwise */
let hapEl;
function haptic(){try{if(navigator.vibrate&&navigator.vibrate(12))return;if(!hapEl){hapEl=document.createElement('label');hapEl.setAttribute('aria-hidden','true');hapEl.style.cssText='position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');hapEl.appendChild(i);document.body.appendChild(hapEl)}hapEl.click()}catch(e){}}
const fresh=new Set();
save();

/* user photos live in IndexedDB */
const idb=new Promise(res=>{try{const r=indexedDB.open('manora-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});
const putImg=async(id,data)=>{const db=await idb;if(!db)return;return new Promise(r=>{const tx=db.transaction('p','readwrite');tx.objectStore('p').put(data,id);tx.oncomplete=r;tx.onerror=r})};
const getImg=async id=>{const db=await idb;if(!db)return null;return new Promise(r=>{const q=db.transaction('p').objectStore('p').get(id);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})};
const imgCache={};
const svgURL=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
function photoSrc(ph){if(ph.src)return ph.src;if(ph.scene)return svgURL(SC[ph.scene](ph.stamp||fmtShort(dayOf(ph.t))+' '+hm(ph.t)));return imgCache[ph.id]||''}
async function hydratePhotos(){for(const ph of st.photos)if(!ph.scene&&!imgCache[ph.id]){const d=await getImg(ph.id);if(d)imgCache[ph.id]=d}}
// raster version for PDFs
const jpgCache={};
function toJPEG(src,w=800){return new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const r=im.naturalHeight/im.naturalWidth||.75;c.width=w;c.height=Math.round(w*r);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);res({d:c.toDataURL('image/jpeg',.82),w:c.width,h:c.height})};im.onerror=()=>res(null);im.src=src})}
async function photoJPEG(ph){if(jpgCache[ph.id])return jpgCache[ph.id];const j=await toJPEG(photoSrc(ph));jpgCache[ph.id]=j;return j}
async function compress(file){const url=URL.createObjectURL(file);const j=await new Promise(res=>{const im=new Image();im.onload=()=>{const m=1400,s=Math.min(1,m/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.75))};im.onerror=()=>res(null);im.src=url});URL.revokeObjectURL(url);return j}

/* ---------- lookups & permissions ---------- */
const U=()=>S0.USERS[st.role];
const userById=id=>Object.values(S0.USERS).find(u=>u.id===id)||{name:'Unknown',initials:'?',color:'#888'};
const proj=id=>st.projects.find(p=>p.id===id);
const vessel=id=>st.vessels.find(v=>v.id===id);
const can={
  approve:()=>st.role!=='field',
  send:()=>st.role==='director',
  insights:()=>st.role!=='field',
  allProjects:()=>st.role!=='field'
};
const myProjects=()=>can.allProjects()?st.projects:st.projects.filter(p=>p.id==='p1');
const statusChip=s=>{const m={Discharging:'or','Loading planned':'','In transit':'',Completed:'ok',Draft:'',Submitted:'warn',Approved:'ok',Sent:'dark'};return `<span class="chip ${s==='Sent'?'':m[s]??''}">${s==='Sent'?ic('check')+' ':''}${esc(s)}</span>`};
const RT={DAR:'Daily Activity Report',VSR:'Vessel Survey Report'};

/* ---------- toast / sheet ---------- */
let tt;
function toast(msg,icon='check'){if(icon==='check'||icon==='send'||icon==='sync')haptic();const t=$('#toast');t.innerHTML=ic(icon)+'<span>'+esc(msg)+'</span>';t.classList.toggle('top',!$('#sheet').hidden);t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}
function sheet(html,onMount){$('#toast').classList.remove('on');const s=$('#sheet');s.innerHTML=`<div class="pane" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;s.hidden=false;document.body.style.overflow='hidden';s.onclick=e=>{if(e.target===s||e.target.closest('[data-close]'))closeSheet()};onMount&&onMount(s.firstElementChild)}
function closeSheet(){const s=$('#sheet');s.hidden=true;s.innerHTML='';document.body.style.overflow='';stopRec&&stopRec()}
const sheetHead=(t,sub='')=>`<div class="sh"><div><h2>${esc(t)}</h2>${sub?`<div class="mute sm">${sub}</div>`:''}</div><button class="iconbtn" data-close aria-label="Close" style="color:var(--navy)">${ic('x')}</button></div>`;

/* ---------- dropbox simulation ---------- */
function dropboxSync(label){st.dropboxAt=new Date().toISOString();save();setTimeout(()=>toast(label||'Synced to Dropbox','sync'),400)}
const agoText=iso=>{const m=Math.round((Date.now()-new Date(iso))/60000);return m<1?'just now':m<60?m+' min ago':Math.round(m/60)+' h ago'};

/* ---------- header & tabs ---------- */
function renderTop(){
 const u=U();const n=nudges().length;
 $('#top').innerHTML=`<a class="logo" href="#today" aria-label="Manora home">${MARK()}<span>MANORA<small id="syncst" class="ss ${syncState}">${syncLabel()}</small></span></a><span class="sp"></span>
 <button class="iconbtn" id="bell" aria-label="Reminders">${ic('bell')}${n?'<span class="dot"></span>':''}</button>
 <button class="who" id="who" aria-label="Switch role"><span class="av" style="background:${u.color}">${u.initials}</span><span class="r"><b>${esc(u.name.split(' ')[0])}</b>${({director:'Director',manager:'Site Manager',field:'Field Rep'})[u.role]}</span></button>`;
 $('#who').onclick=roleSheet;$('#bell').onclick=bellSheet;
}
function renderTabs(){
 const r=route().name;
 const t=[['today','Today','home'],['projects','Projects','folder'],['reports','Reports','doc'],can.insights()?['insights','Insights','chart']:['me','My hours','clock']];
 $('#tabs').innerHTML=t.map(([h,l,i])=>h==='capture'?`<a href="#capture" class="cap" data-cap><span class="b">${ic(i)}</span><span>${l}</span></a>`:`<a href="#${h}" class="${r===h||(h==='projects'&&r==='project')||(h==='reports'&&r==='report')?'on':''}">${ic(i)}<span>${l}</span></a>`).join('');
 paintFab();
}

/* ---------- nudges ---------- */
function nudges(){
 const out=[];const now=nowHM();
 for(const o of st.objectives)if(o.day===today()&&!o.done&&(can.allProjects()||o.pid==='p1')){const late=o.due<now;const soon=!late&&minsBetween(now,o.due)<=90;if(late||soon)out.push({o,late})}
 if(new Date().getHours()>=16&&!todayReport())out.push({gen:true});
 if(can.approve())st.reports.filter(r=>r.status==='Submitted').forEach(r=>out.push({r,approve:true}));
 if(can.send())st.reports.filter(r=>r.status==='Approved').forEach(r=>out.push({r,send:true}));
 return out;
}
const minsBetween=(a,b)=>{const[x,y]=a.split(':').map(Number),[p,q]=b.split(':').map(Number);return(p*60+q)-(x*60+y)};
function bellSheet(){
 const n=nudges();
 sheet(sheetHead('Reminders','Objectives coming due and reports waiting on you')+(n.length?`<div class="card"><ul class="list">${n.map(x=>x.gen?`<li><span class="t">${ic('doc')}</span><div class="body"><b>Generate tonight's report</b><div class="xs mute">${esc(proj('p1').ref)} · end of shift</div></div><button class="btn or" data-gen style="min-height:38px;padding:0 12px">Generate</button></li>`:x.o?`<li><span class="t">${x.o.due}</span><div class="body"><b>${esc(x.o.text)}</b><div class="xs mute">${esc(proj(x.o.pid).ref)} · ${x.late?'<span style="color:var(--bad);font-weight:700">Overdue</span>':'Due soon'}</div></div><button class="btn ghost" data-done="${x.o.id}" style="min-height:38px;padding:0 12px">Done</button></li>`:`<li><span class="t">${ic('doc')}</span><div class="body"><b>${esc(RT[x.r.type])}</b><div class="xs mute">${esc(proj(x.r.pid).ref)} · ${fmtDay(x.r.day)} · ${x.approve?'Waiting for your approval':'Approved, ready to send to client'}</div></div><a class="btn ghost" href="#report-${x.r.id}" data-close style="min-height:38px;padding:0 12px">Open</a></li>`).join('')}</ul></div>`:'<div class="empty">You are all caught up.</div>')+
 `<div class="card soon"><span class="chip">Coming soon</span><h3>Live notifications</h3><p class="sm mute" style="margin:0">Push alerts to your phone when a report is submitted, a weather hold is logged or an objective is about to slip.</p></div>`,
 p=>{p.querySelectorAll('[data-gen]').forEach(b=>b.onclick=()=>{closeSheet();ACT.genTonight()});p.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{st.objectives.find(o=>o.id===b.dataset.done).done=true;touch();closeSheet();render();toast('Objective completed')})});
}
function nudgeTick(){
 const now=nowHM();
 for(const o of st.objectives){if(o.day!==today()||o.done||st.nudged[o.id])continue;if(!can.allProjects()&&o.pid!=='p1')continue;const m=minsBetween(now,o.due);if(m<=45){st.nudged[o.id]=1;save();toast((m<0?'Overdue: ':'Due '+o.due+': ')+o.text,'bell');renderTop();break}}
}

/* ---------- role switcher ---------- */
function roleSheet(){
 const perms={director:['Sees every project and office','Approves reports','Sends reports to clients and partners','Ops insights and quoting'],manager:['Sees every project','Approves reports from the field','Ops insights and quoting','Cannot send outside Manora'],field:['Sees the jobs they are assigned to','Logs activity, photos and crew','Builds and signs reports','Submits reports for approval']};
 sheet(sheetHead('Switch role','Preview how each person on the team sees the app')+Object.entries(S0.USERS).map(([k,u])=>`<button class="card" data-role="${k}" style="display:block;width:100%;text-align:left;border:${st.role===k?'2px solid var(--orange)':'2px solid transparent'};cursor:pointer">
 <div class="row"><span class="av" style="background:${u.color};width:44px;height:44px">${u.initials}</span><div style="flex:1"><b>${esc(u.name)}</b> <span class="pill-role">${S0.ROLE_LABEL[k]}</span><div class="xs mute">${esc(u.title)} · ${esc(u.office)}</div></div>${st.role===k?`<span style="color:var(--orange)">${ic('check')}</span>`:''}</div>
 <ul class="xs mute" style="margin:8px 0 0;padding-left:56px">${perms[k].map(x=>`<li>${x}</li>`).join('')}</ul></button>`).join('')+
 `<div class="btns stack" style="margin-top:6px"><button class="btn ghost" id="inst">${ic('install')} Install on your phone</button><button class="btn line" id="reset">${ic('sync')} Reset sample data</button></div>`,
 p=>{p.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{st.role=b.dataset.role;save();closeSheet();if(!can.insights()&&route().name==='insights')location.hash='#today';render();toast('Now viewing as '+U().name+' · '+S0.ROLE_LABEL[st.role],'swap')});
  p.querySelector('#reset').onclick=()=>{const r=st.role;st=seed();st.role=r;save();closeSheet();render();toast('Sample data reset')};
  p.querySelector('#inst').onclick=installSheet});
}
function installSheet(){
 sheet(sheetHead('Add to your home screen')+`<div class="card"><ol style="margin:0;padding-left:20px;line-height:1.8"><li>Open this link in <b>Safari</b> on your iPhone.</li><li>Tap the <b>Share</b> button ${ic('share','')} at the bottom of the screen.</li><li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open <b>Manora</b> from your home screen. It runs full screen like any other app.</li></ol></div><p class="sm mute">On Android, open the link in Chrome and tap <b>Install app</b>. On a laptop it works in any browser.</p>`);
 $('#sheet svg').style.cssText='width:16px;height:16px;vertical-align:-3px';
}

/* ---------- router ---------- */
function route(){const h=(location.hash||'#today').slice(1);const [name,...rest]=h.split('-');return {name:name||'today',arg:rest.join('-')}}
let ptab='overview';
function render(){
 renderTop();renderTabs();
 const r=route();const v=$('#view');
 const views={today:vToday,projects:vProjects,project:vProject,reports:vReports,report:vReport,insights:vInsights,me:vMe,capture:()=>{location.replace('#today');captureSheet();return ''}};
 v.innerHTML=`<div class="offbar" id="offline" ${syncState==='offline'?'':'hidden'}>${ic('alert')}<span>You're offline. Everything is saved on this phone and syncs when you're back.</span></div>`+(views[r.name]||vToday)(r.arg);
 bind(v);
 window.scrollTo({top:0});
}
addEventListener('hashchange',()=>{const r=route();if(r.name!=='project')ptab='overview';render()});
function bind(root){
 root.querySelectorAll('[data-act]').forEach(b=>b.onclick=e=>{e.preventDefault();ACT[b.dataset.act](b.dataset.arg,b)});
 root.querySelectorAll('input[data-obj]').forEach(c=>c.onchange=()=>{const o=st.objectives.find(x=>x.id===c.dataset.obj);o.done=c.checked;touch();haptic();c.closest('.check').classList.toggle('done',c.checked);renderTop();if(c.checked)toast('Objective completed')});
}

/* ---------- TODAY ---------- */
function liveProject(){return proj('p1')}
function crewOnSite(pid){return st.signins.filter(s=>!s.out&&dayOf(s.in)===today()&&crewById(s.cid)?.pid===pid)}
const crewById=id=>st.crew.find(c=>c.id===id);
function todayReport(){return st.reports.filter(r=>r.pid==='p1'&&r.type==='DAR'&&r.day===today()).sort((a,b)=>b.id.localeCompare(a.id))[0]}
function tonightCard(p,r){
 const n=st.logs.filter(l=>l.pid===p.id&&dayOf(l.t)===today()).length,ph=st.photos.filter(x=>x.pid===p.id&&dayOf(x.t)===today()).length,cr=st.signins.filter(s=>crewById(s.cid)?.pid===p.id&&dayOf(s.in)===today()).length;
 const stats=`${n} log entr${n===1?'y':'ies'} · ${ph} photo${ph===1?'':'s'} · ${cr} crew`;
 const late=new Date().getHours()>=16;
 let t,sub,btn,act='',href='',tone='';
 if(!r){t=late?'End of shift? Generate tonight\'s report':'Tonight\'s report is building itself';sub=late?`Everything from today is ready to go in: ${stats}.`:`So far today: ${stats}. Generate it whenever you're ready.`;btn=`${ic('doc')} ${late?'Generate report':'Preview report'}`;act='genTonight';tone=late?'go':''}
 else{href='#report-'+r.id;
  if(r.status==='Draft'){t='Tonight\'s report is drafted';sub=r.signed?'Signed. '+(can.approve()?'Approve it, then send.':'Submit it for approval.'):'Review it, add remarks and sign.';btn=`${ic('pen')} Review & sign`;tone='go'}
  else if(r.status==='Submitted'){t=can.approve()?'Report ready to review':'Report submitted';sub=can.approve()?`From ${esc(userById(r.by).name)}. Check it and approve.`:'Waiting for a Site Manager or Director to approve.';btn=can.approve()?`${ic('check')} Review`:`${ic('doc')} Open`;tone=can.approve()?'go':''}
  else if(r.status==='Approved'){t=can.send()?'Report ready to send':'Report approved';sub=can.send()?`Approved. Send it to ${esc(p.client)}.`:'Ben will send it to the client.';btn=can.send()?`${ic('send')} Review & send`:`${ic('doc')} Open`;tone=can.send()?'go':''}
  else{t='Tonight\'s report is sent';sub=`Sent to ${esc(r.sentTo)} at ${hm(r.sentAt||'T00:00')} and filed in Dropbox.`;btn=`${ic('doc')} Open`;tone='done'}}
 return `<div class="tonight ${tone}"><div class="tn-ic">${ic(tone==='done'?'check':'doc')}</div><div class="tn-b"><b>${t}</b><div class="sm">${sub}</div></div>${href?`<a class="btn ${tone==='go'?'or':'ghost'}" href="${href}">${btn}</a>`:`<button class="btn ${tone==='go'?'or':'ghost'}" data-act="${act}">${btn}</button>`}</div>`;
}
function byPiece(list,p){const order=[...p.cargo.map(c=>c.id),''];const g={};list.forEach(x=>(g[x.piece||'']??=[]).push(x));return order.filter(k=>g[k]).map(k=>({k,label:k?k+' · '+(p.cargo.find(c=>c.id===k)?.desc||''):'General / site',items:g[k]}))}
let phGroup=true;
function msRow(p,c,i){const k=msLast(c);const t=k>=0?c.ms[MS[k][0]]:'';
 return `<li class="msr"><div class="body"><div class="row sb" style="gap:8px"><b>${esc(c.id)} <span class="xs mute" style="font-weight:500">${esc(c.desc)} · ${c.wt} t</span></b><button class="chip ${k>=MS.findIndex(m=>m[0]===phaseKey(p))?'ok':''}" style="border:0;cursor:pointer" data-act="cargoStatus" data-arg="${p.id}:${i}">${esc(c.status)}</button></div>
 <div class="msbar" aria-label="${k+1} of ${MS.length} milestones">${MS.map((m,j)=>`<i class="${j<=k?'on':''}" title="${esc(m[1])}"></i>`).join('')}</div><div class="xs mute">${t?esc(MS[k][1])+' · '+fmtDay(dayOf(t))+' '+hm(t):'Not started'}</div></div></li>`}
const dm=iso=>parseLocal(iso.slice(0,10)).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
function tripsCard(p){const done=p.trips.filter(t=>t.done).length;
 return `<div class="card"><div class="row sb"><h3 style="margin:0">Trips · ${done} of ${p.tripsTotal} complete</h3><span class="chip">${esc(p.phase)}</span></div><div class="bar" style="margin:10px 0 6px"><i style="width:${Math.round(done/p.tripsTotal*100)}%"></i></div>
 <ul class="list">${[...p.trips].reverse().map(t=>`<li><span class="t" style="width:auto;min-width:54px">Trip ${t.no}</span><div class="body"><b>${t.done?'Delivered':t.dep?'Under way':'At load port'} · ${t.pcs} pieces</b><div class="xs mute">${[t.loadArr&&'At load port '+dm(t.loadArr),t.dep&&'departed '+dm(t.dep),t.arr&&'arrived '+dm(t.arr),t.done&&'handed over '+dm(t.done)].filter(Boolean).join(' · ')}</div></div></li>`).join('')}</ul></div>`}
function vToday(){
 const u=U(),p=liveProject(),v=vessel(p.vessel);
 const logs=st.logs.filter(l=>l.pid===p.id&&dayOf(l.t)===today()).sort((a,b)=>b.t.localeCompare(a.t));
 const lifts=hasMs(p)?p.cargo.filter(c=>c.ms&&c.ms[phaseKey(p)]).length:st.logs.filter(l=>l.pid===p.id&&/set down|landed/i.test(l.text)).length;
 const objs=st.objectives.filter(o=>o.day===today()&&(can.allProjects()||o.pid==='p1'));
 const open=objs.filter(o=>!o.done).length;
 const n=nudges();const late=n.filter(x=>x.o&&x.late);
 const hr=new Date().getHours();const greet=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
 const tr=todayReport();
 const pend=st.reports.filter(r=>r!==tr&&((can.approve()&&r.status==='Submitted')||(can.send()&&r.status==='Approved')));
 return `
 <p class="mute sm" style="margin:0 0 4px">${fmtLong(today())}</p>
 <h1 style="margin-bottom:14px">${greet}, ${esc(u.name.split(' ')[0])}</h1>
 ${late.length?`<div class="nudge">${ic('alert')}<div style="flex:1"><b>${late.length} objective${late.length>1?'s':''} past due</b><div class="sm">${esc(late[0].o.text)} · due ${late[0].o.due}</div></div><button class="btn ghost" data-act="bell" style="min-height:38px;padding:0 12px">View</button></div>`:''}
 ${pend.length?`<a class="nudge" href="#report-${pend[0].id}" style="text-decoration:none;color:inherit;background:#eef4fb;border-color:#bcd3ea">${ic('doc')}<div style="flex:1"><b>${pend.length} report${pend.length>1?'s':''} waiting on you</b><div class="sm">${esc(RT[pend[0].type])} · ${esc(proj(pend[0].pid).ref)} · ${pend[0].status==='Submitted'?'needs approval':'ready to send'}</div></div>${ic('chev')}</a>`:''}
 <a class="hero" href="#project-p1" style="display:block;text-decoration:none;background-image:linear-gradient(180deg,rgba(14,58,102,.55),rgba(14,58,102,.9)),url(photos/p1-ac-lift.jpg);background-position:center 30%">
  <div class="row sb"><span class="chip dark">● Live job</span><span class="mute xs">${esc(p.ref)}</span></div>
  <h2 style="margin-top:10px;font-size:26px">${esc(p.name)}</h2>
  <div class="mute sm">${p.trip?`Trip ${p.trip} of ${p.tripsTotal} · ${esc(p.phase)} · `:''}${esc(v.name)} · ${esc(p.berth)}, ${esc(p.port)}</div>
  <div class="kpis"><div class="kpi"><b>${crewOnSite(p.id).length}</b><span>Crew on site</span></div><div class="kpi"><b>${lifts}/${p.cargo.length}</b><span>${hasMs(p)?'Pieces '+phaseWord(p):'Pieces ashore'}</span></div><div class="kpi"><b>${open}</b><span>To-dos open</span></div></div>
 </a>
 ${tonightCard(p,tr)}
 <div class="quick" style="margin-bottom:14px">
  <button data-act="logEntry">${ic('pen')}Log entry</button><button data-act="photo">${ic('camera')}Photo</button><button data-act="voice">${ic('mic')}Voice note</button><button data-act="scan">${ic('scan')}Scan notes</button>
 </div>
 <div class="grid2">
 <div class="card"><div class="row sb"><h3 style="margin:0">Today's objectives</h3><button class="btn ghost" data-act="addObj" style="min-height:36px;padding:0 12px">${ic('plus')} Add</button></div>
  <div style="margin-top:6px">${objs.map(objRow).join('')||'<div class="empty">No objectives set for today.</div>'}</div></div>
 <div class="card"><div class="row sb"><h3 style="margin:0">Field log · today</h3><a href="#project-p1" data-act="gotoLog" class="sm">See all</a></div>
  <ul class="list" style="margin-top:6px">${logs.slice(0,6).map(logRow).join('')||'<li class="empty">Nothing logged yet today.</li>'}</ul></div>
 </div>
 ${can.allProjects()?`<div class="card"><h3>Across Manora</h3><ul class="list">${st.projects.filter(x=>x.id!=='p1').map(x=>`<li><span class="t" style="width:auto">${ic('folder')}</span><div class="body"><a href="#project-${x.id}" style="color:inherit;text-decoration:none"><b>${esc(x.name)}</b></a><div class="xs mute">${esc(x.ref)} · ${esc(x.port)} · ${esc(x.office)}</div></div>${statusChip(x.status)}</li>`).join('')}</ul></div>`:''}
 <div class="sync">${dbx} Dropbox · all project files synced ${agoText(st.dropboxAt)}</div>`;
}
const objRow=o=>{const late=!o.done&&o.day===today()&&o.due<nowHM();return `<label class="check ${o.done?'done':''}"><input type="checkbox" data-obj="${o.id}" ${o.done?'checked':''}><span style="flex:1"><span class="lbl">${esc(o.text)}</span><span class="xs mute" style="display:block">Due ${o.due}${can.allProjects()?' · '+esc(proj(o.pid).ref):''} ${late?'<span class="chip bad" style="margin-left:4px">Overdue</span>':''}</span></span></label>`};
const KIND_IC={Lift:'box',Weather:'wind',Crew:'users',Vessel:'ship',Survey:'check',Lashing:'lock',General:'pen',Photo:'camera'};
const logRow=l=>`<li class="${fresh.has(l.id)?'fresh':''}"><span class="t">${hm(l.t)}</span><div class="body"><span class="tag">${esc(l.kind)}${l.piece?' · '+esc(l.piece):''}</span><div>${esc(l.text)}</div>${l.src?`<div class="xs mute">From ${esc(l.src)}</div>`:''}</div></li>`;

/* ---------- PROJECTS ---------- */
let pfilter='Active';
function vProjects(){
 const ps=myProjects().filter(p=>pfilter==='All'||(pfilter==='Active'?p.status!=='Completed':p.status==='Completed'));
 return `<h1 style="margin-bottom:12px">Projects</h1>
 <div class="seg">${['Active','Completed','All'].map(f=>`<button class="${pfilter===f?'on':''}" data-act="pfilter" data-arg="${f}">${f}</button>`).join('')}</div>
 ${ps.map(p=>{const v=vessel(p.vessel);return `<a class="card proj" href="#project-${p.id}"><div class="top"><div><div class="ref">${esc(p.ref)} · ${esc(p.type.toUpperCase())}</div><h2 style="margin-top:4px">${esc(p.name)}</h2></div>${statusChip(p.status)}</div>
 <dl class="meta"><div><dt>Client</dt><dd>${esc(p.client)}</dd></div><div><dt>Vessel</dt><dd>${esc(v.name)}</dd></div><div><dt>Port</dt><dd>${esc(p.port)}</dd></div><div><dt>Dates</dt><dd>${fmtShort(p.start).slice(0,6)} – ${fmtShort(p.end).slice(0,6)}</dd></div></dl>
 <div class="bar"><i style="width:${p.progress}%"></i></div></a>`}).join('')||'<div class="empty">No projects here.</div>'}
 ${can.allProjects()?`<button class="btn line block" data-act="newProject">${ic('plus')} New project</button>`:''}`;
}
function vProject(id){
 const p=proj(id);if(!p)return '<div class="empty">Project not found.</div>';
 const v=vessel(p.vessel);
 const tabs=[['overview','Overview'],['log','Log'],['photos','Photos'],['crew','Crew'],['reports','Reports'],['files','Files']];
 let body='';
 if(ptab==='overview'){
  body=`<div class="grid2"><div class="card"><h3>Job details</h3><dl class="meta">
   <div><dt>Client</dt><dd>${esc(p.client)}</dd></div><div><dt>Client contact</dt><dd>${esc(p.clientContact)}</dd></div>
   <div><dt>Port</dt><dd>${esc(p.port)}</dd></div><div><dt>Berth</dt><dd>${esc(p.berth)}</dd></div>
   <div><dt>From</dt><dd>${esc(p.from)}</dd></div><div><dt>To</dt><dd>${esc(p.to)}</dd></div>
   <div><dt>Start</dt><dd>${fmtShort(p.start)}</dd></div><div><dt>End</dt><dd>${fmtShort(p.end)}</dd></div>
   <div><dt>Lead</dt><dd>${esc(userById(p.lead).name)}</dd></div><div><dt>Office</dt><dd>${esc(p.office)}</dd></div>${p.po?`<div><dt>Client PO</dt><dd>${esc(p.po)}</dd></div><div><dt>Contract</dt><dd>${esc(p.contract)}</dd></div>`:''}${p.tug?`<div><dt>Tug</dt><dd>${esc(p.tug)}</dd></div>`:''}</dl></div>
   <div class="card"><div class="row sb"><h3 style="margin:0">${esc(v.name)}</h3><button class="btn ghost" data-act="vesselPick" data-arg="${p.id}" style="min-height:36px;padding:0 12px">Change</button></div><div class="xs mute" style="margin:2px 0 8px">${esc(v.type)}${v.imo&&v.imo!=='—'?' · IMO '+esc(v.imo):''} · ${esc(v.flag)}</div>
   <dl class="meta"><div><dt>Built</dt><dd>${v.built}</dd></div><div><dt>LOA</dt><dd>${esc(v.loa)}</dd></div><div><dt>Beam</dt><dd>${esc(v.beam)}</dd></div><div><dt>Draft</dt><dd>${esc(v.draft)}</dd></div><div><dt>DWT</dt><dd>${esc(v.dwt)}</dd></div><div><dt>Gear</dt><dd>${esc(v.cranes)}</dd></div><div><dt>Master</dt><dd>${esc(v.master)}</dd></div><div><dt>Deck</dt><dd>${esc(v.deck)}</dd></div></dl></div></div>
   <div class="card"><h3>Cargo${p.trip?' · trip '+p.trip:''} · ${p.cargo.length} pieces · ${p.cargo.reduce((a,c)=>a+c.wt,0).toLocaleString('en-US')} t</h3><ul class="list">${p.cargo.map((c,i)=>hasMs(p)?msRow(p,c,i):`<li><span class="t" style="width:64px;font-size:14px">${esc(c.id)}</span><div class="body"><b>${esc(c.desc)}</b><div class="xs mute">${esc(c.dims)} · ${c.wt} t</div></div><button class="chip ${/Discharged|Shipped|Delivered/.test(c.status)?'ok':''}" style="border:0;cursor:pointer" data-act="cargoStatus" data-arg="${p.id}:${i}">${esc(c.status)}</button></li>`).join('')}</ul>${hasMs(p)?'<p class="xs mute" style="margin:8px 0 0">Milestones fill in from the field log. Tap a status to record the next milestone now.</p>':''}</div>${hasMs(p)?tripsCard(p):''}
   <div class="card"><h3>Objectives · today</h3>${st.objectives.filter(o=>o.pid===p.id&&o.day===today()).map(objRow).join('')||'<div class="mute sm">None set for today.</div>'}</div>`;
 }
 if(ptab==='log'){
  const days={};st.logs.filter(l=>l.pid===p.id).sort((a,b)=>b.t.localeCompare(a.t)).forEach(l=>(days[dayOf(l.t)]??=[]).push(l));
  body=`<div class="btns" style="margin-bottom:14px"><button class="btn or" data-act="logEntry">${ic('pen')} Add entry</button><button class="btn line" data-act="voice">${ic('mic')} Voice</button><button class="btn line" data-act="scan">${ic('scan')} Scan notes</button></div>
  ${Object.entries(days).map(([d,ls])=>`<div class="card"><div class="row sb"><h3 style="margin:0">${fmtDay(d)}</h3><span class="xs mute">${ls.length} entries</span></div><ul class="list" style="margin-top:6px">${ls.map(logRow).join('')}</ul></div>`).join('')||'<div class="empty">No log entries yet.</div>'}
  <button class="btn line block" data-act="xlsProject" data-arg="${p.id}">${ic('table')} Export log to Excel</button>`;
 }
 if(ptab==='photos'){
  const ph=st.photos.filter(x=>x.pid===p.id).sort((a,b)=>b.t.localeCompare(a.t));
  const fig=x=>`<figure><img src="${photoSrc(x)}" alt="${esc(x.cap)}" loading="lazy"><figcaption>${hm(x.t)} · ${esc(x.cap)}</figcaption></figure>`;
  const groups=phGroup?byPiece(ph,p):[{k:'all',label:'All photos, newest first',items:ph}];
  body=`<button class="btn or block" data-act="photo" style="margin-bottom:14px">${ic('camera')} Take or add photos</button>
  <div class="seg" style="margin-bottom:10px"><button class="${phGroup?'on':''}" data-act="phGroup" data-arg="1">By piece</button><button class="${phGroup?'':'on'}" data-act="phGroup" data-arg="0">By time</button></div>
  ${groups.map(g=>`<div class="card"><div class="row sb" style="margin-bottom:10px"><h3 style="margin:0">${esc(g.label)}</h3><span class="chip">${g.items.length}</span></div><div class="photos">${g.items.map(fig).join('')}</div></div>`).join('')||'<div class="empty">No photos yet.</div>'}
  <p class="xs mute" style="margin:0 0 14px">Photos are tagged by piece and time. Reports group them the same way.</p>`;
 }
 if(ptab==='crew'){
  const on=crewOnSite(p.id);
  const hrs=crewHours(p.id);
  body=`<div class="btns" style="margin-bottom:14px"><button class="btn or" data-act="signIn" data-arg="${p.id}">${ic('users')} Sign crew in</button><button class="btn line" data-act="xlsCrew" data-arg="${p.id}">${ic('table')} Hours to Excel</button></div>
  <div class="card"><h3>On site now · ${on.length}</h3><ul class="list">${on.map(s=>{const c=crewById(s.cid);return `<li><span class="t">${hm(s.in)}</span><div class="body"><b>${esc(c.name)}</b><div class="xs mute">${esc(c.role)} · ${esc(c.company)}</div><div class="xs" style="color:var(--ok)">${ic('check','').replace('<svg','<svg style="width:13px;height:13px;vertical-align:-2px"')} Safety briefing acknowledged</div></div><button class="btn ghost" data-act="signOut" data-arg="${s.id}" style="min-height:38px;padding:0 12px">Sign out</button></li>`}).join('')||'<li class="empty">Nobody signed in.</li>'}</ul></div>
  <div class="card"><h3>Hours</h3><div class="scroll"><table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr><th style="text-align:left;padding:6px 4px">Name</th>${hrs.days.map(d=>`<th style="text-align:right;padding:6px 4px">${fmtDay(d)}</th>`).join('')}<th style="text-align:right;padding:6px 4px">Total</th></tr></thead><tbody>${hrs.rows.map(r=>`<tr style="border-top:1px solid var(--line)"><td style="padding:6px 4px">${esc(r.name)}<div class="xs mute">${esc(r.role)}</div></td>${hrs.days.map(d=>`<td style="text-align:right;padding:6px 4px">${r[d]!=null?r[d].toFixed(1):'–'}</td>`).join('')}<td style="text-align:right;padding:6px 4px;font-weight:700">${r.total.toFixed(1)}</td></tr>`).join('')}</tbody></table></div><p class="xs mute" style="margin:8px 0 0">Open shifts count up to now.</p></div>`;
 }
 if(ptab==='reports'){
  const rs=st.reports.filter(r=>r.pid===p.id).sort((a,b)=>b.day.localeCompare(a.day));
  body=`<button class="btn or block" data-act="newReport" data-arg="${p.id}" style="margin-bottom:14px">${ic('doc')} Build a report</button>${rs.map(reportCard).join('')||'<div class="empty">No reports yet.</div>'}`;
 }
 if(ptab==='files'){
  const rs=st.reports.filter(r=>r.pid===p.id&&r.status!=='Draft');const ph=st.photos.filter(x=>x.pid===p.id);
  const days=[...new Set(st.logs.filter(l=>l.pid===p.id).map(l=>dayOf(l.t)))].sort().reverse();
  body=`<div class="card"><div class="row">${dbx.replace('<svg','<svg style="width:34px;height:34px"')}<div style="flex:1"><b>Dropbox</b><div class="xs mute">${esc(p.dropbox)}</div></div></div><div class="sync" style="margin-top:10px" id="syncline">${ic('check')} Up to date · synced ${agoText(st.dropboxAt)}</div><button class="btn line block" style="margin-top:10px" data-act="syncNow">${ic('sync')} Sync now</button></div>
  <div class="card"><h3>${ic('folder','').replace('<svg','<svg style="width:18px;height:18px;vertical-align:-3px;color:#0061fe"')} Reports</h3><ul class="list">${rs.map(r=>`<li><span class="t" style="width:auto">${ic('doc')}</span><div class="body"><b>${esc(p.ref)}_${r.type}_${r.day}.pdf</b><div class="xs mute">${esc(r.status)} · ${esc(userById(r.by).name)}</div></div></li>`).join('')||'<li class="mute sm">No reports filed yet.</li>'}</ul></div>
  <div class="card"><h3>${ic('folder','').replace('<svg','<svg style="width:18px;height:18px;vertical-align:-3px;color:#0061fe"')} Photos</h3><ul class="list">${days.map(d=>`<li><span class="t" style="width:auto">${ic('folder')}</span><div class="body"><b>${d}</b><div class="xs mute">${ph.filter(x=>dayOf(x.t)===d).length} photos</div></div></li>`).join('')}</ul></div>
  <div class="card"><h3>${ic('folder','').replace('<svg','<svg style="width:18px;height:18px;vertical-align:-3px;color:#0061fe"')} Logs</h3><ul class="list"><li><span class="t" style="width:auto">${ic('table')}</span><div class="body"><b>${esc(p.ref)}_field-log.xlsx</b><div class="xs mute">Updated with every entry</div></div></li></ul></div>`;
 }
 return `<a href="#projects" class="sm" style="display:inline-flex;align-items:center;gap:4px;text-decoration:none;margin-bottom:8px">${ic('back','').replace('<svg','<svg style="width:16px;height:16px"')} Projects</a>
 <div class="row sb" style="align-items:flex-start"><div><div class="ref mute" style="font:600 13px var(--cond);letter-spacing:.06em">${esc(p.ref)} · ${esc(p.type.toUpperCase())}</div><h1 style="margin:4px 0 4px">${esc(p.name)}</h1><div class="mute sm">${esc(v.name)} · ${esc(p.port)}</div></div>${statusChip(p.status)}</div>
 <div class="seg" style="margin-top:14px">${tabs.map(([k,l])=>`<button class="${ptab===k?'on':''}" data-act="ptab" data-arg="${k}">${l}</button>`).join('')}</div>${body}`;
}
function crewHours(pid){
 const ss=st.signins.filter(s=>crewById(s.cid)?.pid===pid);
 const days=[...new Set(ss.map(s=>dayOf(s.in)))].sort().reverse().slice(0,3).reverse();
 const rows={};
 for(const s of ss){const c=crewById(s.cid);const d=dayOf(s.in);if(!days.includes(d))continue;const end=s.out?parseLocal(s.out):new Date();const h=Math.max(0,(end-parseLocal(s.in))/36e5);(rows[c.id]??={name:c.name,role:c.role,company:c.company,total:0});rows[c.id][d]=(rows[c.id][d]||0)+h;rows[c.id].total+=h}
 return {days,rows:Object.values(rows)};
}
const reportCard=r=>{const p=proj(r.pid);return `<a class="card proj" href="#report-${r.id}"><div class="top"><div><div class="ref">${esc(p.ref)} · ${fmtDay(r.day).toUpperCase()}</div><h3 style="margin-top:4px">${esc(RT[r.type])}</h3><div class="xs mute">${esc(p.name)} · by ${esc(userById(r.by).name)}</div></div>${statusChip(r.status)}</div>${r.status==='Sent'?`<div class="sync" style="margin-top:8px">${dbx} Sent to ${esc(r.sentTo)} · filed in Dropbox</div>`:''}</a>`};

/* ---------- REPORTS ---------- */
function vReports(){
 const vis=st.reports.filter(r=>can.allProjects()||r.pid==='p1');
 const g=[['Needs your approval',r=>r.status==='Submitted'&&can.approve()],['Ready to send',r=>r.status==='Approved'],['Drafts',r=>r.status==='Draft'],['Submitted',r=>r.status==='Submitted'&&!can.approve()],['Sent',r=>r.status==='Sent']];
 return `<h1 style="margin-bottom:12px">Reports</h1>
 <div class="btns" style="margin-bottom:16px"><button class="btn or" data-act="newReport" data-arg="p1">${ic('doc')} Daily Report</button><button class="btn line" data-act="newReport" data-arg="p1:VSR">${ic('ship')} Vessel Survey</button></div>
 ${g.map(([t,f])=>{const rs=vis.filter(f).sort((a,b)=>b.day.localeCompare(a.day));return rs.length?`<h3 class="mute" style="margin:6px 0 8px;font-size:15px">${t}</h3>${rs.map(reportCard).join('')}`:''}).join('')}
 <div class="card soon" style="margin-top:8px"><span class="chip">Coming soon</span><h3>More report templates</h3><p class="sm mute" style="margin:0">Site visit / project planning report, Statement of Facts and Manora's own templates, built from the examples you send.</p></div>`;
}

const SURVEY_ITEMS=[['Hatch covers & coamings','Satisfactory',''],['Tank top / deck condition','Satisfactory','Dunnage laid as per plan'],['Lashing points & D-rings','Satisfactory','Certificates sighted'],['Cargo gear certificates','Satisfactory','Cranes 1 & 2 valid'],['Stability booklet & lifting plan','Satisfactory','Rev. C on board'],['Cargo condition on arrival','Satisfactory','No visible damage'],['Seafastening welds','Noted','Removed by shore welders, ground flush']];
function newReport(pid,type){
 const id=uid('r');const r={id,pid,type,day:today(),status:'Draft',by:U().id,preparedAt:nowLocal(),remarks:type==='DAR'?'':'Vessel found in good order and fit to receive / discharge the intended cargo.',survey:type==='VSR'?structuredClone(SURVEY_ITEMS):null,signed:null,photos:null};
 if(type==='DAR'){const prev=st.reports.filter(x=>x.pid===pid&&x.type==='DAR'&&x.shift).sort((a,b)=>b.day.localeCompare(a.day))[0];if(prev)r.shift={start:'',end:'',fwd:prev.shift.fwd,aft:prev.shift.aft,gangs:prev.shift.gangs}}
 st.reports.push(r);touch();return r;
}
function reportData(r){
 const p=proj(r.pid),v=vessel(p.vessel);
 const logs=st.logs.filter(l=>l.pid===p.id&&dayOf(l.t)===r.day).sort((a,b)=>a.t.localeCompare(b.t));
 const photos=st.photos.filter(x=>x.pid===p.id&&dayOf(x.t)===r.day).sort((a,b)=>a.t.localeCompare(b.t));
 const allPh=photos.length?photos:st.photos.filter(x=>x.pid===p.id).slice(0,6);
 const ss=st.signins.filter(s=>crewById(s.cid)?.pid===p.id&&dayOf(s.in)===r.day);
 const crew=ss.map(s=>{const c=crewById(s.cid);const end=s.out?parseLocal(s.out):(r.day===today()?new Date():parseLocal(r.day+'T18:00'));return {name:c.name,role:c.role,company:c.company,in:hm(s.in),out:s.out?hm(s.out):'on site',h:Math.max(0,(end-parseLocal(s.in))/36e5)}});
 const lifts=logs.filter(l=>/set down|landed/i.test(l.text));
 // weather holds
 let hold=0;let hs=null;for(const l of logs){if(/weather hold —|weather hold -|wind picking/i.test(l.text)&&!/lifted|resumed/i.test(l.text))hs=parseLocal(l.t);if(hs&&/lifted|resumed/i.test(l.text)){hold+=(parseLocal(l.t)-hs)/6e4;hs=null}}
 const mh=crew.reduce((a,c)=>a+c.h,0);
 const sum=[];
 const landedP=[...new Set(lifts.map(l=>l.piece).filter(Boolean))];
 if(lifts.length)sum.push(`${landedP.length||lifts.length} piece${(landedP.length||lifts.length)>1?'s':''} ${hasMs(p)?phaseWord(p):'landed'} (${landedP.join(', ')||'see log'})`);
 if(hold)sum.push(`weather downtime ${Math.floor(hold/60)}h ${pad(Math.round(hold%60))}m`);
 sum.push(`${crew.length} crew on site, ${mh.toFixed(1)} man-hours`);
 sum.push(`${logs.length} log entries, ${photos.length} photos`);
 // shift header
 const tms=[...logs.map(l=>hm(l.t)),...ss.map(s=>hm(s.in))].sort(),outs=[...logs.map(l=>hm(l.t)),...ss.filter(s=>s.out).map(s=>hm(s.out))].sort();
 const sh={start:tms[0]||'',end:r.day<today()?(outs[outs.length-1]||''):'',fwd:'',aft:'',gangs:''};for(const [k,x] of Object.entries(r.shift||{}))if(x)sh[k]=x;
 // operational totals by cargo type (as of the report day)
 let totals=null,cargo=p.cargo.map(c=>({id:c.id,desc:c.desc,dims:c.dims,wt:c.wt,status:c.status,at:''}));
 if(hasMs(p)){const key=phaseKey(p);const types=[...new Set(p.cargo.map(c=>c.type||'Other'))];
  totals=types.map(t=>{const cs=p.cargo.filter(c=>(c.type||'Other')===t);const at=c=>c.ms&&c.ms[key]?dayOf(c.ms[key]):null;const prev=cs.filter(c=>at(c)&&at(c)<r.day).length,now=cs.filter(c=>at(c)===r.day).length;return {type:t,planned:cs.length,shift:now,prev,remaining:cs.length-prev-now}});
  cargo=p.cargo.map(c=>{const k=msLast(c,r.day);const t=k>=0?c.ms[MS[k][0]]:'';return {id:c.id,desc:c.desc,dims:c.dims,wt:c.wt,status:k>=0?MS[k][1]:'Planned',at:t?(dayOf(t)===r.day?hm(t):fmtShort(dayOf(t)).slice(0,6)+' '+hm(t)):''}})}
 const scope=r.scope??autoScope(p,r.day);
 return {p,v,logs,photos:(r.photos?st.photos.filter(x=>r.photos.includes(x.id)):allPh).slice(0,9),crew,summary:sum.join(' · '),mh,shift:sh,totals,cargo,scope};
}
const vesselLine=(p,v)=>`${v.name} (${v.type}${v.imo&&v.imo!=='—'?', IMO '+v.imo:''})${p.tug?' · '+p.tug:''}`;
function autoScope(p,day){
 if(!hasMs(p))return '';const key=phaseKey(p);const verb=p.phase==='Discharge'?'Discharge':'Load';
 const left=p.cargo.filter(c=>!(c.ms&&c.ms[key]&&dayOf(c.ms[key])<=day));const unl=p.cargo.filter(c=>c.ms&&c.ms[key]&&dayOf(c.ms[key])<=day&&!(c.ms.lashed&&dayOf(c.ms.lashed)<=day));
 const out=[];if(unl.length&&p.phase!=='Discharge')out.push('Lash '+unl.map(c=>c.id).join(', '));
 if(left.length)out.push(verb+' '+left.map(c=>c.id+(c.type==='EWP'&&p.phase!=='Discharge'?' (RoRo)':'')).join(', '));
 if(!left.length&&p.phase!=='Discharge')out.push('Lash all pieces and complete final lashing check');
 out.push(left.length>2?'Continue load-out per lifting plan':'Go/no-go meeting with tug master for departure to '+p.to);
 return out.join('. ')+'.'}
function paperHTML(r){
 const d=reportData(r),{p,v}=d;
 const sigCell=(img,name,role)=>`<div><div class="sl">${img?`<img src="${img}" alt="Signature">`:''}</div><b>${esc(name||'')}</b><span>${role}</span></div>`;
 const sigBlock=`<div class="sig">${sigCell(r.signed?.img,r.signed?.name,'For Manora Logistics')}${sigCell(r.signed?.wimg,r.signed?.witness,p.tug?'Witnessed by (tug master)':'Witnessed by (vessel)')}</div>`;
 const head=`<div class="ph"><div class="logo">${MARK()}<span>MANORA<small>LOGISTICS</small></span></div><div class="dt">${esc(RT[r.type].toUpperCase())}<small>${esc(p.ref)} · ${fmtShort(r.day)}</small></div></div><div class="stripe"></div>`;
 const projKV=`<h4>PROJECT</h4><table class="kv"><tr><td>Project</td><td>${esc(p.name)}</td></tr><tr><td>Client</td><td>${esc(p.client)}</td></tr><tr><td>Location</td><td>${esc(p.berth)}, ${esc(p.port)}</td></tr><tr><td>${p.tug?'Barge / tug':'Vessel'}</td><td>${esc(vesselLine(p,v))}</td></tr>${p.po?`<tr><td>Client PO / contract</td><td>${esc(p.po)} · ${esc(p.contract)}</td></tr>`:''}<tr><td>Prepared by</td><td>${esc(userById(r.by).name)}</td></tr><tr><td>Prepared</td><td>${esc(stamp(r.preparedAt||r.sentAt))}</td></tr>${r.signed?.at?`<tr><td>Signed</td><td>${esc(stamp(r.signed.at))}</td></tr>`:''}</table>`;
 let body='';
 if(r.type==='DAR'){
  const sh=d.shift;
  body=`${projKV}<h4>SHIFT</h4><table class="kv">${p.trip?`<tr><td>Trip / voyage</td><td>Trip ${p.trip} of ${p.tripsTotal} · ${esc(p.phase)}</td></tr>`:''}<tr><td>Shift</td><td>${esc(sh.start||'—')} – ${esc(sh.end||'ongoing')}</td></tr><tr><td>Draft (fwd / aft)</td><td>${sh.fwd?esc(sh.fwd)+' m / '+esc(sh.aft||'—')+' m':'—'}</td></tr><tr><td>Gangs</td><td>${esc(sh.gangs||'—')}</td></tr></table><h4>SUMMARY</h4><p style="margin:0">${esc(d.summary)}</p>
  ${d.totals?`<h4>OPERATIONAL TOTALS</h4><table class="tot"><tr><th>Cargo type</th><th>Planned</th><th>This shift</th><th>Previous</th><th>Remaining</th></tr>${d.totals.map(t=>`<tr><td>${esc(t.type)}</td><td>${t.planned}</td><td><b>${t.shift}</b></td><td>${t.prev}</td><td>${t.remaining}</td></tr>`).join('')}</table>`:''}
  <h4>ACTIVITY LOG</h4><table class="nw"><tr><th style="width:52px">Time</th><th>Activity</th></tr>${d.logs.map(l=>`<tr><td><b>${hm(l.t)}</b></td><td>${esc(l.text)}</td></tr>`).join('')||'<tr><td colspan=2>No entries.</td></tr>'}</table>
  <h4>CARGO STATUS</h4><table class="nw cs"><tr><th>Piece</th><th>Description</th><th>Weight</th><th>Status</th></tr>${d.cargo.map(c=>`<tr><td>${esc(c.id)}</td><td>${esc(c.desc)}</td><td>${c.wt} t</td><td>${esc(c.status)}${c.at?`<small>${esc(c.at)}</small>`:''}</td></tr>`).join('')}</table>
  <h4>PERSONNEL</h4><table class="pers"><tr><th>Name</th><th>Role</th><th>Company</th><th>In</th><th>Out</th><th>Hrs</th></tr>${d.crew.map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.role)}</td><td>${esc(c.company||'')}</td><td class="n">${c.in}</td><td class="n">${c.out}</td><td>${c.h.toFixed(1)}</td></tr>`).join('')||'<tr><td colspan=6>No sign-ins.</td></tr>'}</table>`;
 }else{
  body=`${projKV}<h4>VESSEL PARTICULARS</h4><table class="kv">${[['Name',v.name],['Type',v.type],['IMO',v.imo],['Flag',v.flag],['Built',v.built],['LOA / Beam',v.loa+' / '+v.beam],['Draft',v.draft],['DWT',v.dwt],['Cargo gear',v.cranes],['Master',v.master]].map(([k,x])=>`<tr><td>${k}</td><td>${esc(x)}</td></tr>`).join('')}</table>
  <h4>SURVEY FINDINGS</h4><table><tr><th>Item</th><th>Condition</th><th>Remarks</th></tr>${(r.survey||SURVEY_ITEMS).map(([a,b,c])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</table>`;
 }
 body+=`<h4>PHOTOS</h4>${byPiece(d.photos,p).map(g=>`<div class="pgh">${esc(g.label)}</div><div class="pg">${g.items.map(x=>`<figure><img src="${photoSrc(x)}" alt=""><figcaption>${hm(x.t)} · ${esc(x.cap)}</figcaption></figure>`).join('')}</div>`).join('')}
 ${r.type==='DAR'&&d.scope?`<h4>SCOPE FOR TOMORROW</h4><p style="margin:0;white-space:pre-wrap">${esc(d.scope)}</p>`:''}<h4>REMARKS</h4><p style="margin:0;white-space:pre-wrap">${esc(r.remarks||'No further remarks.')}</p><h4>SIGN-OFF</h4>${sigBlock}`;
 return `<div class="paper">${head}<div class="pb">${body}</div><div class="pf"><span>${S0.OFFICES.map(o=>esc(o.name+' · '+o.city)).join('  |  ')}</span><span>Logistics Made Easy.</span></div></div>`;
}
function vReport(id){
 const r=st.reports.find(x=>x.id===id);if(!r)return '<div class="empty">Report not found.</div>';
 const p=proj(r.pid);
 let actions='';
 if(r.status==='Draft')actions=`<div class="btns"><button class="btn line" data-act="editReport" data-arg="${r.id}">${ic('pen')} Edit</button><button class="btn line" data-act="signReport" data-arg="${r.id}">${ic('sign')} ${r.signed?'Re-sign':'Sign'}</button></div><div class="btns" style="margin-top:8px">${can.approve()?`<button class="btn or" data-act="approve" data-arg="${r.id}" ${r.signed?'':'disabled'}>${ic('check')} Approve</button>`:`<button class="btn or" data-act="submit" data-arg="${r.id}" ${r.signed?'':'disabled'}>${ic('send')} Submit for approval</button>`}</div>${r.signed?'':'<p class="xs mute" style="margin:6px 0 0">Sign the report before it can move on.</p>'}`;
 if(r.status==='Submitted')actions=can.approve()?`<div class="btns"><button class="btn line" data-act="returnReport" data-arg="${r.id}">Send back</button><button class="btn or" data-act="approve" data-arg="${r.id}">${ic('check')} Approve</button></div>`:`<div class="nudge" style="margin:0">${ic('clock')}<div>Waiting for a Site Manager or Director to approve.</div></div>`;
 if(r.status==='Approved')actions=can.send()?`<button class="btn or block" data-act="sendReport" data-arg="${r.id}">${ic('send')} Send to client</button>`:`<div class="nudge" style="margin:0">${ic('lock')}<div><b>Approved.</b> Only a Director can send reports outside Manora.</div></div>`;
 if(r.status==='Sent')actions=`<div class="sync">${dbx} Sent to ${esc(r.sentTo)} ${r.sentAt?'on '+fmtShort(dayOf(r.sentAt))+' at '+hm(r.sentAt):''} · filed in Dropbox</div>`;
 return `<a href="#reports" class="sm" style="display:inline-flex;align-items:center;gap:4px;text-decoration:none;margin-bottom:8px">${ic('back','').replace('<svg','<svg style="width:16px;height:16px"')} Reports</a>
 <div class="row sb" style="align-items:flex-start;margin-bottom:12px"><div><h1>${esc(RT[r.type])}</h1><div class="mute sm">${esc(p.ref)} · ${fmtLong(r.day)}</div></div>${statusChip(r.status)}</div>
 <div class="card">${actions}<div class="btns" style="margin-top:8px"><button class="btn ghost" data-act="pdf" data-arg="${r.id}">${ic('down')} PDF</button><button class="btn ghost" data-act="xlsReport" data-arg="${r.id}">${ic('table')} Excel</button></div></div>
 ${paperHTML(r)}`;
}

/* ---------- INSIGHTS ---------- */
let qPort='New Orleans',qCargo='Monopile / pile',qPieces=3;
function vInsights(){
 if(!can.insights())return vMe();
 const H=st.history;const avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
 const group=k=>{const g={};H.forEach(h=>(g[h[k]]??=[]).push(h));return Object.entries(g).map(([n,a])=>({n,c:a.length,d:avg(a.map(x=>x.days)),t:a.reduce((x,y)=>x+y.tons,0)})).sort((a,b)=>b.d-a.d)};
 const ports=group('port'),vt=group('vtype');
 const bars=(rows,hl)=>{const max=Math.max(...rows.map(x=>x.d));return rows.map(x=>`<div class="hbar ${x.n===hl?'hl':''}" title="${esc(x.n)}: ${x.d.toFixed(2)} days average over ${x.c} jobs"><span>${esc(x.n)}<div class="xs mute">${x.c} jobs</div></span><span class="tr"><i style="width:${x.d/max*100}%"></i></span><b>${x.d.toFixed(2)}d</b></div>`).join('')};
 const est=quote();
 const portsL=[...new Set(H.map(h=>h.port))].sort(),cargoL=[...new Set(H.map(h=>h.cargo))].sort();
 return `<h1 style="margin-bottom:4px">Ops insights</h1><p class="mute sm" style="margin:0 0 14px">From ${H.length} completed jobs logged in the field app (sample history).</p>
 <div class="hero" style="padding:16px"><div class="kpis" style="margin:0"><div class="kpi"><b>${H.length}</b><span>Jobs logged</span></div><div class="kpi"><b>${(H.reduce((a,h)=>a+h.tons,0)/1000).toFixed(1)}k t</b><span>Cargo handled</span></div><div class="kpi"><b>${avg(H.map(h=>h.days)).toFixed(1)}d</b><span>Avg. alongside</span></div></div></div>
 <div class="grid2">
 <div class="card"><h3>Days alongside by port</h3><p class="xs mute" style="margin:-6px 0 6px">Average per job, ${'longest first'}</p>${bars(ports,'New Orleans')}<p class="sm" style="margin:10px 0 0"><b>New Orleans</b> runs about <b>${(ports.find(x=>x.n==='New Orleans')?.d||0).toFixed(2)} days</b> per discharge.</p></div>
 <div class="card"><h3>Quote helper</h3><p class="xs mute" style="margin:-6px 0 10px">Estimate time alongside from similar past jobs.</p>
  <label class="f">Port<select id="qPort">${portsL.map(x=>`<option ${x===qPort?'selected':''}>${esc(x)}</option>`).join('')}</select></label>
  <label class="f">Cargo<select id="qCargo">${cargoL.map(x=>`<option ${x===qCargo?'selected':''}>${esc(x)}</option>`).join('')}</select></label>
  <label class="f">Pieces<input id="qPieces" type="number" min="1" inputmode="numeric" value="${qPieces}"></label>
  <div id="qOut">${est}</div></div>
 </div>
 <div class="card"><h3>Days alongside by vessel type</h3>${bars(vt)}</div>
 <div class="card"><div class="row sb"><h3 style="margin:0">Recent jobs</h3><button class="btn ghost" data-act="xlsOps" style="min-height:36px;padding:0 12px">${ic('table')} Excel</button></div>
 <div class="scroll" style="margin-top:8px"><table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr>${['Ref','Port','Cargo','Pcs','Tonnes','Days'].map(h=>`<th style="text-align:left;padding:6px 4px;white-space:nowrap">${h}</th>`).join('')}</tr></thead><tbody>${H.slice(-10).reverse().map(h=>`<tr style="border-top:1px solid var(--line)"><td style="padding:6px 4px;white-space:nowrap">${h.ref}</td><td style="padding:6px 4px">${esc(h.port)}</td><td style="padding:6px 4px">${esc(h.cargo)}</td><td style="padding:6px 4px">${h.pieces}</td><td style="padding:6px 4px">${h.tons.toLocaleString('en-US')}</td><td style="padding:6px 4px;font-weight:700">${h.days}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function quote(){
 const H=st.history;let m=H.filter(h=>h.port===qPort&&h.cargo===qCargo),basis='same port and cargo';
 if(!m.length){m=H.filter(h=>h.port===qPort);basis='same port, any cargo'}
 if(!m.length){m=H;basis='all ports'}
 const perPiece=m.reduce((a,h)=>a+h.days/Math.max(1,Math.sqrt(h.pieces)),0)/m.length;
 const d=Math.max(.5,perPiece*Math.sqrt(Math.max(1,qPieces)));
 const lo=d*.85,hi=d*1.2;
 return `<div style="background:#eef4fb;border-radius:12px;padding:12px"><div class="xs mute">Estimated time alongside</div><div style="font:700 34px/1.1 var(--cond);color:var(--navy)">${lo.toFixed(1)} – ${hi.toFixed(1)} days</div><div class="xs mute">Based on ${m.length} past job${m.length>1?'s':''} (${basis}). Add a margin for weather.</div></div>`;
}

/* ---------- MY HOURS (field) ---------- */
function vMe(){
 const me=st.crew.find(c=>c.name===U().name);const ss=me?st.signins.filter(s=>s.cid===me.id):[];
 const rows=ss.map(s=>{const end=s.out?parseLocal(s.out):new Date();return {d:dayOf(s.in),in:hm(s.in),out:s.out?hm(s.out):'on site',h:Math.max(0,(end-parseLocal(s.in))/36e5)}});
 return `<h1 style="margin-bottom:12px">My hours</h1><div class="hero"><div class="kpis" style="margin:0"><div class="kpi"><b>${rows.reduce((a,r)=>a+r.h,0).toFixed(1)}</b><span>Hours this job</span></div><div class="kpi"><b>${rows.length}</b><span>Shifts</span></div><div class="kpi"><b>${rows.some(r=>r.out==='on site')?'On':'Off'}</b><span>Site status</span></div></div></div>
 <div class="card"><ul class="list">${rows.length?'':'<li class="empty">No shifts logged for you yet. Sign in on the Crew tab of a job.</li>'}${rows.reverse().map(r=>`<li><span class="t" style="width:90px">${fmtDay(r.d)}</span><div class="body">${r.in} – ${r.out}</div><b>${r.h.toFixed(1)} h</b></li>`).join('')}</ul></div>
 <div class="card soon"><span class="chip">Coming soon</span><h3>Guided survey mode</h3><p class="sm mute" style="margin:0">Step-by-step survey checklists for newer team members, with the photo and note expected at each step.</p></div>`;
}

/* ---------- CAPTURE ---------- */
function capPid(){const r=route();const p=r.name==='project'&&proj(r.arg);return p&&p.status!=='Completed'&&myProjects().includes(p)?p.id:(myProjects().find(p=>p.id==='p1')||myProjects().find(p=>p.status!=='Completed')||{}).id}
function nextPiece(p){if(!p)return null;const c=hasMs(p)?p.cargo.find(c=>!(c.ms&&c.ms[phaseKey(p)])):p.cargo.find(c=>!/Discharged|Shipped|Delivered/.test(c.status));return c||null}
function paintFab(){let f=$('#fab');if(!f){f=document.createElement('button');f.id='fab';f.setAttribute('aria-label','Capture');f.innerHTML=ic('plus');f.onclick=()=>{haptic();$('#dial')?closeDial():openDial()};document.body.appendChild(f);addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#dial'))closeDial()})}if($('#dial'))closeDial();f.hidden=!capPid()}
function closeDial(){const d=$('#dial'),s=$('#scrim');$('#fab').classList.remove('open');if(d){d.classList.add('out');s.classList.add('out');setTimeout(()=>{d.remove();s.remove()},160)}}
function openDial(){const p=proj(capPid());if(!p)return;$('#toast').classList.remove('on');$('#fab').classList.add('open');
 const items=[['scan','Scan notes','scan'],['voice','Voice note','mic'],['quickLog','Quick log','pen'],['photo','Photo','camera']];
 document.body.insertAdjacentHTML('beforeend',`<div id="scrim"></div><div id="dial" role="menu"><div class="to">Filing to ${p.status==='Discharging'||p.id==='p1'?"today's job":'this job'}<b>${esc(p.ref)} · ${esc(p.name.split(' — ')[0])}</b></div>${items.map(([a,l,i],k)=>`<button role="menuitem" data-d="${a}" style="--k:${items.length-k}">${esc(l)}<span class="i">${ic(i)}</span></button>`).join('')}</div>`);
 $('#scrim').onclick=closeDial;$('#dial').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{closeDial();ACT[b.dataset.d]()});
}
const QOPS=[['TBT/JHA','Crew','TBT/JHA held — toolbox talk and JHA reviewed'],['Rigging check','Survey','Rigging inspection — slings, shackles and tags checked'],['Go/no-go: Go','General','Go/no-go meeting held — Go'],['All fast','Vessel','All fast'],['Lashing done','Lashing','Lashing completed — {p}'],['Weather hold','Weather','Weather hold — wind above limit, operations suspended'],['Hold lifted','Weather','Weather hold lifted — operations resumed'],['Lunch break','Crew','Lunch break'],['Gangs away','Crew','Lashing and lifting gangs away'],['Last line','Vessel','Last line — barge departed']];
function liftState(p,id){const ls=st.logs.filter(l=>l.pid===p.id&&l.piece===id&&l.ev&&dayOf(l.t)===today()).sort((a,b)=>a.t.localeCompare(b.t));const done={};let last=-1;ls.forEach(l=>{const i=LIFT.findIndex(x=>x[0]===l.ev);if(i>=0){if(i<=last){for(const k in done)delete done[k]}done[l.ev]=hm(l.t);last=i}});return {done,last}}
let qlPiece=null;
function quickLogSheet(keep){const pid=capPid(),p=proj(pid);
 if(!keep||!p.cargo.some(c=>c.id===qlPiece)){const mid=p.cargo.find(c=>{const s=liftState(p,c.id).last;return s>=0&&s<3});qlPiece=(mid||nextPiece(p)||p.cargo[0]||{}).id||null}
 const c=p.cargo.find(c=>c.id===qlPiece);const ls=c?liftState(p,c.id):{done:{},last:-1};const nxt=ls.last>=3?-1:ls.last+1;
 const isDone=c=>hasMs(p)?!!(c.ms&&c.ms[phaseKey(p)]):/Discharged|Shipped|Delivered/.test(c.status);
 sheet(sheetHead('Quick log','One tap logs it at the current time · '+p.ref)+`
 ${p.cargo.length?`<div class="qls">Lift <span>Pick the piece, then tap each step as it happens</span></div>
 <div class="qpc">${p.cargo.map(x=>`<button class="${x.id===qlPiece?'on':''} ${isDone(x)?'done':''}" data-pc="${esc(x.id)}">${isDone(x)?ic('check'):''}${esc(x.id)}</button>`).join('')}</div>
 <div class="qsteps">${LIFT.map(([k,l],i)=>`<button data-ev="${k}" class="${ls.done[k]?'done':''} ${i===nxt?'next':''}"><i>${ls.done[k]?ic('check'):i+1}</i><b>${l}</b><small>${ls.done[k]?ls.done[k]:(i===nxt?'Tap now':'')}</small></button>`).join('')}</div>${Object.keys(ls.done).length?'<p class="qhint">Tapped by mistake? Tap a green step to undo it.</p>':''}`:''}
 <div class="qls">Operations</div>
 <div class="qops">${QOPS.map(([l],k)=>`<button data-op="${k}">${esc(l)}</button>`).join('')}</div>
 <button class="btn line block" data-q="x" style="margin-top:14px">${ic('pen')} Write something else</button>`,
 pane=>{
  pane.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{qlPiece=b.dataset.pc;haptic();quickLogSheet(true)});
  pane.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{const k=b.dataset.ev,i=LIFT.findIndex(x=>x[0]===k),l=LIFT[i][1],id=qlPiece,t=nowHM();
   if(b.classList.contains('done')){const c=p.cargo.find(c=>c.id===id);const gone=st.logs.filter(x=>x.pid===pid&&x.piece===id&&x.ev&&dayOf(x.t)===today()&&LIFT.findIndex(y=>y[0]===x.ev)>=i);
    gone.forEach(x=>{if(x.ev==='landed'&&c&&hasMs(p)&&c.ms){const pk=phaseKey(p);if(c.ms[pk]===x.t){delete c.ms[pk];msNormalize(p)}}});
    st.logs=st.logs.filter(x=>!gone.includes(x));touch();save();render();quickLogSheet(true);
    toast(`Undone · ${gone.length>1?LIFT.slice(i).filter(y=>gone.some(g=>g.ev===y[0])).map(y=>y[1]).join(', '):l} ${id}`,'back');return}
   const txt=k==='hookon'?`Hook on — ${id}`:k==='hookoff'?`Hook off — ${id}`:k==='floated'?`${id} floated`:`${id} landed on ${p.phase==='Discharge'?'quay':hasMs(p)?'barge':'SPMT'}`;
   addLog(pid,t,'Lift',txt,id,'',k);render();
   if(k==='hookoff'){const n=nextPiece(p);if(n)qlPiece=n.id}
   quickLogSheet(true);toast(`Logged ${t} · ${l} ${id}${k==='landed'&&hasMs(p)?' · '+phaseWord(p):''}`)});
  pane.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{const [l,k,tx]=QOPS[b.dataset.op];const piece=tx.includes('{p}')?qlPiece:'';const t=nowHM();
   b.classList.add('hit');setTimeout(()=>{addLog(pid,t,k,tx.replace('{p}',piece||'piece'),piece);closeSheet();render();toast('Logged '+t+' · '+l+(piece?' '+piece:''))},160)});
  pane.querySelector('[data-q=x]').onclick=()=>logEntrySheet();
 });
}
function projSelect(id='cap-p'){return `<label class="f">Project<select id="${id}">${myProjects().filter(p=>p.status!=='Completed').map(p=>`<option value="${p.id}" ${p.id===curPid()?'selected':''}>${esc(p.ref)} · ${esc(p.name)}</option>`).join('')}</select></label>`}
function curPid(){return capPid()||'p1'}
function captureSheet(){
 sheet(sheetHead('Capture','Everything is timestamped and filed to the job')+`<div class="quick" style="grid-template-columns:repeat(2,minmax(0,1fr))">
 <button data-c="logEntry" style="min-height:100px">${ic('pen')}Log entry</button><button data-c="photo" style="min-height:100px">${ic('camera')}Photo</button><button data-c="voice" style="min-height:100px">${ic('mic')}Voice note</button><button data-c="scan" style="min-height:100px">${ic('scan')}Scan handwritten notes</button></div>
 <div class="quick" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px"><button data-c="signInQuick">${ic('users')}Crew sign-in</button><button data-c="newReportQuick">${ic('doc')}Build report</button></div>`,
 p=>p.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>ACT[b.dataset.c]()));
}
const TEMPL=[['Lift','Hook on — {p}'],['Lift','{p} landed on barge'],['Lift','Hook off — {p}'],['Lashing','Lashing completed — {p}'],['Weather','Weather hold — wind {w} m/s, operations suspended'],['Weather','Weather hold lifted — operations resumed'],['Survey','Rigging inspection — slings, shackles and tags checked'],['Crew','TBT/JHA held'],['Vessel','All fast'],['General','']];
const TLBL=['Hook on','Landed','Hook off','Lashing done','Weather hold','Hold lifted','Rigging check','TBT/JHA','All fast','Free text'];
function logEntrySheet(){
 sheet(sheetHead('Log entry')+`${projSelect()}<div class="f2"><label class="f">Time<input type="time" id="le-t" value="${nowHM()}"></label><label class="f">Piece<select id="le-pc"></select></label></div>
 <div class="xs mute" style="font-weight:600;margin-bottom:6px">Quick entries</div><div class="seg" style="flex-wrap:wrap;margin:0 0 12px;padding:0">${TEMPL.map((t,i)=>`<button data-t="${i}" style="background:#fff">${esc(TLBL[i])}</button>`).join('')}</div>
 <label class="f">Category<select id="le-k">${Object.keys(KIND_IC).filter(k=>k!=='Photo').map(k=>`<option>${k}</option>`).join('')}</select></label>
 <label class="f">Entry<textarea id="le-x" placeholder="e.g. Lifted piece 3, landed on SPMT"></textarea></label>
 <button class="btn or block" id="le-save">${ic('check')} Save entry</button>`,
 pane=>{
  const fill=()=>{const p=proj(pane.querySelector('#cap-p').value);pane.querySelector('#le-pc').innerHTML='<option value="">—</option>'+p.cargo.map(c=>`<option>${esc(c.id)}</option>`).join('')};fill();pane.querySelector('#cap-p').onchange=fill;
  pane.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const [k,t]=TEMPL[b.dataset.t];const pc=pane.querySelector('#le-pc');if(t.includes('{p}')&&!pc.value&&pc.options.length>1){const p=proj(pane.querySelector('#cap-p').value);const nxt=nextPiece(p);pc.value=nxt?nxt.id:p.cargo[0].id}pane.querySelector('#le-k').value=k;pane.querySelector('#le-x').value=t.replace('{p}',pc.value||'piece').replace('{w}','14');pane.querySelector('#le-x').focus()});
  pane.querySelector('#le-save').onclick=()=>{const x=pane.querySelector('#le-x').value.trim();if(!x){toast('Write what happened first','alert');return}const pid=pane.querySelector('#cap-p').value;
   addLog(pid,pane.querySelector('#le-t').value,pane.querySelector('#le-k').value,x,pane.querySelector('#le-pc').value);closeSheet();render();toast('Logged '+pane.querySelector('#le-t').value+' · synced')};
 });
}
function addLog(pid,time,kind,text,piece,src,ev){
 const l={id:uid('l'),pid,t:today()+'T'+(time||nowHM()),kind,text:text.charAt(0).toUpperCase()+text.slice(1),by:U().id};if(piece)l.piece=piece;if(src)l.src=src;if(ev)l.ev=ev;
 st.logs.push(l);fresh.add(l.id);setTimeout(()=>fresh.delete(l.id),4000);
 const p=proj(pid);const c=piece&&p.cargo.find(c=>c.id===piece);
 if(c&&hasMs(p)){if(ev==='landed'||(!ev&&/\blanded\b|set down/i.test(text)))setMs(p,c,phaseKey(p),l.t);else if(/lashing (completed|done)/i.test(text))setMs(p,c,'lashed',l.t);else if(/un-?lash/i.test(text))setMs(p,c,'unlashed',l.t)}
 else if(c&&/set down|landed|ashore/i.test(text)){c.status='Discharged';p.progress=Math.min(100,Math.round(p.cargo.filter(c=>/Discharged/.test(c.status)).length/p.cargo.length*100))}
 touch();st.dropboxAt=new Date().toISOString();save();return l;
}
function photoSheet(){
 sheet(sheetHead('Add photos','Use the camera or pick from your library')+`${projSelect()}
 <label class="btn or block" style="margin-bottom:10px">${ic('camera')} Take photo<input type="file" accept="image/*" capture="environment" id="ph-cam" class="sr"></label>
 <label class="btn line block" style="margin-bottom:12px">${ic('folder')} Choose from library<input type="file" accept="image/*" multiple id="ph-lib" class="sr"></label>
 <div class="f2"><label class="f">Piece<select id="ph-pc"></select></label><label class="f">Caption (optional)<input id="ph-cap" placeholder="e.g. Landed on SPMT"></label></div><div id="ph-st" class="sm mute"></div>`,
 pane=>{const fillPc=()=>{const p=proj(pane.querySelector('#cap-p').value);const nxt=nextPiece(p);pane.querySelector('#ph-pc').innerHTML='<option value="">General / site</option>'+p.cargo.map(c=>`<option ${nxt&&c.id===nxt.id?'selected':''}>${esc(c.id)}</option>`).join('')};fillPc();pane.querySelector('#cap-p').onchange=fillPc;
  const go=async e=>{const fs=[...e.target.files];if(!fs.length)return;const pc=pane.querySelector('#ph-pc').value;pane.querySelector('#ph-st').textContent='Saving '+fs.length+' photo'+(fs.length>1?'s':'')+'…';const pid=pane.querySelector('#cap-p').value;const cap=pane.querySelector('#ph-cap').value.trim();
  for(const f of fs){const d=await compress(f);if(!d)continue;const id=uid('ph');imgCache[id]=d;await putImg(id,d);st.photos.push({id,pid,piece:pc||undefined,t:today()+'T'+nowHM(),cap:cap||(pc?pc+' · site photo':'Site photo')})}
  touch();closeSheet();render();dropboxSync(fs.length+' photo'+(fs.length>1?'s':'')+(pc?' tagged '+pc:'')+' · synced to Dropbox')};
  pane.querySelector('#ph-cam').onchange=go;pane.querySelector('#ph-lib').onchange=go});
}

/* voice: uses the phone's own dictation where the browser offers it; otherwise plays a sample */
let stopRec=null;
function voiceSheet(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 sheet(sheetHead('Voice note','Talk the way you would write in your notebook')+`${projSelect()}
 <div class="card" style="text-align:center"><button class="rec" id="rec" aria-label="Record">${ic('mic')}</button><div class="wave" id="wave">${'<i></i>'.repeat(24)}</div><div class="sm mute" id="rec-st">Tap to start. Say times and piece numbers, like "eight fifteen, lifted piece three".</div><button class="btn ghost" id="rec-sample" style="margin-top:10px;min-height:38px">Play a sample recording</button></div>
 <div class="card" id="tr-card" hidden><h3>What you said</h3><p id="tr" class="sm" style="margin:0"></p></div>
 <div id="clean"></div>`,
 pane=>{
  let on=false,text='',rec=null,anim=null,fake=null;
  const st_=pane.querySelector('#rec-st'),btn=pane.querySelector('#rec'),bars=[...pane.querySelectorAll('#wave i')];
  const showTr=t=>{pane.querySelector('#tr-card').hidden=false;pane.querySelector('#tr').textContent=t};
  const startAnim=()=>{anim=setInterval(()=>bars.forEach(b=>b.style.height=(6+Math.random()*30)+'px'),110)};
  stopRec=()=>{on=false;clearInterval(anim);clearInterval(fake);bars.forEach(b=>b.style.height='8px');btn.classList.remove('on');try{rec&&rec.stop()}catch(e){}};
  const finish=()=>{stopRec();if(!text.trim()){st_.textContent='Nothing heard. Tap to try again.';return}st_.textContent='Done. Here is your note as log entries:';showClean(pane,parseNotes(text),'voice note')};
  pane.querySelector('#rec-sample').onclick=e=>{e.target.remove();if(on)stopRec();on=true;text='';btn.classList.add('on');startAnim();playSample()};
  btn.onclick=()=>{
   if(on){finish();return}
   on=true;text='';btn.classList.add('on');startAnim();st_.textContent='Listening… tap again to stop.';
   let usedReal=false;
   if(SR){try{rec=new SR();rec.lang='en-US';rec.continuous=true;rec.interimResults=true;
     rec.onresult=e=>{let t='';for(const r of e.results)t+=r[0].transcript+' ';text=t;showTr(t)};
     rec.onerror=()=>{if(!text&&on){usedReal=false;try{rec.abort()}catch(e){}playSample()}};rec.onend=()=>{if(on&&usedReal)finish()};rec.start();usedReal=true;
     setTimeout(()=>{if(on&&usedReal&&!text.trim()){usedReal=false;try{rec.abort()}catch(e){}playSample()}},7000)}catch(e){usedReal=false}}
   if(!usedReal)playSample();
  };
  function playSample(){const s=S0.VOICE_SAMPLES.join(' ');const w=s.split(' ');let i=0;clearInterval(fake);fake=setInterval(()=>{if(i>=w.length){clearInterval(fake);setTimeout(finish,500);return}text=w.slice(0,++i).join(' ');showTr(text)},70);st_.textContent='Listening… (sample recording)'}
 });
}
/* turn spoken / scribbled notes into standard log entries */
const NUMW={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50};
function wordsToNums(s){
 s=s.toLowerCase().replace(/m p s zero (\w+)/g,(m,a)=>'mp-s0'+(NUMW[a]??a)).replace(/\bm\s?p\s?s\s?0?(\d)/g,'mp-s0$1').replace(/\b(anode cage|internal platform|working platform)\s+c\b/g,(m,a)=>({'anode cage':'ac','internal platform':'sip','working platform':'ewp'})[a]+' c');
 // "eight fifteen" -> 08:15 , "ten forty" -> 10:40, "eight forty nine" -> 08:49
 s=s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\s+(oh\s+\w+|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)(?:[\s-](one|two|three|four|five|six|seven|eight|nine))?\b/g,(m,h,a,b)=>{let mm=a.startsWith('oh')?NUMW[a.split(/\s+/)[1]]:NUMW[a];if(b)mm+=NUMW[b];return pad(NUMW[h])+':'+pad(mm)});
 s=s.replace(/\b(twenty|thirty|forty|fifty)[\s-](one|two|three|four|five|six|seven|eight|nine)\b/g,(m,a,b)=>String(NUMW[a]+NUMW[b]));
 s=s.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)\b/g,m=>String(NUMW[m]));
 return s;
}
function parseNotes(raw){
 const txt=wordsToNums(raw);
 const parts=txt.split(/(?<=[.!?])\s+|\n+|(?<!@\s?|\bat\s|\bby\s|\bto\s)(?=\b\d{1,2}:\d{2}\b|\b\d{4}\b(?!\s*(?:m\/s|t\b|tons)))/i).map(s=>s.trim()).filter(s=>s.length>3);
 const out=[];let lastT='',lastP='';
 for(let s of parts){
  s=s.replace(/^(at|we)\s+/i,'');let time='';const tm=s.match(/\b(\d{1,2})[:.]?(\d{2})\b/);if(tm&&tm.index<=2&&+tm[1]<24&&+tm[2]<60){time=pad(+tm[1])+':'+tm[2];s=s.replace(tm[0],'').trim()}
  if(!s.replace(/[\W_]/g,''))continue;
  s=s.replace(/^(at|@|we|then|and|,)\s+/i,'').replace(/^(we\s+)/i,'').replace(/\s+/g,' ').replace(/[.,]$/,'');
  const cp=s.match(/\b(ewp|sip|ac)\s*-?\s*c\s*-?\s*(\d{1,3})\b/i);
  const pc=cp?null:(s.match(/\b(mp-?s0\d|tp-?\d+|gr-?0\d|piece\s+\d+|section\s+\d+)\b/i)||[])[0];
  let piece=cp?cp[1].toUpperCase()+' C'+cp[2]:pc?pc.toUpperCase().replace(/^(MP|TP|GR)-?/,'$1-').replace('PIECE ','Piece '):'';if(cp)s=s.replace(cp[0],piece);if(!piece&&/landed|set down|placed|hook(ed)? off/i.test(s))piece=lastP;if(piece)lastP=piece;
  let ev='';
  let kind='General',text=s;
  if(!cp&&/grillage|\bgr-?0\d/i.test(s)&&/ashore|count/i.test(s)){kind='Lift';piece='GR-01';const c=(s.match(/(\d+)\s*(?:of|\/)\s*(\d+)/)||[]);text=`Grillage GR-01 all ashore${c[1]?` — count ${c[1]}/${c[2]} correct`:''}`}
  else if(!cp&&/grillage/i.test(s)){kind='Lift';piece='GR-01';const b=(s.match(/(\d+)\s*bundles?/)||[])[1];text=`Lift commenced — grillage GR-01${b?`, ${b} bundles`:''}`}
  else if(/hook(ed)? off/i.test(s)){kind='Lift';ev='hookoff';text=`Hook off — ${piece||'piece'}`}
  else if(/hook(ed)? on|lift(ed)?|picked/i.test(s)&&!/landed|set down/i.test(s)){kind='Lift';ev=/hook/i.test(s)?'hookon':'';text=ev?`Hook on — ${piece||'piece'}`:`Lift commenced — ${piece||'piece'}`}
  else if(/floated/i.test(s)){kind='Lift';ev='floated';text=`${piece||'Piece'} floated`}
  else if(/landed|set down|placed/i.test(s)){kind='Lift';ev='landed';const dmg=/no (dmg|damage)/i.test(s);const g=(s.match(/grillage\s*(\d+)/i)||[])[1];text=`${piece||'Piece'} landed on ${/spmt/i.test(s)?'SPMT':/barge/i.test(s)?'barge':'quay'}${g?', grillage '+g:''}${dmg?' — no damage':''}`}
  else if(/wind|gust|rain|weather/i.test(s)){kind='Weather';const w=(s.match(/(\d+)\s*(m\/s|meters per second|metres per second)/i)||s.match(/~\s*(\d+)/)||[])[1];text=/hold|stop|suspend/i.test(s)?`Weather hold — wind ${w||'—'} m/s, lifting suspended`:`Wind increasing${w?' to '+w+' m/s':''} — monitoring, operations continue`}
  else if(/lash|seafast/i.test(s)){kind='Lashing';text=(/remov|cut/i.test(s)?'Seafastening removed':'Lashing completed')+(piece?' — '+piece:'')}
  else if(/sof|statement of facts|master/i.test(s)&&!/go\/no/i.test(s)){kind='Vessel';const t2=(s.match(/(\d{1,2}):?(\d{2})/)||[]);text=`Master agreed to sign Statement of Facts${t2[1]?' at '+pad(+t2[1])+':'+t2[2]:''}`}
  else if(/go\/no.?go/i.test(s)){kind='General';const t2=(s.match(/(\d{1,2}):?(\d{2})/)||[]);text=`Go/no-go meeting with tug master${t2[1]?' at '+pad(+t2[1])+':'+t2[2]:''}`}
  else if(/toolbox|briefing|\btbt\b|\bjha\b/i.test(s)){kind='Crew';text='TBT/JHA held'+(/spmt|roro/i.test(s)?' with SPMT crew for RoRo':'')}
  else text=s.charAt(0).toUpperCase()+s.slice(1);
  if(/mp-s0\d/i.test(text))text=text.replace(/mp-s0(\d)/ig,'MP-S0$1');
  time=time||lastT||nowHM();lastT=time;
  out.push({time,kind,text,piece:/^(MP|TP|GR)-|^(EWP|SIP|AC) C\d/.test(piece)?piece:'',raw:s,ev});
 }
 return out;
}
function showClean(pane,entries,src){
 const box=pane.querySelector('#clean');
 box.innerHTML=`<h3 style="margin:6px 0 10px">${entries.length} log entr${entries.length===1?'y':'ies'} ready</h3>${entries.map((e,i)=>`<div class="entry" data-i="${i}"><input type="time" value="${e.time}" aria-label="Time"><div class="txt"><span class="tag">${esc(e.kind)}${e.piece?' · '+esc(e.piece):''}</span><div contenteditable="true" class="et">${esc(e.text)}</div><div class="raw">“${esc(e.raw)}”</div></div><button class="iconbtn" data-rm="${i}" aria-label="Remove" style="width:36px;height:36px;color:var(--mute)">${ic('x')}</button></div>`).join('')}
 <p class="xs mute">Tap any entry to adjust it before saving.</p><button class="btn or block" id="addall">${ic('check')} Add to field log</button>`;
 box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>b.closest('.entry').remove());
 box.querySelector('#addall').onclick=()=>{const pid=pane.querySelector('#cap-p').value;let n=0;box.querySelectorAll('.entry').forEach(el=>{const e=entries[el.dataset.i];addLog(pid,el.querySelector('input').value,e.kind,el.querySelector('.et').textContent.trim(),e.piece,src,e.ev);n++});closeSheet();render();dropboxSync(n+' entries added to the field log')};
 box.scrollIntoView({behavior:'smooth',block:'start'});
}
function scanSheet(){
 sheet(sheetHead('Scan handwritten notes','Photograph a notebook page and turn it into log entries')+`${projSelect()}
 <div class="card"><div class="notebook" id="nb">${S0.NOTEBOOK.lines.map(l=>esc(l)).join('<br>')}</div><p class="xs mute" style="margin:8px 0 0">Sample notebook page</p></div>
 <div class="btns stack"><button class="btn or" id="sc-sample">${ic('scan')} Read sample page</button><label class="btn line">${ic('camera')} Photograph my page<input type="file" accept="image/*" capture="environment" class="sr" id="sc-own"></label></div>
 <div id="sc-prog" hidden style="margin-top:14px"><div class="sm" id="sc-lbl" style="margin-bottom:6px">Reading handwriting…</div><div class="progress"><i></i></div></div>
 <div id="clean" style="margin-top:14px"></div>`,
 pane=>{
  const run=(cb)=>{const pr=pane.querySelector('#sc-prog');pr.hidden=false;const bar=pr.querySelector('i'),lbl=pane.querySelector('#sc-lbl');let k=0;const steps=['Straightening page…','Reading handwriting…','Matching pieces and times…','Formatting entries…'];const t=setInterval(()=>{k+=4;bar.style.width=Math.min(100,k)+'%';lbl.textContent=steps[Math.min(3,Math.floor(k/26))];if(k>=100){clearInterval(t);cb()}},55)};
  pane.querySelector('#sc-sample').onclick=()=>run(()=>showClean(pane,parseNotes(S0.NOTEBOOK.lines.slice(1).join('\n')),'scanned notebook page'));
  pane.querySelector('#sc-own').onchange=async e=>{const f=e.target.files[0];if(!f)return;const d=await compress(f);const pid=pane.querySelector('#cap-p').value;const id=uid('ph');imgCache[id]=d;await putImg(id,d);st.photos.push({id,pid,t:today()+'T'+nowHM(),cap:'Notebook page'});touch();
   run(()=>{pane.querySelector('#clean').innerHTML=`<div class="nudge" style="background:#eef4fb;border-color:#bcd3ea">${ic('check')}<div><b>Page saved to the job photos.</b><div class="sm">In this preview, reading handwriting is set up for the sample page above. Reading your own pages is the next step once we agree the format with you.</div></div></div>`})};
 });
}

/* ---------- crew sign-in ---------- */
const SAFETY=['I attended today\'s toolbox talk and understand the lifting plan','I am wearing the required PPE (helmet, boots, high-vis, gloves)','I will stay out of the exclusion zone during lifts','I am fit for work and not under the influence'];
function signInSheet(pid){
 pid=pid||curPid();const p=proj(pid);const onIds=crewOnSite(pid).map(s=>s.cid);const avail=st.crew.filter(c=>c.pid===pid&&!onIds.includes(c.id));
 sheet(sheetHead('Crew sign-in',esc(p.ref)+' · '+esc(p.berth))+`<label class="f">Name<select id="si-c">${avail.map(c=>`<option value="${c.id}">${esc(c.name)} — ${esc(c.role)}</option>`).join('')}<option value="new">+ Someone new</option></select></label>
 <div id="si-new" hidden><div class="f2"><label class="f">Full name<input id="si-n"></label><label class="f">Role<input id="si-r" placeholder="e.g. Rigger"></label></div><label class="f">Company<input id="si-co"></label></div>
 <div class="card"><h3>Safety acknowledgment</h3>${SAFETY.map((s,i)=>`<label class="check"><input type="checkbox" class="si-ack"><span class="lbl sm">${esc(s)}</span></label>`).join('')}</div>
 <button class="btn or block" id="si-go" disabled>${ic('check')} Sign in at ${nowHM()}</button>`,
 pane=>{const sel=pane.querySelector('#si-c'),go=pane.querySelector('#si-go');const chk=()=>go.disabled=![...pane.querySelectorAll('.si-ack')].every(x=>x.checked);
  pane.querySelectorAll('.si-ack').forEach(x=>x.onchange=chk);sel.onchange=()=>pane.querySelector('#si-new').hidden=sel.value!=='new';if(!avail.length)pane.querySelector('#si-new').hidden=false;
  go.onclick=()=>{let cid=sel.value;if(cid==='new'){const n=pane.querySelector('#si-n').value.trim();if(!n){toast('Add a name','alert');return}cid=uid('c');st.crew.push({id:cid,pid,name:n,role:pane.querySelector('#si-r').value.trim()||'Crew',company:pane.querySelector('#si-co').value.trim()||'—'})}
   st.signins.push({id:uid('s'),cid,in:today()+'T'+nowHM(),out:null,ack:true});touch();closeSheet();ptab='crew';if(route().name!=='project')location.hash='#project-'+pid;else render();toast(crewById(cid).name+' signed in')}});
}

/* ---------- report building / signing / sending ---------- */
function newReportSheet(arg){
 let [pid,type]=(arg||'').split(':');pid=pid||curPid();
 sheet(sheetHead('Build a report','Pulled together from the field log, photos and crew sign-ins')+`${projSelect('nr-p')}
 <label class="f">Report<select id="nr-t"><option value="DAR" ${type!=='VSR'?'selected':''}>Daily Activity Report</option><option value="VSR" ${type==='VSR'?'selected':''}>Vessel Survey Report</option></select></label>
 <label class="f">Day<select id="nr-d"></select></label>
 <button class="btn or block" id="nr-go">${ic('doc')} Build report</button>`,
 pane=>{const ps=pane.querySelector('#nr-p');ps.value=pid;const fill=()=>{const days=[...new Set([today(),...st.logs.filter(l=>l.pid===ps.value).map(l=>dayOf(l.t))])].sort().reverse();pane.querySelector('#nr-d').innerHTML=days.map(d=>`<option value="${d}">${fmtDay(d)} · ${fmtShort(d)}</option>`).join('')};fill();ps.onchange=fill;
  pane.querySelector('#nr-go').onclick=()=>{const b=pane.querySelector('#nr-go');b.innerHTML=ic('sync','spin')+' Building…';b.disabled=true;setTimeout(()=>{const r=newReport(ps.value,pane.querySelector('#nr-t').value);r.day=pane.querySelector('#nr-d').value;save();closeSheet();location.hash='#report-'+r.id;toast('Report ready to review')},900)}});
}
function editReportSheet(id){
 const r=st.reports.find(x=>x.id===id);const d=reportData(r);const all=st.photos.filter(x=>x.pid===r.pid);const sel=new Set(d.photos.map(x=>x.id));
 const sh=d.shift;
 sheet(sheetHead('Edit report')+`${r.type==='DAR'?`<div class="card"><h3>Shift</h3><div class="f2"><label class="f">Shift start<input type="time" id="er-s1" value="${esc(sh.start)}"></label><label class="f">Shift end<input type="time" id="er-s2" value="${esc(sh.end)}"></label></div>
 <div class="f2"><label class="f">Draft fwd (m)<input id="er-df" inputmode="decimal" placeholder="e.g. 2.1" value="${esc(sh.fwd)}"></label><label class="f">Draft aft (m)<input id="er-da" inputmode="decimal" placeholder="e.g. 2.4" value="${esc(sh.aft)}"></label></div>
 <label class="f">Gangs<input id="er-g" placeholder="e.g. 2 lashing gangs, 1 lifting gang" value="${esc(sh.gangs)}"></label></div>
 <label class="f">Scope for tomorrow<textarea id="er-sc" placeholder="What happens next shift">${esc(d.scope)}</textarea></label>`:''}<label class="f">Remarks<textarea id="er-r" placeholder="Anything the client should know">${esc(r.remarks||'')}</textarea></label>
 ${r.type==='VSR'?`<div class="card"><h3>Survey findings</h3>${(r.survey||SURVEY_ITEMS).map((s,i)=>`<div class="f2" style="align-items:end"><label class="f">${esc(s[0])}<select data-sv="${i}">${['Satisfactory','Noted','Not satisfactory','N/A'].map(o=>`<option ${o===s[1]?'selected':''}>${o}</option>`).join('')}</select></label><label class="f">Remark<input data-sr="${i}" value="${esc(s[2])}"></label></div>`).join('')}</div>`:''}
 <div class="card"><h3>Photos in report</h3><div class="photos">${all.map(x=>`<figure style="outline:${sel.has(x.id)?'3px solid var(--orange)':'none'};cursor:pointer" data-ph="${x.id}"><img src="${photoSrc(x)}" alt=""><figcaption>${esc(x.cap)}</figcaption></figure>`).join('')}</div><p class="xs mute" style="margin:8px 0 0">Tap to include or leave out. Up to 9.</p></div>
 <button class="btn or block" id="er-s">${ic('check')} Save</button>`,
 pane=>{pane.querySelectorAll('[data-ph]').forEach(f=>f.onclick=()=>{const k=f.dataset.ph;sel.has(k)?sel.delete(k):sel.size<9&&sel.add(k);f.style.outline=sel.has(k)?'3px solid var(--orange)':'none'});
  pane.querySelector('#er-s').onclick=()=>{r.remarks=pane.querySelector('#er-r').value;if(r.type==='DAR'){const q=s=>pane.querySelector(s).value.trim();r.shift={start:q('#er-s1'),end:q('#er-s2'),fwd:q('#er-df'),aft:q('#er-da'),gangs:q('#er-g')};r.scope=q('#er-sc')}r.photos=[...sel];if(r.type==='VSR'){r.survey=(r.survey||structuredClone(SURVEY_ITEMS)).map((s,i)=>[s[0],pane.querySelector(`[data-sv="${i}"]`).value,pane.querySelector(`[data-sr="${i}"]`).value])}touch();closeSheet();render();toast('Report updated')}});
}
function sigPad(c){
 const x=c.getContext('2d');let dr=false,used=false;const fit=()=>{const r=c.getBoundingClientRect();c.width=r.width*2;c.height=r.height*2;x.scale(2,2);x.lineWidth=2.4;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#0b2a4a'};fit();
 const pos=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 c.onpointerdown=e=>{dr=true;used=true;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...pos(e))};c.onpointermove=e=>{if(!dr)return;x.lineTo(...pos(e));x.stroke()};c.onpointerup=()=>dr=false;
 const data=()=>{const d=x.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;for(let yy=0;yy<c.height;yy++)for(let xx=0;xx<c.width;xx++)if(d[(yy*c.width+xx)*4+3]>8){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}
  if(x1<=x0)return c.toDataURL('image/png');const p=12;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(c.width,x1+p);y1=Math.min(c.height,y1+p);const o=document.createElement('canvas');o.width=x1-x0;o.height=y1-y0;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o.toDataURL('image/png')};
 return {used:()=>used,clear:()=>{x.clearRect(0,0,c.width,c.height);used=false},data};
}
function signSheet(id){
 const r=st.reports.find(x=>x.id===id);const v=vessel(proj(r.pid).vessel);
 sheet(sheetHead('Sign off')+`<label class="f">Signed by<input id="sg-n" value="${esc(U().name)}"></label><div class="row sb xs mute" style="font-weight:600;margin-bottom:4px"><span>Signature</span><button class="btn ghost" id="sg-c1" style="min-height:30px;padding:0 10px">Clear</button></div><canvas class="sigpad" id="sg1"></canvas>
 <label class="f" style="margin-top:14px">Witnessed by<input id="sg-w" value="${esc(/\(/.test(v.master)?v.master:v.master+' (Master)')}"></label><div class="row sb xs mute" style="font-weight:600;margin-bottom:4px"><span>Witness signature (optional)</span><button class="btn ghost" id="sg-c2" style="min-height:30px;padding:0 10px">Clear</button></div><canvas class="sigpad" id="sg2"></canvas>
 <button class="btn or block" id="sg-go" style="margin-top:14px">${ic('sign')} Sign report</button>`,
 pane=>{const a=sigPad(pane.querySelector('#sg1')),b=sigPad(pane.querySelector('#sg2'));pane.querySelector('#sg-c1').onclick=a.clear;pane.querySelector('#sg-c2').onclick=b.clear;
  pane.querySelector('#sg-go').onclick=()=>{if(!a.used()){toast('Draw your signature first','alert');return}r.signed={name:pane.querySelector('#sg-n').value,witness:pane.querySelector('#sg-w').value,img:a.data(),wimg:b.used()?b.data():null,at:nowLocal()};touch();closeSheet();render();toast('Report signed')}});
}
function sendSheet(id){
 const r=st.reports.find(x=>x.id===id);const p=proj(r.pid);
 sheet(sheetHead('Send to client')+`<label class="f">To<input id="sd-to" type="email" value="${esc(p.clientEmail)}"></label><label class="f">Cc<input id="sd-cc" value="${esc(p.office==='Antwerp'?'info@manora.be':'info@manora.us')}"></label>
 <label class="f">Message<textarea id="sd-m" style="min-height:140px">Dear ${esc(p.clientContact.split(',')[0])},

Please find attached the ${RT[r.type]} for ${p.name} (${p.ref}), ${fmtLong(r.day)}.

Kind regards,
${U().name}
${esc(S0.USERS[st.role].office.split(' · ')[0])}</textarea></label>
 <div class="card row"><span style="width:28px;height:28px;color:var(--orange);flex:none">${ic('doc')}</span><div style="flex:1"><b style="overflow-wrap:anywhere">${esc(p.ref)}_${r.type}_${r.day}.pdf</b><div class="xs mute">Branded PDF with ${reportData(r).photos.length} photos</div></div></div>
 <label class="check"><input type="checkbox" id="sd-db" checked><span class="lbl sm">File a copy in Dropbox · ${esc(p.dropbox)}/Reports</span></label>
 <button class="btn or block" id="sd-go" style="margin-top:10px">${ic('send')} Send</button>
 <button class="btn line block" id="sd-share" style="margin-top:8px">${ic('share')} Share PDF from my phone instead</button>`,
 pane=>{pane.querySelector('#sd-go').onclick=()=>{const b=pane.querySelector('#sd-go');b.disabled=true;b.innerHTML=ic('sync','spin')+' Sending…';setTimeout(()=>{b.innerHTML=ic('check','pop')+' Sent';b.classList.add('ok');haptic()},1000);setTimeout(()=>{r.status='Sent';r.sentAt=today()+'T'+nowHM();r.sentTo=pane.querySelector('#sd-to').value;touch();const o=st.objectives.find(o=>o.pid===r.pid&&o.day===today()&&/send daily activity report/i.test(o.text));if(o&&r.type==='DAR'&&r.day===today())o.done=true;save();closeSheet();render();toast('Sent to '+r.sentTo);if(pane.querySelector('#sd-db').checked)setTimeout(()=>dropboxSync('Filed in Dropbox · /Reports'),2900)},1700)};
  pane.querySelector('#sd-share').onclick=()=>exportPDF(r,true)});
}

/* ---------- PDF ---------- */
let logoData=null;
async function logoPNG(){if(logoData)return logoData;try{const b=await (await fetch('brand/logo-white.png')).blob();logoData=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}catch(e){logoData=null}return logoData}
async function buildPDF(r){
 const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});
 const d=reportData(r),{p,v}=d;const W=210,M=14;let y=0;
 const printed=stamp(nowLocal());const NAVY=[14,58,102],OR=[217,211,172],GREY=[91,107,125];const LOGO=await logoPNG();
 const header=()=>{doc.setFillColor(...NAVY);doc.rect(0,0,W,26,'F');doc.setFillColor(...OR);doc.rect(0,26,W,1.6,'F');
  if(LOGO)doc.addImage(LOGO,'PNG',M,3,22.7,20);else{doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(20);doc.text('MANORA',M,15)}
  doc.setTextColor(255);doc.setFontSize(13);doc.text(RT[r.type].toUpperCase(),W-M,13,{align:'right'});doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(170,193,218);doc.text(`${p.ref}  ·  ${fmtShort(r.day)}`,W-M,19,{align:'right'});y=36};
 const footer=()=>{const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setDrawColor(220);doc.line(M,284,W-M,284);doc.setFontSize(7.5);doc.setTextColor(...GREY);doc.setFont('helvetica','normal');doc.text(S0.OFFICES.map(o=>o.name+', '+o.city).join('   |   '),M,289);doc.text(`Page ${i} of ${n}`,W-M,289,{align:'right'});doc.text(`Printed ${printed}`,W-M,293,{align:'right'})}};
 const need=h=>{if(y+h>278){doc.addPage();header()}};
 const H=t=>{need(14);doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(...NAVY);doc.text(t,M,y,{charSpace:.6});doc.setDrawColor(...NAVY);doc.setLineWidth(.4);doc.line(M,y+1.6,W-M,y+1.6);y+=7};
 const clean=s=>String(s).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\u2013/g,'-');
 const table=(cols,rows,opt={})=>{const fs=8.5;doc.setFontSize(fs);const widths=cols.map(c=>c.w);
  if(!opt.kv){need(8);doc.setFillColor(238,242,246);doc.rect(M,y-4,W-2*M,6,'F');doc.setFont('helvetica','bold');doc.setTextColor(40);let x=M+1.5;cols.forEach((c,i)=>{doc.text(c.h,x,y);x+=widths[i]});y+=4.5}
  for(const row of rows){const lines=row.map((c,i)=>doc.splitTextToSize(clean(c),widths[i]-3));const h=Math.max(...lines.map(l=>l.length))*3.9+2.2;need(h);let x=M+1.5;
   row.forEach((c,i)=>{doc.setFont('helvetica',(opt.kv&&i===0)||(opt.bold===i)?'bold':'normal');doc.setTextColor(opt.kv&&i===0?110:30);doc.text(lines[i],x,y);x+=widths[i]});y+=h-1;doc.setDrawColor(227,232,238);doc.setLineWidth(.2);doc.line(M,y-2.6,W-M,y-2.6);y+=1.2}
  y+=3};
 header();
 H('PROJECT');table([{w:45},{w:137}],[['Project',p.name],['Client',p.client],['Location',p.berth+', '+p.port],[p.tug?'Barge / tug':'Vessel',vesselLine(p,v)],...(p.po?[['Client PO / contract',p.po+' · '+p.contract]]:[]),['Prepared by',userById(r.by).name],['Prepared',stamp(r.preparedAt||r.sentAt)],...(r.signed?.at?[['Signed',stamp(r.signed.at)]]:[])],{kv:true});
 if(r.type==='DAR'){
  const sh=d.shift;H('SHIFT');table([{w:45},{w:137}],[...(p.trip?[['Trip / voyage',`Trip ${p.trip} of ${p.tripsTotal} · ${p.phase}`]]:[]),['Shift',`${sh.start||'-'} - ${sh.end||'ongoing'}`],['Draft (fwd / aft)',sh.fwd?`${sh.fwd} m / ${sh.aft||'-'} m`:'-'],['Gangs',sh.gangs||'-']],{kv:true});
  H('SUMMARY');doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(30);const sl=doc.splitTextToSize(clean(d.summary),W-2*M);need(sl.length*4.5);doc.text(sl,M,y);y+=sl.length*4.5+4;
  if(d.totals){H('OPERATIONAL TOTALS');table([{h:'Cargo type',w:62},{h:'Planned',w:30},{h:'This shift',w:30},{h:'Previous',w:30},{h:'Remaining',w:30}],d.totals.map(t=>[t.type,t.planned,t.shift,t.prev,t.remaining]),{bold:2})}
  H('ACTIVITY LOG');table([{h:'Time',w:18},{h:'Activity',w:164}],d.logs.map(l=>[hm(l.t),l.text]),{bold:0});
  H('CARGO STATUS');table([{h:'Piece',w:24},{h:'Description',w:60},{h:'Dimensions',w:32},{h:'Weight',w:16},{h:'Status',w:50}],d.cargo.map(c=>[c.id,c.desc,c.dims,c.wt+' t',c.status+(c.at?' '+c.at:'')]));
  H('PERSONNEL');table([{h:'Name',w:44},{h:'Role',w:46},{h:'Company',w:48},{h:'In',w:14},{h:'Out',w:16},{h:'Hrs',w:14}],d.crew.map(c=>[c.name,c.role,c.company,c.in,c.out,c.h.toFixed(1)]));
 }else{
  H('VESSEL PARTICULARS');table([{w:45},{w:137}],[['Name',v.name],['Type',v.type],['IMO',v.imo],['Flag',v.flag],['Built',v.built],['LOA / Beam',v.loa+' / '+v.beam],['Draft',v.draft],['DWT',v.dwt],['Cargo gear',v.cranes],['Master',v.master]],{kv:true});
  H('SURVEY FINDINGS');table([{h:'Item',w:62},{h:'Condition',w:34},{h:'Remarks',w:86}],(r.survey||SURVEY_ITEMS));
 }
 if(d.photos.length){H('PHOTOS');const cw=(W-2*M-8)/3,ch=cw*.75;
  for(const g of byPiece(d.photos,p)){need(ch+16);doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.setTextColor(...NAVY);doc.text(clean(g.label),M,y);y+=3;let i=0;
   for(const ph of g.items){const j=await photoJPEG(ph);if(i%3===0&&i)need(ch+9);const x=M+(i%3)*(cw+4);if(j){const r_=j.h/j.w;let dw=cw,dh=cw*r_;if(dh>ch){dh=ch;dw=ch/r_}doc.addImage(j.d,'JPEG',x,y,dw,dh)}doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...GREY);doc.text(doc.splitTextToSize(clean(hm(ph.t)+'  '+ph.cap),cw)[0],x,y+ch+3.5);i++;if(i%3===0)y+=ch+8}
   if(i%3)y+=ch+8;y+=1}}
 if(r.type==='DAR'&&d.scope){H('SCOPE FOR TOMORROW');doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(30);const scl=doc.splitTextToSize(clean(d.scope),W-2*M);need(scl.length*4.5);doc.text(scl,M,y);y+=scl.length*4.5+4}
 H('REMARKS');doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(30);const rl=doc.splitTextToSize(clean(r.remarks||'No further remarks.'),W-2*M);need(rl.length*4.5);doc.text(rl,M,y);y+=rl.length*4.5+4;
 H('SIGN-OFF');need(32);const sw=(W-2*M-10)/2;[[r.signed?.img,r.signed?.name,'For Manora Logistics'],[r.signed?.wimg,r.signed?.witness,p.tug?'Witnessed by (tug master)':'Witnessed by (vessel)']].forEach(([img,n,l],k)=>{const x=M+k*(sw+10);if(img){const pr=doc.getImageProperties(img);const s=Math.min(sw/pr.width,15/pr.height);const w=pr.width*s,h=pr.height*s;doc.addImage(img,'PNG',x,y+17.5-h,w,h)}doc.setDrawColor(150);doc.line(x,y+19,x+sw,y+19);doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.setTextColor(30);doc.text(clean(n||''),x,y+23.5);doc.setFont('helvetica','normal');doc.setTextColor(...GREY);doc.text(l,x,y+27.5)});
 footer();
 return doc;
}
async function exportPDF(r,share){
 toast('Preparing PDF…','doc');
 try{const doc=await buildPDF(r);const p=proj(r.pid);const name=`${p.ref}_${r.type}_${r.day}.pdf`;await saveBlob(doc.output('blob'),name,'application/pdf',share)}catch(e){console.error(e);toast('Could not build the PDF','alert')}
}
async function saveBlob(blob,name,type,preferShare){
 const file=new File([blob],name,{type});
 const touchDev=matchMedia('(pointer:coarse)').matches;
 if((preferShare||touchDev)&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:name});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Downloaded '+name,'down');
}

/* ---------- Excel ---------- */
function sheetFrom(rows,widths){const ws=XLSX.utils.json_to_sheet(rows);if(widths)ws['!cols']=widths.map(w=>({wch:w}));return ws}
function writeBook(wb,name){const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});saveBlob(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}
function logRows(pid,day){return st.logs.filter(l=>l.pid===pid&&(!day||dayOf(l.t)===day)).sort((a,b)=>a.t.localeCompare(b.t)).map(l=>({Date:dayOf(l.t),Time:hm(l.t),Category:l.kind,Piece:l.piece||'',Entry:l.text,'Logged by':userById(l.by).name,Source:l.src||'Typed'}))}
function crewRows(pid,day){return st.signins.filter(s=>crewById(s.cid)?.pid===pid&&(!day||dayOf(s.in)===day)).sort((a,b)=>a.in.localeCompare(b.in)).map(s=>{const c=crewById(s.cid);const end=s.out?parseLocal(s.out):new Date();return {Date:dayOf(s.in),Name:c.name,Role:c.role,Company:c.company,'Signed in':hm(s.in),'Signed out':s.out?hm(s.out):'On site','Hours':+Math.max(0,(end-parseLocal(s.in))/36e5).toFixed(2),'Safety acknowledged':s.ack?'Yes':'No'}})}
function cargoRows(p){return p.cargo.map(c=>{const o={Piece:c.id,Description:c.desc,Dimensions:c.dims,'Weight (t)':c.wt,Status:c.status};if(hasMs(p))MS.forEach(([k,l])=>{const t=c.ms&&c.ms[k];o[l]=t?t.slice(0,10)+' '+t.slice(11,16):''});return o})}
function xlsProject(pid){const p=proj(pid);const wb=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(wb,sheetFrom([{Field:'Project',Value:p.name},{Field:'Reference',Value:p.ref},{Field:'Client',Value:p.client},{Field:'Port',Value:p.port},{Field:'Berth',Value:p.berth},{Field:'Vessel',Value:vessel(p.vessel).name},{Field:'Start',Value:p.start},{Field:'End',Value:p.end},{Field:'Exported',Value:today()+' '+nowHM()}],[14,50]),'Project');
 XLSX.utils.book_append_sheet(wb,sheetFrom(logRows(pid),[11,7,10,9,70,18,22]),'Field log');
 XLSX.utils.book_append_sheet(wb,sheetFrom(crewRows(pid),[11,20,22,24,10,10,8,18]),'Crew hours');
 XLSX.utils.book_append_sheet(wb,sheetFrom(cargoRows(p),[10,34,18,10,14]),'Cargo');
 writeBook(wb,`${p.ref}_field-log.xlsx`)}
function xlsCrew(pid){const p=proj(pid);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,sheetFrom(crewRows(pid),[11,20,22,24,10,10,8,18]),'Crew hours');writeBook(wb,`${p.ref}_crew-hours.xlsx`)}
function xlsReport(id){const r=st.reports.find(x=>x.id===id);const p=proj(r.pid);const wb=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(wb,sheetFrom([{Field:'Report',Value:RT[r.type]},{Field:'Reference',Value:p.ref},{Field:'Report date',Value:r.day},{Field:'Prepared by',Value:userById(r.by).name},{Field:'Prepared',Value:stamp(r.preparedAt||r.sentAt)},...(r.type==='DAR'?(()=>{const d=reportData(r);return [{Field:'Shift',Value:(d.shift.start||'')+' - '+(d.shift.end||'ongoing')},{Field:'Draft fwd / aft (m)',Value:(d.shift.fwd||'-')+' / '+(d.shift.aft||'-')},{Field:'Gangs',Value:d.shift.gangs},{Field:'Scope for tomorrow',Value:d.scope}]})():[]),...(r.signed?.at?[{Field:'Signed',Value:stamp(r.signed.at)}]:[]),{Field:'Exported',Value:stamp(nowLocal())}],[14,40]),'Report');XLSX.utils.book_append_sheet(wb,sheetFrom(logRows(p.id,r.day),[11,7,10,9,70,18,22]),'Activity log');XLSX.utils.book_append_sheet(wb,sheetFrom(crewRows(p.id,r.day),[11,20,22,24,10,10,8,18]),'Personnel');{const d=reportData(r);if(d.totals)XLSX.utils.book_append_sheet(wb,sheetFrom(d.totals.map(t=>({'Cargo type':t.type,Planned:t.planned,'This shift':t.shift,Previous:t.prev,Remaining:t.remaining})),[14,10,10,10,10]),'Totals')}XLSX.utils.book_append_sheet(wb,sheetFrom(cargoRows(p),[10,30,16,10,20,...MS.map(()=>17)]),hasMs(p)?'Cargo tracker':'Cargo');
 writeBook(wb,`${p.ref}_${r.type}_${r.day}.xlsx`)}
function xlsOps(){const wb=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(wb,sheetFrom(st.history.map(h=>({Reference:h.ref,Port:h.port,'Vessel type':h.vtype,Cargo:h.cargo,Pieces:h.pieces,'Tonnes':h.tons,'Days alongside':h.days})),[14,14,18,22,8,10,14]),'Jobs');
 const g={};st.history.forEach(h=>(g[h.port]??=[]).push(h));
 XLSX.utils.book_append_sheet(wb,sheetFrom(Object.entries(g).map(([port,a])=>({Port:port,Jobs:a.length,'Avg days alongside':+(a.reduce((x,y)=>x+y.days,0)/a.length).toFixed(2),'Total tonnes':a.reduce((x,y)=>x+y.tons,0)})),[14,8,18,14]),'By port');
 writeBook(wb,`Manora_ops-insights_${today()}.xlsx`)}

/* ---------- actions ---------- */
const ACT={
 genTonight:()=>{const r=newReport('p1','DAR');haptic();location.hash='#report-'+r.id;toast('Tonight\'s report is ready to review')},
 bell:bellSheet,logEntry:logEntrySheet,quickLog:quickLogSheet,photo:photoSheet,voice:voiceSheet,scan:scanSheet,
 signInQuick:()=>signInSheet(curPid()),newReportQuick:()=>newReportSheet(curPid()),
 gotoLog:()=>{ptab='log';location.hash='#project-p1';render()},
 ptab:k=>{ptab=k;render()},phGroup:v=>{phGroup=v==='1';render()},pfilter:f=>{pfilter=f;render()},
 addObj:()=>sheet(sheetHead('Add objective')+`${projSelect('ob-p')}<label class="f">Objective<input id="ob-x" placeholder="e.g. Confirm SPMT for 14:00"></label><label class="f">Due<input type="time" id="ob-t" value="${pad(Math.min(23,new Date().getHours()+2))}:00"></label><button class="btn or block" id="ob-go">${ic('check')} Add</button><p class="xs mute">You will get a reminder 45 minutes before it is due.</p>`,pane=>pane.querySelector('#ob-go').onclick=()=>{const x=pane.querySelector('#ob-x').value.trim();if(!x)return;st.objectives.push({id:uid('o'),pid:pane.querySelector('#ob-p').value,day:today(),text:x,due:pane.querySelector('#ob-t').value,done:false});touch();closeSheet();render();toast('Objective added · reminder set','bell')}),
 cargoStatus:a=>{const [pid,i]=a.split(':');const p_=proj(pid),c=p_.cargo[i];if(hasMs(p_)){const k=msLast(c)+1;if(k>=MS.length){toast(c.id+' is already handed over');return}setMs(p_,c,MS[k][0],today()+'T'+nowHM());touch();render();toast(c.id+' · '+MS[k][1]+' '+nowHM());return}const seq=['In fabrication','Ready on quay','On board','At sea','Discharged','Delivered'];c.status=seq[(seq.indexOf(c.status)+1)%seq.length];touch();render()},
 vesselPick:pid=>sheet(sheetHead('Choose vessel','Particulars fill into the job and its reports')+st.vessels.map(v=>`<button class="card" data-v="${v.id}" style="display:block;width:100%;text-align:left;border:0;cursor:pointer"><b>${esc(v.name)}</b><div class="xs mute">${esc(v.type)} · IMO ${esc(v.imo)} · ${esc(v.loa)} · ${esc(v.cranes)}</div></button>`).join(''),pane=>pane.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{proj(pid).vessel=b.dataset.v;touch();closeSheet();render();toast('Vessel details updated')})),
 newProject:()=>sheet(sheetHead('New project')+`<label class="f">Project name<input id="np-n" placeholder="e.g. Transformer delivery — Houston"></label><div class="f2"><label class="f">Client<input id="np-c"></label><label class="f">Port<input id="np-p" placeholder="Port of Houston"></label></div><label class="f">Vessel<select id="np-v">${st.vessels.map(v=>`<option value="${v.id}">${esc(v.name)} — ${esc(v.type)}</option>`).join('')}</select></label><button class="btn or block" id="np-go">${ic('plus')} Create project</button><p class="xs mute">A Dropbox folder is created for the project automatically.</p>`,pane=>pane.querySelector('#np-go').onclick=()=>{const n=pane.querySelector('#np-n').value.trim();if(!n){toast('Give the project a name','alert');return}const id=uid('p');const ref='MU20260'+(412+st.projects.length);st.projects.unshift({id,ref,name:n,client:pane.querySelector('#np-c').value||'New client',clientContact:'Client contact',clientEmail:'client@example.com',port:pane.querySelector('#np-p').value||'TBC',berth:'TBC',from:'TBC',to:'TBC',vessel:pane.querySelector('#np-v').value,status:'Loading planned',type:'Project cargo',start:today(),end:S0.dayKey(3),progress:0,lead:U().id,office:U().role==='manager'?'Antwerp':'USA',dropbox:'/Manora Projects/2026/'+ref+' '+n,cargo:[{id:'PC-01',desc:'Cargo piece',dims:'TBC',wt:0,status:'Ready on quay'}]});touch();closeSheet();location.hash='#project-'+id;dropboxSync('Project folder created in Dropbox')}),
 signIn:pid=>signInSheet(pid),
 signOut:sid=>{const s=st.signins.find(x=>x.id===sid);s.out=today()+'T'+nowHM();touch();render();toast(crewById(s.cid).name+' signed out')},
 newReport:a=>newReportSheet(a),editReport:editReportSheet,signReport:signSheet,
 submit:id=>{const r=st.reports.find(x=>x.id===id);r.status='Submitted';touch();render();toast('Submitted to Jens Verhoeven for approval','send')},
 approve:id=>{const r=st.reports.find(x=>x.id===id);r.status='Approved';r.approvedBy=U().id;touch();render();toast(can.send()?'Approved · ready to send':'Approved · Ben will send it to the client')},
 returnReport:id=>{const r=st.reports.find(x=>x.id===id);r.status='Draft';touch();render();toast('Sent back to '+userById(r.by).name)},
 sendReport:sendSheet,
 pdf:id=>exportPDF(st.reports.find(x=>x.id===id)),xlsReport:xlsReport,xlsProject:xlsProject,xlsCrew:xlsCrew,xlsOps:xlsOps,
 syncNow:()=>{const l=$('#syncline');if(l)l.innerHTML=ic('sync','spin')+' Syncing 3 folders…';setTimeout(()=>{st.dropboxAt=new Date().toISOString();save();if(l)l.innerHTML=ic('check')+' Up to date · synced just now';toast('Dropbox is up to date','sync')},1600)}
};
// quote helper inputs (delegated)
document.addEventListener('input',e=>{if(!['qPort','qCargo','qPieces'].includes(e.target.id))return;qPort=$('#qPort').value;qCargo=$('#qCargo').value;qPieces=Math.max(1,+$('#qPieces').value||1);$('#qOut').innerHTML=quote()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden)closeSheet()});

/* ---------- boot ---------- */
(async()=>{
 await hydratePhotos();render();
 setTimeout(()=>$('#splash').classList.add('gone'),500);setTimeout(()=>$('#splash').remove(),1000);
 setTimeout(nudgeTick,2500);setInterval(()=>{nudgeTick();},60000);
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
}
