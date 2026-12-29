(()=>{
const S=window.Store,R=window.Report,{esc,mil}=R;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const now=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const UNITS=['pieces','packages','crates','bundles','coils','sheets','containers'];
const QUICK=['Safety briefing','Set rigging','Cargo operations','Lunch','Open hatch','Close hatch','Shift equipment','Weather delay','Waiting on vessel','Cleanup','All labor off'];
const SHIFT=['','First shift','Second shift','Third shift'];
const P={
 log:'<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>',box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',doc:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13l2 2 4-4"/>',
 job:'<path d="M3 15l2 5h14l2-5z"/><path d="M6 15V9h12v6M12 9V4"/>',plus:'<path d="M12 5v14M5 12h14"/>',down:'<path d="M6 9l6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 check:'<path d="M5 12l5 5L20 7"/>',alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',pen:'<path d="M4 20h4L20 8l-4-4L4 16z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',share:'<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/>',table:'<path d="M3 4h18v16H3zM3 10h18M3 15h18M9 4v16"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const plural=(n,w)=>n+' '+w+(n===1?'':'s');

/* ---------- where you are ---------- */
let ui={tab:'log',pid:null,sid:null};try{ui={...ui,...JSON.parse(localStorage.getItem('its-ui')||'{}')}}catch(e){}
const saveUI=()=>localStorage.setItem('its-ui',JSON.stringify(ui));
const boss=()=>S.me()?.role==='director';
const jobs=()=>S.all('projects').sort((a,b)=>a.closed-b.closed||String(b.created_at).localeCompare(String(a.created_at)));
const job=()=>S.get('projects',ui.pid)||jobs().find(j=>!j.closed)||jobs()[0]||null;
const shift=()=>{const p=job();if(!p)return null;const ss=R.shifts(p.id);return ss.find(s=>s.id===ui.sid)||ss[ss.length-1]||null};
const report=()=>{const s=shift();return s?S.get('reports',s.id):null};
const jobName=p=>[p.ref,p.vessel].filter(Boolean).join(' · ')||'Untitled job';

/* ---------- toast and sheets ---------- */
let tt;
function toast(msg,undo){const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button>Undo</button>':''}`;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),undo?6000:3200);if(undo)$('button',t).onclick=()=>{t.classList.remove('on');undo()}}
const fail=e=>toast(e?.name==='QuotaExceededError'?'This phone is out of storage. Free some space and try again.':(e?.message||'Something went wrong'));
function sheet(title,html,mount){const s=$('#sheet');s.innerHTML=`<form class="pane" role="dialog" aria-modal="true" aria-label="${esc(title)}" autocomplete="off"><div class="sh"><h2>${esc(title)}</h2><button type="button" class="icon" data-close aria-label="Close">${ic('x')}</button></div>${html}</form>`;s.hidden=false;document.body.classList.add('lock');
  const f=$('form',s);f.onsubmit=e=>e.preventDefault();$$('[data-close]',f).forEach(b=>b.onclick=close);mount&&mount(f)}
function close(){const s=$('#sheet');s.hidden=true;s.innerHTML='';document.body.classList.remove('lock');render()}
/* one tap, one action: a button can't fire twice while it is saving */
const once=(b,fn)=>{b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(e){fail(e)}finally{b.disabled=false}}};
const field=(l,n,v='',a='')=>`<label class="f">${l}<input name="${n}" value="${esc(v)}" ${a}></label>`;
const pick=(l,n,v,opts)=>`<label class="f">${l}<select name="${n}">${opts.map(o=>{const [k,t]=Array.isArray(o)?o:[o,o||'Not set'];return `<option value="${esc(k)}" ${k===v?'selected':''}>${esc(t)}</option>`}).join('')}</select></label>`;
const val=(f,n)=>f.elements[n].value.trim();
const confirmSheet=(title,text,yes,fn,danger=true)=>sheet(title,`<p>${esc(text)}</p><div class="btns"><button type="button" class="btn line" data-close>Cancel</button><button type="button" class="btn ${danger?'bad':''}" id="yes">${esc(yes)}</button></div>`,f=>once($('#yes',f),async()=>{await fn()}));

/* ---------- frame ---------- */
function syncPill(){const s=S.status();
  if(s.failed.length)return ['bad',plural(s.failed.length,'change')+' refused'];if(s.expired)return ['bad','Sign in again'];
  if(s.offline)return ['warn',s.waiting?`Offline, ${s.waiting} waiting`:'Offline'];if(s.problem)return ['bad','Not synced'];
  if(s.waiting)return ['busy',`Sending ${s.waiting}`];return s.lastSync?['ok','Synced']:['busy','Syncing']}
function frame(){
  const p=job(),[c,t]=syncPill();
  $('#top').innerHTML=`<button id="jobbtn" ${p?'':'disabled'}><small>ITS Field Log</small><b>${p?esc(jobName(p)):'No job yet'}</b></button><button id="pill" class="${c}"><i></i>${esc(t)}</button>`;
  $('#jobbtn').onclick=jobSheet;$('#pill').onclick=syncSheet;
  $('#tabs').hidden=!p;$('#tabs').innerHTML=[['log','Log','log'],['cargo','Cargo','box'],['report','Report','doc'],['job','Job','job']].map(([k,l,i])=>`<button data-tab="${k}" class="${ui.tab===k?'on':''}" ${ui.tab===k?'aria-current="page"':''}>${ic(i)}${l}</button>`).join('');
  $$('[data-tab]').forEach(b=>b.onclick=()=>{ui.tab=b.dataset.tab;saveUI();render();scrollTo(0,0)});
  const f=$('#fab');f.hidden=!(p&&shift()&&ui.tab==='log');f.innerHTML=ic('plus')+'<span>Add entry</span>';f.onclick=()=>entrySheet();
}
function render(){
  if(!S.signedIn()||!S.me()){gate();return}
  frame();const p=job(),v=$('#view');
  if(!p){v.innerHTML=`<div class="empty"><h1>${boss()?'Set up your first job':'No jobs yet'}</h1><p>${boss()?'Add the vessel, then the cargo by bill of lading.':'Jobs appear here once they have been set up.'}</p>${boss()?'<button class="btn" id="nj">Set up a job</button>':''}</div>`;if(boss())$('#nj').onclick=()=>jobForm();return}
  ({log:vLog,cargo:vCargo,report:vReport,job:vJob})[ui.tab](p,v);
}
function shiftBar(sh){const r=S.get('reports',sh.id);const st=r?.status;
  return `<button class="shiftbar" id="shiftbar"><span><b>${esc(R.shortDay(sh.day))}</b>${esc(sh.name)}${sh.start_time?' · '+mil(sh.start_time)+(sh.end_time?' - '+mil(sh.end_time):' start'):''}</span>${st&&st!=='draft'?`<em class="${st}">${st==='approved'?'Approved':'Submitted'}</em>`:''}${ic('down')}</button>${sh.day!==today()&&isLast(sh)?`<div class="note">You're in the ${esc(R.shortDay(sh.day))} shift. <button id="ns">Start a new shift</button></div>`:''}`}
const isLast=sh=>{const ss=R.shifts(sh.project_id);return ss[ss.length-1].id===sh.id};
function bindShift(){const b=$('#shiftbar');if(b)b.onclick=shiftSheet;const n=$('#ns');if(n)n.onclick=()=>shiftForm()}
function noShift(v){v.innerHTML=`<div class="empty"><h1>Start the first shift</h1><p>Log entries and cargo counts are kept by shift, and each shift gets its own report.</p><button class="btn" id="ns">Start shift</button></div>`;bindShift()}
const locked=()=>report()?.status==='approved';
const lockNote=()=>locked()?`<div class="note warn">This shift's report is approved. Changes here won't show on it unless it is reopened.</div>`:'';

/* ---------- log ---------- */
function vLog(p,v){
  const sh=shift();if(!sh)return noShift(v);const es=R.entries(sh),ph=S.all('photos').filter(x=>x.shift_id===sh.id);
  v.innerHTML=shiftBar(sh)+lockNote()+(es.length?`<ol class="log">${es.map(e=>{const im=ph.filter(x=>x.entry_id===e.id);return `<li><button data-e="${e.id}"><span class="tm">${mil(e.start_time)}<small>${e.end_time?mil(e.end_time):'open'}</small></span><span class="bd">${e.hatch?`<small>Hatch ${esc(e.hatch)}</small>`:''}${esc(e.body)}${im.length?`<span class="th">${im.map(x=>`<img data-photo="${x.id}" alt="">`).join('')}</span>`:''}</span></button>${e.end_time?'':`<button class="btn line sm" data-end="${e.id}">Stop now</button>`}</li>`}).join('')}</ol>`:`<div class="empty"><h2>Nothing logged yet</h2><p>Add what is happening now. You can change any entry later.</p></div>`);
  bindShift();photos(v);
  $$('[data-e]',v).forEach(b=>b.onclick=()=>entrySheet(b.dataset.e));
  $$('[data-end]',v).forEach(b=>once(b,async()=>{const id=b.dataset.end;await S.patch('log_entries',id,{end_time:now()});toast('Stopped at '+mil(now()),()=>S.patch('log_entries',id,{end_time:''}).catch(fail))}));
}
async function photos(root){for(const im of $$('[data-photo]',root))S.photoURL(im.dataset.photo).then(u=>{im.src=u}).catch(()=>{im.classList.add('gone');im.alt='Photo not downloaded yet'})}
const shrink=async file=>{const u=URL.createObjectURL(file);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('That photo could not be read.'));i.src=u});const s=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));if(!b)throw new Error('That photo could not be read.');return await b.arrayBuffer()}finally{URL.revokeObjectURL(u)}};
const DK=sid=>'its-draft|'+sid;
function entrySheet(id){
  const sh=shift(),e=id?S.get('log_entries',id):null;if(id&&!e)return;
  let d={};if(!e)try{d=JSON.parse(localStorage.getItem(DK(sh.id)))||{}}catch(x){}
  const open=e?[]:R.entries(sh).filter(x=>!x.end_time);
  // the entry that was still running when this one started
  const running=t=>t?open.filter(x=>R.order(sh,x.start_time)<=R.order(sh,t)).pop():null;
  const old=e?S.all('photos').filter(x=>x.entry_id===e.id):[],drop=new Set(),fresh=[];const ss=R.shifts(sh.project_id);
  sheet(e?'Edit entry':'Add entry',`<div class="f2">${field('Start','s',e?.start_time||d.s||now(),'type="time" required')}${field('Stop (optional)','e',e?.end_time||d.e||'','type="time"')}</div>
  ${open.length?'<label class="ck" id="ep"><input type="checkbox" name="endprev" checked><span></span></label>':''}
  <label class="f">What happened<textarea name="b" rows="4" placeholder="Activity, delay and cause, damage, anything notable" autocapitalize="sentences">${esc(e?.body||d.b||'')}</textarea></label><p class="hint">${ic('mic')}Tap the microphone on your phone's keyboard to dictate.</p>
  <div class="chips">${QUICK.map(q=>`<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
  ${field('Hatch (optional)','h',e?.hatch||d.h||'','placeholder="e.g. 2" maxlength="20"')}
  ${e&&ss.length>1?pick('Shift','sid',e.shift_id,ss.map(x=>[x.id,R.shortDay(x.day)+', '+x.name])):''}
  <div class="pics"></div><div class="btns"><label class="btn line">${ic('camera')}Camera<input type="file" accept="image/*" capture="environment" class="sr"></label><label class="btn line">Photo library<input type="file" accept="image/*" multiple class="sr"></label></div>
  <div class="btns foot">${e?'<button type="button" class="btn line badt" id="del">Delete</button>':''}<button type="button" class="btn" id="save">Save entry</button></div>`,f=>{
    const pics=()=>{$('.pics',f).innerHTML=old.filter(x=>!drop.has(x.id)).map(x=>`<figure><img data-photo="${x.id}" alt=""><button type="button" data-drop="${x.id}" aria-label="Remove photo">${ic('x')}</button></figure>`).join('')+fresh.map((x,i)=>`<figure><img src="${x.u}" alt=""><button type="button" data-fresh="${i}" aria-label="Remove photo">${ic('x')}</button></figure>`).join('');photos(f);$$('[data-drop]',f).forEach(b=>b.onclick=()=>{drop.add(b.dataset.drop);pics()});$$('[data-fresh]',f).forEach(b=>b.onclick=()=>{fresh.splice(+b.dataset.fresh,1);pics()})};pics();
    $$('input[type=file]',f).forEach(i=>i.onchange=async()=>{const files=[...i.files];i.value='';for(const x of files)try{const b=await shrink(x);fresh.push({b,t:now(),u:URL.createObjectURL(new Blob([b],{type:'image/jpeg'}))});pics()}catch(err){fail(err)}});
    const ep=()=>{const l=$('#ep',f);if(!l)return;const x=running(val(f,'s'));l.hidden=!x;if(x)$('span',l).textContent=`Stop "${x.body.slice(0,60)}" at this start time`};ep();
    const keep=()=>{if(!e)localStorage.setItem(DK(sh.id),JSON.stringify({s:val(f,'s'),e:val(f,'e'),b:val(f,'b'),h:val(f,'h')}))};f.oninput=ev=>{if(ev.target.type!=='file')keep();ep()};
    $$('[data-q]',f).forEach(b=>b.onclick=()=>{const t=f.elements.b;t.value=t.value.trim()?t.value.trim()+', '+b.dataset.q.toLowerCase():b.dataset.q;keep()});
    if(e)$('#del',f).onclick=()=>confirmSheet('Delete this entry?',e.body,'Delete',async()=>{await S.patch('log_entries',e.id,{deleted:true});for(const x of old)await S.patch('photos',x.id,{deleted:true});close();toast('Entry deleted',async()=>{try{await S.patch('log_entries',e.id,{deleted:false});for(const x of old)await S.patch('photos',x.id,{deleted:false})}catch(x){fail(x)}})});
    once($('#save',f),async()=>{const s=val(f,'s'),b=val(f,'b')||(fresh.length?'Photo':'');if(!s)return toast('Add a start time');if(!b)return toast('Say what happened first');
      const row={start_time:s,end_time:val(f,'e'),hatch:val(f,'h'),body:b};let eid=e?.id;const sid=e&&f.elements.sid?val(f,'sid'):sh.id;
      if(e){await S.patch('log_entries',e.id,{...row,shift_id:sid});if(sid!==e.shift_id)for(const x of old)await S.patch('photos',x.id,{shift_id:sid})}
      else eid=(await S.add('log_entries',{...row,project_id:sh.project_id,shift_id:sh.id,source:'typed'})).id;
      const prev=running(s);if(prev&&f.elements.endprev.checked)await S.patch('log_entries',prev.id,{end_time:s});
      for(const x of drop)await S.patch('photos',x,{deleted:true});
      while(fresh.length){await S.add('photos',{project_id:sh.project_id,shift_id:sid,entry_id:eid,caption:'',taken_at:fresh[0].t},fresh[0].b);fresh.shift()}
      localStorage.removeItem(DK(sh.id));close();toast('Saved')});
  });
}

/* ---------- cargo ---------- */
function vCargo(p,v){
  const sh=shift();if(!R.lines(p.id).length){v.innerHTML=`<div class="empty"><h1>No cargo yet</h1><p>${boss()?'Add each bill of lading and cargo type with its planned count.':'Cargo appears here once it has been set up.'}</p>${boss()?'<button class="btn" id="al">Add cargo</button>':''}</div>`;if(boss())$('#al').onclick=()=>lineForm();return}
  if(!sh)return noShift(v);
  const ts=R.totals(p.id,sh,report()?.line_notes||{}),bls=[...new Set(ts.map(t=>t.bl))];
  v.innerHTML=shiftBar(sh)+lockNote()+bls.map(b=>`<section class="card"><h3>${b?'B/L '+esc(b):'No bill of lading'}</h3>${ts.filter(t=>t.bl===b).map(t=>{const done=t.now+t.prev;return `<div class="cl"><button class="ci" data-l="${t.id}"><b>${esc(t.cargo)}</b><span class="nums"><strong>${done}</strong> of ${t.planned} ${esc(t.unit)}</span><span class="bar"><i style="width:${Math.min(100,t.planned?done/t.planned*100:0)}%"></i></span><span class="sub">This shift ${t.now} · ${t.left<0?`<u>${-t.left} over plan</u>`:t.left+' left'}${t.hold?' · '+esc(t.hold):''}</span>${t.note?`<span class="sub">* ${esc(t.note)}</span>`:''}</button><button class="one" data-one="${t.id}" aria-label="Count one ${esc(t.cargo)}">+1</button></div>`}).join('')}</section>`).join('')+'<p class="hint">Tap a cargo to add more than one, fix a count or leave a note.</p>';
  bindShift();$$('[data-l]',v).forEach(b=>b.onclick=()=>countSheet(b.dataset.l));
  $$('[data-one]',v).forEach(b=>b.onclick=async()=>{try{const l=S.get('cargo_lines',b.dataset.one);const c=await count(l.id,1,'');const t=R.totals(p.id,sh).find(x=>x.id===l.id);toast(`${l.cargo}: ${t.now+t.prev} of ${l.planned}`,()=>S.patch('counts',c.id,{deleted:true}).catch(fail))}catch(e){fail(e)}});
}
const count=(line,qty,hatch)=>{const sh=shift();return S.add('counts',{project_id:sh.project_id,shift_id:sh.id,line_id:line,qty,hatch,counted_at:now()})};
function countSheet(id){
  const sh=shift(),l=S.get('cargo_lines',id),t=()=>R.totals(sh.project_id,sh,report()?.line_notes||{}).find(x=>x.id===id);let n=1;
  sheet(l.cargo,`<p class="mute">${l.bl?'B/L '+esc(l.bl)+' · ':''}${esc(sh.name)}, ${esc(R.shortDay(sh.day))}</p><div class="four"></div>
  <div class="step"><button type="button" data-d="-1" aria-label="One less">−</button><input name="n" type="number" inputmode="numeric" min="1" value="1" aria-label="How many"><button type="button" data-d="1" aria-label="One more">+</button></div>
  <div class="chips mid">${[5,10,20].map(x=>`<button type="button" data-n="${x}">${x}</button>`).join('')}<button type="button" data-n="all">All that's left</button></div>
  ${field('Hatch (optional)','h','','placeholder="e.g. 2" maxlength="20"')}<button type="button" class="btn wide" id="addc">Add to this shift</button>
  <h3 class="mt">Counted this shift</h3><ul class="hist"></ul>
  <label class="f">Note for the report (optional)<textarea name="note" rows="2" placeholder="Why the count differs from the plan">${esc(t().note)}</textarea></label><div class="btns"><button type="button" class="btn line" id="nt">Save note</button></div>`,f=>{
    const inp=f.elements.n,num=()=>Math.floor(+inp.value)||0;
    const paint=()=>{const x=t();$('.four',f).innerHTML=[['Planned',x.planned],['Previous',x.prev],['This shift',x.now],['Left',x.left]].map(([k,q])=>`<div><b>${q}</b>${k}</div>`).join('');
      const cs=S.all('counts').filter(c=>c.shift_id===sh.id&&c.line_id===id).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
      $('.hist',f).innerHTML=cs.map(c=>`<li><b>+${c.qty}</b><span>${mil(c.counted_at)}${c.hatch?', hatch '+esc(c.hatch):''}<small>${esc(S.memberName(c.created_by)||S.me().name)}</small></span><button type="button" data-rm="${c.id}">Remove</button></li>`).join('')||'<li class="mute">Nothing yet.</li>';
      $$('[data-rm]',f).forEach(b=>once(b,async()=>{await S.patch('counts',b.dataset.rm,{deleted:true});paint()}))};paint();
    $$('[data-d]',f).forEach(b=>b.onclick=()=>{inp.value=Math.max(1,num()+ +b.dataset.d)});$$('[data-n]',f).forEach(b=>b.onclick=()=>{inp.value=b.dataset.n==='all'?Math.max(1,t().left):b.dataset.n});
    once($('#addc',f),async()=>{const q=num();if(q<1||q>99999)return toast('Enter a number above zero');await count(id,q,val(f,'h'));inp.value=1;paint();const x=t();toast(x.left<0?`Added ${q}. That is ${-x.left} over the plan.`:`Added ${q}, ${x.left} left`)});
    once($('#nt',f),async()=>{await note(sh,id,val(f,'note'));toast('Note saved')});
  });
}
async function ensure(sh){return S.get('reports',sh.id)||S.add('reports',{id:sh.id,project_id:sh.project_id,status:'draft',remarks:'',line_notes:{}})}
async function note(sh,line,text){const r=await ensure(sh);const n={...(r.line_notes||{})};if(text)n[line]=text;else delete n[line];return S.patch('reports',sh.id,{line_notes:n})}

/* ---------- report ---------- */
function vReport(p,v){
  const sh=shift();if(!sh)return noShift(v);const r=report(),st=r?.status||'draft',{d}=R.view(sh),me=S.me();
  const open=R.entries(sh).filter(e=>!e.end_time).length,checks=[];
  if(st!=='approved'){if(!d.entries.length)checks.push('The activity log is empty.');if(open>0)checks.push(open===1?'One entry has no stop time.':open+' entries have no stop time.');if(!sh.end_time)checks.push('The shift has no finish time.');if(sh.st_hours==null&&sh.ot_hours==null)checks.push('Straight time and overtime hours are blank.');
    d.totals.filter(t=>t.left<0&&!t.note).forEach(t=>checks.push(`${t.cargo} is ${-t.left} over the plan with no note.`))}
  const box={draft:boss()?['Draft','Check it below, then approve it to get the final PDF.']:['Draft','Check it below, then submit it for approval.'],
    submitted:boss()?['Ready for your approval',`${esc(r?.prepared_by||'')} submitted this report.`]:['Submitted','Waiting for approval. You can still fix the log until then.'],
    approved:['Approved',`${esc(r?.approved_by||'')}, ${R.stamp(r?.approved_at)}`]}[st];
  v.innerHTML=shiftBar(sh)+`<section class="card status ${st}"><h2>${box[0]}</h2><p>${box[1]}</p>${st==='draft'&&r?.returned_note?`<div class="note warn">Sent back: ${esc(r.returned_note)}</div>`:''}${R.stale(sh)?'<div class="note warn">The log or counts changed after approval. The report below still shows the approved version.</div>':''}
  ${checks.length?`<ul class="checks">${checks.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}
  <div class="btns">${st!=='approved'?`<button class="btn line" id="ed">${ic('pen')}Hours and remarks</button>`:''}
  ${st==='draft'?(boss()?'<button class="btn" id="ap">Approve report</button>':'<button class="btn" id="su">Submit for approval</button>'):''}
  ${st==='submitted'&&boss()?'<button class="btn line" id="rt">Send back</button><button class="btn" id="ap">Approve report</button>':''}
  ${st==='submitted'&&!boss()?'<button class="btn line" id="wd">Take it back</button>':''}
  ${st==='approved'&&boss()?'<button class="btn line" id="ro">Reopen</button>':''}</div>
  <div class="btns"><button class="btn ${st==='approved'?'':'line'}" id="pdf">${ic('share')}${st==='approved'?'PDF to print or share':'Draft PDF'}</button></div></section>${R.html(sh)}`;
  bindShift();photos(v);const on=(id,fn)=>{const b=$('#'+id);if(b)once(b,fn)};
  on('ed',async()=>hoursSheet(sh));
  on('su',async()=>{await ensure(sh);const t=new Date().toISOString();await S.patch('reports',sh.id,{status:'submitted',prepared_by:me.name,prepared_at:t,submitted_at:t,returned_note:''});toast(S.status().offline?'Saved. It will be submitted when you are back online.':'Submitted for approval')});
  on('wd',async()=>{await S.patch('reports',sh.id,{status:'draft'});toast('Back in draft')});
  on('ap',async()=>{const w=S.status();if(w.failed.length)return syncSheet();await ensure(sh);const go=async()=>{const t=new Date().toISOString(),cur=report();await S.patch('reports',sh.id,{status:'approved',approved_by:me.name,approved_at:t,returned_note:'',...(cur.status==='submitted'?{}:{prepared_by:me.name,prepared_at:t}),snapshot:R.build(S.get('shifts',sh.id))});close();toast('Approved. The PDF is ready.')};
    checks.length?confirmSheet('Approve anyway?',checks.join(' '),'Approve',go,false):await go()});
  on('rt',async()=>sheet('Send back',`<label class="f">What needs fixing<textarea name="m" rows="3"></textarea></label><div class="btns"><button type="button" class="btn" id="ok">Send back</button></div>`,f=>once($('#ok',f),async()=>{await S.patch('reports',sh.id,{status:'draft',returned_note:val(f,'m')||'Please check this report.'});close();toast('Sent back')})));
  on('ro',async()=>confirmSheet('Reopen this report?','It goes back to draft and needs approving again. Copies already printed or shared will not change.','Reopen',async()=>{await S.patch('reports',sh.id,{status:'draft',approved_by:'',approved_at:null,snapshot:null});close()},false));
  on('pdf',async()=>{const o=await R.pdf(sh);if(o.missing)toast(plural(o.missing,'photo')+' could not be included. Try again when online.');await deliver(o.blob,o.name)});
}
function hoursSheet(sh){const r=S.get('reports',sh.id)||{};
  sheet('Hours and remarks',`<div class="f2">${field('Shift start','s',sh.start_time,'type="time"')}${field('Shift finish','e',sh.end_time,'type="time"')}</div><div class="f2">${field('Straight time hours','st',sh.st_hours??'','inputmode="decimal"')}${field('Overtime hours','ot',sh.ot_hours??'','inputmode="decimal"')}</div><label class="f">Remarks<textarea name="m" rows="5" placeholder="e.g. All OT approved by vessel">${esc(r.remarks||'')}</textarea></label><div class="btns foot"><button type="button" class="btn" id="ok">Save</button></div>`,
  f=>once($('#ok',f),async()=>{const h=n=>{const x=val(f,n).replace(',','.');if(!x)return null;if(!/^\d{1,3}(\.\d{1,2})?$/.test(x))throw new Error('Hours should be a number, such as 8.25');return +x};const st=h('st'),ot=h('ot');
    await S.patch('shifts',sh.id,{start_time:val(f,'s'),end_time:val(f,'e'),st_hours:st,ot_hours:ot});const m=val(f,'m');if(m!==(r.remarks||'')){await ensure(sh);await S.patch('reports',sh.id,{remarks:m})}close();toast('Saved')}))}
async function deliver(blob,name){
  const file=new File([blob],name,{type:blob.type});
  const save=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)};
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){
    // sharing needs its own tap once the file is ready
    sheet('Ready to share',`<p class="mute wrapany">${esc(name)}</p><div class="btns"><button type="button" class="btn" id="go">${ic('share')}Print, save or share</button></div>`,f=>{$('#go',f).onclick=()=>navigator.share({files:[file]}).then(close).catch(e=>{if(e.name!=='AbortError'){save();close()}})});
  }else save();
}

/* ---------- job ---------- */
function vJob(p,v){
  const rows=[['Client',p.client],[p.craft||'Vessel',p.vessel],['Voyage',p.voyage],['IMO',p.imo],['Operation',p.operation],['Previous port',p.prev_port],['Port',p.port],['Terminal',p.terminal],['Berth',p.berth],['Docked',R.dock(p.docked_at)],['Side to dock',p.side_to],['Local agent',p.agent],['Linehandlers by stevedore',p.linehandlers]];
  const ls=R.lines(p.id);
  v.innerHTML=`<section class="card"><div class="hd"><h2>${esc(p.ref||'Job details')}</h2>${boss()?'<button class="btn line sm" id="ej">Edit</button>':''}</div><dl class="kv">${rows.map(([k,x])=>`<div><dt>${esc(k)}</dt><dd>${esc(x)||'-'}</dd></div>`).join('')}</dl></section>
  <section class="card"><div class="hd"><h2>Cargo</h2>${boss()?'<button class="btn line sm" id="al">Add cargo</button>':''}</div><ul class="lines">${ls.map(l=>`<li><${boss()?`button data-el="${l.id}"`:'div'}><b>${esc(l.cargo)}</b><span>${l.planned} ${esc(l.unit)}</span><small>${[l.bl&&'B/L '+esc(l.bl),esc(l.hold)].filter(Boolean).join(' · ')}</small></${boss()?'button':'div'}></li>`).join('')||'<li class="mute">No cargo added yet.</li>'}</ul></section>
  <section class="card"><h2>Copy of this job</h2><p>Download the log, counts and hours as a spreadsheet. Photos are not included.</p><button class="btn line" id="xl">${ic('table')}Export to Excel</button></section>
  <section class="card"><h2>${esc(S.me().name)}</h2><p>${esc(S.me().email)}<br>${boss()?'Full access':'Site user. Reports need approval.'}</p><button class="btn line" id="so">Sign out</button></section>`;
  if(boss()){$('#ej').onclick=()=>jobForm(p);$('#al').onclick=()=>lineForm();$$('[data-el]',v).forEach(b=>b.onclick=()=>lineForm(b.dataset.el))}
  once($('#xl'),async()=>{const o=R.xlsx(p.id);await deliver(o.blob,o.name)});
  $('#so').onclick=()=>{const s=S.status(),n=s.waiting+s.failed.length;confirmSheet('Sign out?',n?`${plural(n,'change')} on this phone ${n===1?'has':'have'} not reached the server. Signing out deletes ${n===1?'it':'them'}.`:'Everything is on the server. This phone\'s copy will be removed.',n?'Delete and sign out':'Sign out',async()=>{await S.signOut();Object.keys(localStorage).filter(k=>k.startsWith('its-')).forEach(k=>localStorage.removeItem(k));ui={tab:'log',pid:null,sid:null};close()})};
}
function jobForm(p){const g=p||{operation:'Discharge',craft:'Vessel'};
  sheet(p?'Edit job':'New job',`${field('Project number','ref',g.ref,'placeholder="ITS20260000" autocapitalize="characters"')}${field('Client','client',g.client)}
  <div class="f2">${pick('Type','craft',g.craft,['Vessel','Barge'])}${pick('Operation','operation',g.operation,['Discharge','Load','Load and discharge'])}</div>${field('Vessel or barge name','vessel',g.vessel)}
  <div class="f2">${field('Voyage','voyage',g.voyage)}${field('IMO (optional)','imo',g.imo,'inputmode="numeric"')}</div><div class="f2">${field('Previous port','prev_port',g.prev_port)}${field('Port','port',g.port)}</div><div class="f2">${field('Terminal','terminal',g.terminal)}${field('Berth','berth',g.berth)}</div>
  ${field('Docked (date and time)','docked_at',g.docked_at,'type="datetime-local"')}<div class="f2">${pick('Side to dock','side_to',g.side_to||'',['','Port side','Starboard side'])}${pick('Linehandlers by stevedore','linehandlers',g.linehandlers||'',['','Yes','No'])}</div>${field('Local steamship agent','agent',g.agent)}
  ${p?`<label class="ck"><input type="checkbox" name="closed" ${p.closed?'checked':''}><span>This job is finished</span></label>`:'<p class="hint">Only the vessel name is needed to start. Fill in the rest when you have it.</p>'}<div class="btns foot"><button type="button" class="btn" id="ok">${p?'Save':'Create job'}</button></div>`,f=>once($('#ok',f),async()=>{
    const o=Object.fromEntries(['ref','client','craft','operation','vessel','voyage','imo','prev_port','port','terminal','berth','docked_at','side_to','linehandlers','agent'].map(k=>[k,val(f,k)]));if(!o.vessel)return toast('Add the vessel or barge name');
    if(p)await S.patch('projects',p.id,{...o,closed:f.elements.closed.checked});else{const n=await S.add('projects',{...o,closed:false});ui={tab:'job',pid:n.id,sid:null};saveUI()}close();toast(p?'Saved':'Job created. Add the cargo next.')}))}
function lineForm(id){const p=job(),l=id?S.get('cargo_lines',id):null,ls=R.lines(p.id),last=ls[ls.length-1];
  sheet(l?'Edit cargo':'Add cargo',`${field('Bill of lading number','bl',l?l.bl:last?.bl||'','autocapitalize="characters" list="bls"')}<datalist id="bls">${[...new Set(ls.map(x=>x.bl))].map(b=>`<option value="${esc(b)}">`).join('')}</datalist>${field('Cargo','cargo',l?.cargo,'placeholder="e.g. Steel coils"')}<div class="f2">${field('Planned count','planned',l?.planned??'','type="number" inputmode="numeric" min="0"')}${pick('Counted in','unit',l?.unit||'pieces',UNITS)}</div>${field('Hold or location (optional)','hold',l?.hold,'placeholder="e.g. Hold 2, port side"')}
  <div class="btns foot">${l?'<button type="button" class="btn line badt" id="del">Delete</button>':'<button type="button" class="btn line" id="more">Save and add another</button>'}<button type="button" class="btn" id="ok">Save</button></div>`,f=>{
    const save=async()=>{const o={bl:val(f,'bl'),cargo:val(f,'cargo'),planned:Math.floor(+val(f,'planned')),unit:val(f,'unit'),hold:val(f,'hold')};if(!o.cargo){toast('Name the cargo');return}if(val(f,'planned')===''||!(o.planned>=0&&o.planned<=999999)){toast('Enter the planned count');return}
      if(l)await S.patch('cargo_lines',l.id,o);else await S.add('cargo_lines',{...o,project_id:p.id,sort:(last?.sort||0)+1});return true};
    once($('#ok',f),async()=>{if(await save()){close();toast('Saved')}});
    if(!l)once($('#more',f),async()=>{if(await save()){toast('Saved');lineForm()}});
    else once($('#del',f),async()=>{if(S.all('counts').some(c=>c.line_id===l.id))return toast('This cargo has counts. Remove those first.');confirmSheet('Delete this cargo?',l.cargo,'Delete',async()=>{await S.patch('cargo_lines',l.id,{deleted:true});close()})})})}

/* ---------- pickers ---------- */
function jobSheet(){sheet('Jobs',`<ul class="pick">${jobs().map(j=>`<li><button type="button" data-j="${j.id}" class="${j.id===job()?.id?'on':''}"><b>${esc(jobName(j))}</b><small>${esc([j.port,j.closed?'Finished':''].filter(Boolean).join(' · '))}</small></button></li>`).join('')}</ul>${boss()?`<button type="button" class="btn line wide" id="nj">${ic('plus')}New job</button>`:''}`,f=>{$$('[data-j]',f).forEach(b=>b.onclick=()=>{ui.pid=b.dataset.j;ui.sid=null;saveUI();close()});if(boss())$('#nj',f).onclick=()=>jobForm()})}
function shiftSheet(){const p=job(),cur=shift(),ss=R.shifts(p.id).reverse();sheet('Shifts',`<ul class="pick">${ss.map(s=>`<li><button type="button" data-s="${esc(s.id)}" class="${s.id===cur.id?'on':''}"><b>${esc(R.shortDay(s.day))}, ${esc(s.name)}</b><small>${plural(R.entries(s).length,'entry').replace('entrys','entries')} · report ${esc(S.get('reports',s.id)?.status||'not started')}</small></button></li>`).join('')}</ul><div class="btns"><button type="button" class="btn line" id="es">Edit this shift</button><button type="button" class="btn" id="ns2">${ic('plus')}New shift</button></div>`,f=>{$$('[data-s]',f).forEach(b=>b.onclick=()=>{ui.pid=p.id;ui.sid=b.dataset.s;saveUI();close()});$('#ns2',f).onclick=()=>shiftForm();$('#es',f).onclick=()=>shiftForm(cur)})}
function shiftForm(s){const p=job();
  sheet(s?'Edit shift':'New shift',s?`${field('Name','name',s.name)}<div class="f2">${field('Start','st',s.start_time,'type="time"')}${field('Finish','en',s.end_time,'type="time"')}</div><div class="btns foot"><button type="button" class="btn line badt" id="del">Delete</button><button type="button" class="btn" id="ok">Save</button></div>`:`<div class="f2">${field('Date','day',today(),'type="date"')}${pick('Shift','no','1',[['1','First shift'],['2','Second shift'],['3','Third shift']])}</div>${field('Start','st','07:00','type="time"')}<div class="btns foot"><button type="button" class="btn" id="ok">Start shift</button></div>`,f=>{
    if(s){once($('#ok',f),async()=>{await S.patch('shifts',s.id,{name:val(f,'name')||s.name,start_time:val(f,'st'),end_time:val(f,'en')});close()});
      once($('#del',f),async()=>{if(R.entries(s).length||S.all('counts').some(c=>c.shift_id===s.id)||S.get('reports',s.id)?.status==='approved')return toast('This shift has entries, counts or an approved report, so it can\'t be deleted.');await S.patch('shifts',s.id,{deleted:true});ui.sid=null;saveUI();close()});return}
    const free=()=>{const d=val(f,'day'),n=[1,2,3].find(n=>!S.get('shifts',`${p.id}:${d}:${n}`));if(n)f.elements.no.value=n;std()};
    f.elements.day.onchange=free;
    const std=()=>{const t=f.elements.st;if(['','07:00','19:00'].includes(t.value))t.value=val(f,'no')==='1'?'07:00':val(f,'no')==='2'?'19:00':''};free();f.elements.no.onchange=std;
    once($('#ok',f),async()=>{const day=val(f,'day'),no=+val(f,'no');if(!day)return toast('Pick a date');const id=`${p.id}:${day}:${no}`;if(S.get('shifts',id))return toast('That shift already exists');
      const o={name:SHIFT[no],start_time:val(f,'st'),end_time:''};if(S.raw('shifts',id))await S.patch('shifts',id,{...o,deleted:false});else await S.add('shifts',{id,project_id:p.id,day,no,...o});ui.pid=p.id;ui.sid=id;saveUI();close();toast('Shift started')})})}
function syncSheet(){const s=S.status(),n=s.waiting;
  sheet('Sync',`${s.failed.length?'':`<p>${s.expired?'Your sign-in has run out. Everything is safe on this phone. Sign in again to send it.':s.offline?`No connection. ${n?plural(n,'change')+' saved on this phone will be sent when you are back online.':'You can keep working. Everything is saved on this phone.'}`:s.problem?esc(s.problem):n?'Sending your changes now.':'Everything is saved on the server.'}</p>`}${s.lastSync?`<p class="mute">Last synced ${esc(R.stamp(s.lastSync))}</p>`:''}
  ${s.failed.length?`<div class="note warn">The server refused ${plural(s.failed.length,'change')}:</div><ul class="checks">${[...new Set(s.failed.map(o=>o.failed))].map(m=>`<li>${esc(m)}</li>`).join('')}</ul><div class="btns"><button type="button" class="btn line badt" id="dc">Discard them</button><button type="button" class="btn" id="rt">Try again</button></div>`:s.expired?'<div class="btns"><button type="button" class="btn" id="si">Sign in</button></div>':'<div class="btns"><button type="button" class="btn line" id="sn">Sync now</button></div>'}`,f=>{
    const b=(id,fn)=>{const x=$('#'+id,f);if(x)once(x,fn)};b('sn',async()=>{await S.sync();close()});b('rt',async()=>{await S.retry();close()});b('dc',async()=>confirmSheet('Discard these changes?','They will be removed from this phone and the server\'s version kept.','Discard',async()=>{await S.discard();close()}));b('si',async()=>{close();gate(true)})})}

/* ---------- sign-in ---------- */
let gating='';
/* a one-time sign-up link looks like  #join=<id>.<code>  (the part after # is never sent to the web host) */
const joinLink=()=>{const m=location.hash.match(/^#join=([a-z0-9]+)\.([A-Za-z0-9]+)$/);return m?{id:m[1],code:m[2]}:null};
const dropLink=()=>history.replaceState(null,'',location.pathname+location.search);
function gate(again){
  if(gating&&!again&&$('#gate'))return;const L=again?null:joinLink();gating=L?'link':'in';$('#tabs').hidden=true;$('#fab').hidden=true;$('#top').innerHTML='<div class="brand"><b>ITS Field Log</b></div>';
  const draw=()=>{$('#view').innerHTML=`<form id="gate"><h1>${gating==='in'?'Sign in':'Set up your account'}</h1>${gating==='in'?'':`<p>${gating==='link'?'Enter your name and email, then choose a password.':'Use the email and invite code you were given, then choose a password.'}</p>`}
    ${gating==='link'?field('Your name, as it should appear on reports','name','','autocomplete="name" maxlength="60" required'):''}${field('Email','email','','type="email" autocomplete="username" autocapitalize="none" required')}${gating!=='new'?'':field('Invite code','code','','autocapitalize="characters" autocomplete="one-time-code" required')}${field(gating==='in'?'Password':'Choose a password (10 characters or more)','pw','',`type="password" autocomplete="${gating==='in'?'current-password':'new-password'}" required`)}
    <p class="err" role="alert"></p><button class="btn wide" type="submit">${gating==='in'?'Sign in':'Create account'}</button><button class="link" type="button">${gating==='in'?'I have an invite code':'I already have an account'}</button></form>`;
    const f=$('#gate');$('.link',f).onclick=()=>{gating=gating==='in'?'new':'in';draw()};
    f.onsubmit=async e=>{e.preventDefault();const b=$('.btn',f),er=$('.err',f);if(b.disabled)return;b.disabled=true;er.textContent='';try{const em=f.elements.email.value,pw=f.elements.pw.value;gating==='in'?await S.signIn(em,pw):gating==='link'?await S.join(em,L.code,pw,L.id,f.elements.name.value):await S.join(em,f.elements.code.value,pw);const viaLink=gating==='link';if(L)dropLink();gating='';render();if(viaLink&&!matchMedia('(display-mode:standalone)').matches)homeTip()}catch(x){er.textContent=x.message==='No connection'?'No connection. You need to be online to sign in.':x.message}b.disabled=false}};
  draw();
}

/* on iPhone the installed app keeps its own sign-in, so say so before they start working in the browser */
const homeTip=()=>sheet('You\'re set up',`<p>For use on site, add this app to your home screen: open the browser\'s Share or menu button, then choose Add to Home Screen. Open it from there and sign in with the same email and password.</p><div class="btns"><button type="button" class="btn" data-close>Got it</button></div>`);

/* ---------- start ---------- */
let queued=false;
S.on(()=>{if(queued)return;queued=true;setTimeout(()=>{queued=false;if(gating||$('#sheet').hidden===false){const p=$('#pill');if(p){const[c,t]=syncPill();p.className=c;p.innerHTML='<i></i>'+esc(t)}return}
  // full redraw only when data moved; otherwise just the sync pill
  const sig=signature();if(sig!==lastSig){lastSig=sig;const y=scrollY;render();scrollTo(0,y)}else if(S.me()){const p=$('#pill');if(p){const[c,t]=syncPill();p.className=c;p.innerHTML='<i></i>'+esc(t)}}},60)});
let lastSig='';
const signature=()=>['projects','cargo_lines','shifts','log_entries','counts','photos','reports'].map(t=>S.all(t).map(r=>r.id+r.updated_at+JSON.stringify(r).length).join()).join('|')+S.me()?.role+JSON.stringify(S.all('reports'))+JSON.stringify(S.all('log_entries').map(e=>[e.body,e.start_time,e.end_time,e.hatch,e.shift_id]))+JSON.stringify(S.all('cargo_lines'))+JSON.stringify(S.all('shifts'))+JSON.stringify(S.all('projects'));
(async()=>{
  try{await S.init()}catch(e){$('#view').innerHTML='<div class="empty"><h1>This browser can\'t store data</h1><p>Turn off private browsing, or open the app from your home screen.</p></div>';return}
  render();S.sync();
  if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
})();
