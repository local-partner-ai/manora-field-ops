/* Turns the log and counts into one report object, then into a preview, a PDF or a spreadsheet. */
window.Report=(()=>{
const S=window.Store;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mil=t=>(t||'').replace(':','');
const range=(s,e)=>mil(s)+(e&&e!==s?' - '+mil(e):'');
const mins=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const dateOf=d=>{const[y,m,x]=d.split('-').map(Number);return new Date(y,m-1,x)};
const longDay=d=>dateOf(d).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const shortDay=d=>dateOf(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const stamp=v=>v?new Date(v).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZoneName:'short'}):'';
const dock=v=>v?dateOf(v.slice(0,10)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+' '+mil(v.slice(11,16)):'';
const shifts=pid=>S.all('shifts').filter(s=>s.project_id===pid).sort((a,b)=>a.day.localeCompare(b.day)||a.no-b.no);
const lines=pid=>S.all('cargo_lines').filter(l=>l.project_id===pid).sort((a,b)=>a.sort-b.sort||tie(a,b));
/* a night shift runs past midnight: times well before the start belong to the next morning */
const order=(sh,t)=>{const m=mins(t);if(!sh.start_time)return m;return m<mins(sh.start_time)-240?m+1440:m};
/* last tie-break is the id, so every phone lists things in the same order and a signature stays valid */
const tie=(a,b)=>String(a.created_at).localeCompare(String(b.created_at))||(a.id<b.id?-1:1);
const entries=sh=>S.all('log_entries').filter(l=>l.shift_id===sh.id).sort((a,b)=>order(sh,a.start_time)-order(sh,b.start_time)||tie(a,b));
function totals(pid,sh,notes={}){
  const ss=shifts(pid),at=ss.findIndex(s=>s.id===sh?.id),before=new Set(ss.slice(0,Math.max(0,at)).map(s=>s.id)),live=new Set(ss.map(s=>s.id));
  const cs=S.all('counts').filter(c=>c.project_id===pid&&live.has(c.shift_id));
  return lines(pid).map(l=>{const mine=cs.filter(c=>c.line_id===l.id);
    const now=mine.filter(c=>c.shift_id===sh?.id).reduce((a,c)=>a+c.qty,0),prev=mine.filter(c=>before.has(c.shift_id)).reduce((a,c)=>a+c.qty,0);
    return {id:l.id,bl:l.bl,cargo:l.cargo,unit:l.unit,hold:l.hold,planned:l.planned,now,prev,left:l.planned-now-prev,note:notes[l.id]||''}});
}
const JOB=['ref','name','client','craft','vessel','voyage','imo','prev_port','port','terminal','berth','docked_at','side_to','agent','linehandlers','operation'];
const RT={DAR:'Daily Activity Log',VSR:'Vessel Survey Report',MR:'Mates Receipt'};
/* a daily log belongs to one shift, the others cover the whole job */
const whole=r=>!!r.kind&&r.kind!=='DAR';
const SURVEY=['Hatch covers and coamings','Tank top and deck condition','Lashing points and D-rings','Cargo gear certificates','Stability booklet and lifting plan','Cargo condition on arrival','Seafastening'].map(x=>[x,'Not checked','']);
const VINFO=[['type','Type'],['flag','Flag'],['built','Built'],['loa','LOA'],['beam','Beam'],['draft','Draft'],['dwt','DWT'],['gear','Cargo gear'],['master','Master']];
/* parts of a report that can be left out of the copy that goes to a client */
const SECTIONS={DAR:[['draft','Draft and gangs'],['summary','Summary'],['totals','Cargo totals'],['crew','Personnel'],['photos','Photos'],['scope','Scope for next shift'],['remarks','Remarks']],VSR:[['info','Vessel particulars'],['photos','Photos'],['remarks','Remarks']],MR:[['photos','Photos'],['remarks','General notes']]};
const has=(d,k)=>!d.hide?.includes(k);
/* expected against counted for the whole job, with the problems noted on each cargo */
const check=pid=>{const ss=shifts(pid),live=new Set(ss.map(s=>s.id)),ex=S.all('exceptions').filter(e=>e.project_id===pid);return lines(pid).map(l=>{const got=S.all('counts').filter(c=>c.line_id===l.id&&live.has(c.shift_id)).reduce((a,c)=>a+c.qty,0),mine=ex.filter(e=>e.line_id===l.id).sort(tie);return {l,got,diff:got-l.planned,ex:mine,damaged:mine.filter(e=>e.kind==='Damage').reduce((a,e)=>a+e.qty,0)}})};
/* one row per cargo: what the bill of lading says, what was counted, and what was wrong */
const EXW={Damage:'damaged',Missing:'missing',Extra:'extra',Other:'other'},LB=2204.62;
const receipt=r=>check(r.project_id).map(({l,got,diff,ex})=>{const n=k=>ex.filter(e=>e.kind===k).reduce((a,e)=>a+e.qty,0);
  const said=[diff<0?`${-diff} short`:diff>0?`${diff} over`:'',...ex.filter(e=>e.body||!diff||!['Missing','Extra'].includes(e.kind)).map(e=>`${e.qty} ${EXW[e.kind]}${e.body?': '+e.body:''}`)].filter(Boolean).join('; ');
  return {id:l.id,bl:l.bl,marks:l.marks||'',serial:l.serial||'',cargo:cargoName(l),planned:l.planned,got,exc:Math.max(Math.abs(diff),n('Missing'),n('Extra'))+n('Damage')+n('Other'),mt:l.weight_mt==null?null:+l.weight_mt,cbm:l.cbm==null?null:+l.cbm,auto:said,note:r.line_notes?.[l.id]||said||(r.remarks&&!r.hidden?.includes('remarks')?'See general notes':'None')}});
const sum=(xs,k)=>xs.some(x=>x[k]!=null)?xs.reduce((a,x)=>a+(x[k]||0),0):null;
const num=(v,d=3)=>v==null?'-':(+v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const lineName=id=>{const l=id&&S.raw('cargo_lines',id);return l?(l.bl?l.bl+' ':'')+l.cargo:''};
const hm=iso=>{if(!iso)return '';const d=new Date(iso);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const hours=(a,b)=>Math.max(0,(new Date(b)-new Date(a))/36e5);
const span=(s,e)=>{if(!s||!e)return 0;const d=mins(e)-mins(s);return d<0?d+1440:d};
const signins=shid=>S.all('signins').filter(s=>s.shift_id===shid).sort((a,b)=>new Date(a.time_in)-new Date(b.time_in)||(a.id<b.id?-1:1));
const doWord=op=>op==='Load'?'Load':op==='Discharge'?'Discharge':'Handle';
/* what is left to do, in words, until someone writes their own */
const autoScope=(op,ts)=>{const left=ts.filter(t=>t.left>0);if(!ts.length)return '';if(!left.length)return 'All planned cargo is complete. Clean up and demobilize.';return doWord(op)+' '+left.map(t=>`${t.left} ${cargoName(t)}`).join(', ')+'.'};
const dur=m=>`${Math.floor(m/60)}h ${String(Math.round(m%60)).padStart(2,'0')}m`;
/* photographed notebook pages are kept with the job but only go in a report if someone picks them */
const PAGE='Notebook page',standard=ph=>ph.filter(x=>x.caption!==PAGE);
function content(r){const d=full(r),h=d.hide;
  // what is left out is not stored with the approved copy either
  if(h.includes('draft'))Object.assign(d.shift,{fwd:'',aft:'',gangs:''});if(h.includes('summary'))d.summary='';if(h.includes('totals'))d.totals=[];if(h.includes('crew'))d.crew=[];if(h.includes('photos'))d.photos=[];if(h.includes('scope'))d.scope='';if(h.includes('remarks'))d.remarks='';if(h.includes('info'))d.info={};return d}
function full(r){
  const p=S.get('projects',r.project_id)||{},sh=whole(r)?null:S.get('shifts',r.id);
  const pick=ph=>(r.photo_ids?ph.filter(x=>r.photo_ids.includes(x.id)):standard(ph)).map(x=>({id:x.id,caption:x.caption||'',time:x.taken_at||'',cargo:lineName(x.line_id),body:S.get('log_entries',x.entry_id)?.body||''}));
  const base={v:2,hide:r.hidden||[],kind:r.kind||'DAR',job:Object.fromEntries(JOB.map(k=>[k,p[k]||''])),info:p.vessel_info||{},remarks:r.remarks||''};
  if(!sh){const mr=r.kind==='MR';return {...base,day:r.day,...(mr?{lines:receipt(r).map(({auto,...x})=>x),receipt:{operation:r.receipt?.operation||'',storage:r.receipt?.storage||''}}:{survey:r.survey||SURVEY}),photos:pick(S.all('photos').filter(x=>x.project_id===r.project_id&&(r.photo_ids||[]).includes(x.id)).sort((a,b)=>a.id<b.id?-1:1))}}
  const es=entries(sh),byT=(a,b)=>order(sh,a.taken_at||'00:00')-order(sh,b.taken_at||'00:00')||(a.id<b.id?-1:1);
  const photos=pick(S.all('photos').filter(x=>x.shift_id===sh.id).sort(byT)),ts=totals(p.id,sh,r.line_notes||{});
  const crew=signins(sh.id).map(s=>{const c=S.raw('crew',s.crew_id)||{};return {name:c.name||'',role:c.role||'',company:c.company||'',in:hm(s.time_in),out:hm(s.time_out),h:s.time_out?+hours(s.time_in,s.time_out).toFixed(2):null}});
  const hold=es.filter(e=>['Weather','Delay'].includes(e.kind)).reduce((a,e)=>a+span(e.start_time,e.end_time),0);
  const done=ts.filter(t=>t.now),people=new Set(crew.map(c=>c.name+c.company)).size,mh=crew.reduce((a,c)=>a+(c.h||0),0);
  const summary=[done.length?done.map(t=>`${t.now} ${cargoName(t)}`).join(', ')+' '+({Load:'loaded',Discharge:'discharged'}[p.operation]||'handled'):'No cargo counted',hold?`downtime ${dur(hold)}`:'',people&&!(r.hidden||[]).includes('crew')?`${people} crew signed in${mh?`, ${mh.toFixed(1)} man-hours`:''}`:'',`${es.length} log ${es.length===1?'entry':'entries'}${(r.hidden||[]).includes('photos')?'':`, ${photos.length} photo${photos.length===1?'':'s'}`}`].filter(Boolean).join(' · ');
  return {...base,day:sh.day,number:shifts(p.id).findIndex(s=>s.id===sh.id)+1,
    shift:{day:sh.day,name:sh.name,no:sh.no,start:sh.start_time||'',end:sh.end_time||'',st:sh.st_hours??null,ot:sh.ot_hours??null,fwd:sh.draft_fwd||'',aft:sh.draft_aft||'',gangs:sh.gangs||''},
    summary,totals:ts,entries:es.map(e=>({s:e.start_time,e:e.end_time||'',hatch:e.hatch||'',body:e.body,cargo:lineName(e.line_id)})),crew,photos,scope:r.scope??autoScope(p.operation,ts)};
}
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x);
const print=v=>{const s=canon(v);let a=5381,b=52711;for(let i=0;i<s.length;i++){a=(a*33^s.charCodeAt(i))>>>0;b=(b*31^s.charCodeAt(i))>>>0}return a.toString(36)+b.toString(36)+s.length};
/* a signature covers what was on the report when it was signed */
const signState=r=>!r?.signed?'none':r.signed.of===print(content(r))?'ok':'changed';
const build=r=>({...content(r),sign:signState(r)==='ok'?r.signed:null});
const final=r=>['approved','sent'].includes(r?.status);
const view=r=>final(r)&&r.snapshot?r.snapshot:build(r);
const stale=r=>{if(!(final(r)&&r.snapshot?.v===2))return false;const {sign,...was}=r.snapshot;return canon(content(r))!==canon(was)};
const head=d=>{const j=d.job;return [['Project',j.name],['Client',j.client],[j.craft||'Vessel',[j.vessel,j.imo&&'IMO '+j.imo].filter(Boolean).join(', ')],['Voyage',j.voyage],['Previous port',j.prev_port],['Port',j.port],['Terminal',j.terminal],['Berth',j.berth],['Docked',dock(j.docked_at)],['Side to dock',j.side_to],['Local agent',j.agent],['Linehandlers by stevedore',j.linehandlers]].filter(([k,v])=>v||!['Project','Client'].includes(k))};
const hrs=v=>v==null||v===''?'-':String(+v);
const cargoName=t=>t.cargo+(t.unit&&!t.cargo.toLowerCase().includes(t.unit.toLowerCase())?` (${t.unit})`:'');
const caption=x=>[mil(x.time),x.caption||x.body].filter(Boolean).join('  ');
const groups=ph=>{const g={};ph.forEach(x=>(g[x.cargo||'']??=[]).push(x));return Object.entries(g).sort(([a],[b])=>!a-!b).map(([k,items])=>({label:k||'General',items}))};
const who=r=>r.prepared_by||S.memberName(r.created_by)||'';
const meta=(r,d)=>[['Prepared by',who(r)+(r.prepared_at?', '+stamp(r.prepared_at):'')],...(d.sign?[['Signed',stamp(d.sign.at)]]:[]),...(final(r)?[['Approved by',r.approved_by+', '+stamp(r.approved_at)]]:[])];
const wit=j=>j.craft==='Barge'?'Tug master, sign and stamp':'Captain, sign and stamp';

function html(r){
  const d=view(r),ok=final(r),kv=rows=>`<table class="kv">${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)||'-'}</td></tr>`).join('')}</table>`;
  const cell=(img,n,l)=>`<div><div class="sl">${/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(img||'')?`<img src="${img}" alt="Signature">`:''}</div><b>${esc(n||'')}</b><span>${esc(l)}</span></div>`;
  let b=`<h4>PROJECT</h4>${kv([...head(d),...meta(r,d)].filter(x=>d.kind!=='MR'||x[1]))}`;
  if(d.kind==='MR'){const L=d.lines,t=k=>sum(L,k)||0,wt=x=>[x.mt!=null&&`${num(x.mt)} MT / ${num(x.mt*LB,0)} lbs`,x.cbm!=null&&num(x.cbm)+' CBM'].filter(Boolean).join(' · ');
    b+=`<h4>CARGO RECEIVED</h4>${kv([['Load or discharge',d.job.operation],['Operation',d.receipt.operation],['Storage',d.receipt.storage]])}${L.length?`<table class="tot mr"><tr><th>Cargo</th><th>B/L qty</th><th>Received</th><th>Exceptions</th></tr>${L.map(x=>`<tr><td>${x.bl?`<small>${esc(x.bl)}</small>`:''}${esc(x.cargo)}${x.marks||x.serial?`<small>${esc([x.marks&&'Marks '+x.marks,x.serial&&'Serial '+x.serial].filter(Boolean).join(' · '))}</small>`:''}${wt(x)?`<small>${wt(x)}</small>`:''}</td><td>${x.planned}</td><td><b>${x.got}</b></td><td>${x.exc}</td></tr><tr class="nt"><td colspan="4">${esc(x.note)}</td></tr>`).join('')}<tr class="sum"><td>TOTALS<small>${wt({mt:sum(L,'mt'),cbm:sum(L,'cbm')})}</small></td><td>${t('planned')}</td><td>${t('got')}</td><td>${t('exc')}</td></tr></table>`:'<p class="pre">No cargo entered.</p>'}`}
  if(d.kind==='VSR')b+=`${has(d,'info')?`<h4>VESSEL PARTICULARS</h4>${kv([['Name',d.job.vessel],['IMO',d.job.imo],...VINFO.map(([k,l])=>[l,d.info?.[k]])])}`:''}<h4>SURVEY FINDINGS</h4><table><tr><th>Item</th><th>Condition</th><th>Remarks</th></tr>${d.survey.map(([a,c,n])=>`<tr><td>${esc(a)}</td><td>${esc(c)}</td><td>${esc(n)}</td></tr>`).join('')}</table>`;
  else if(d.kind!=='MR'){const s=d.shift;b+=`<h4>SHIFT</h4>${kv([['Shift',`${s.name}, ${s.start?mil(s.start):'-'} to ${s.end?mil(s.end):'ongoing'}`],['Operation',d.job.operation],['Straight time / overtime',`${hrs(s.st)} h / ${hrs(s.ot)} h`],...(has(d,'draft')?[['Draft (fwd / aft)',s.fwd||s.aft?`${s.fwd||'-'} / ${s.aft||'-'}`:''],['Gangs',s.gangs]]:[])])}
  ${d.summary?`<h4>SUMMARY</h4><p class="pre">${esc(d.summary)}</p>`:''}
  ${has(d,'totals')?`<h4>OPERATIONAL TOTALS</h4>${d.totals.length?`<table class="tot"><tr><th>B/L and cargo</th><th>Planned</th><th>This shift</th><th>Previous</th><th>Left</th></tr>${d.totals.map(t=>`<tr><td>${t.bl?`<small>${esc(t.bl)}</small>`:''}${esc(cargoName(t))}${t.note?`<em>* ${esc(t.note)}</em>`:''}</td><td>${t.planned}</td><td><b>${t.now}</b></td><td>${t.prev}</td><td>${t.left}</td></tr>`).join('')}</table>`:'<p class="pre">No cargo entered.</p>'}`:''}
  <h4>ACTIVITY LOG</h4><table class="act"><tr><th>Time</th><th>Hatch</th><th>Activity</th></tr>${d.entries.map(e=>`<tr><td><b>${range(e.s,e.e)}</b></td><td>${esc(e.hatch)}</td><td>${esc(e.body)}</td></tr>`).join('')||'<tr><td colspan="3">No entries.</td></tr>'}</table>
  ${d.crew?.length?`<h4>PERSONNEL</h4><table class="pers"><tr><th>Name</th><th>Role</th><th>Company</th><th>In</th><th>Out</th><th>Hrs</th></tr>${d.crew.map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.role)}</td><td>${esc(c.company)}</td><td>${mil(c.in)}</td><td>${c.out?mil(c.out):'on site'}</td><td>${c.h==null?'-':c.h.toFixed(1)}</td></tr>`).join('')}</table>`:''}`}
  if(d.photos.length)b+=`<h4>PHOTOS</h4>${groups(d.photos).map(g=>`<div class="pgh">${esc(g.label)}</div><div class="pg">${g.items.map(x=>`<figure><img data-photo="${esc(x.id)}" alt=""><figcaption>${esc(caption(x))}</figcaption></figure>`).join('')}</div>`).join('')}`;
  if(d.scope)b+=`<h4>SCOPE FOR NEXT SHIFT</h4><p class="pre">${esc(d.scope)}</p>`;
  b+=`${has(d,'remarks')?`<h4>${d.kind==='MR'?'GENERAL NOTES':'REMARKS'}</h4><p class="pre">${esc(d.remarks||(d.kind==='MR'?'None.':'No further remarks.'))}</p>`:''}<h4>SIGN-OFF</h4><div class="sig">${cell(d.sign?.img,d.sign?.name,'For Integrated Terminal Services')}${cell(d.sign?.wimg,d.sign?.witness,wit(d.job))}</div>`;
  return `<div class="paper"><div class="ph"><img src="brand/logo-white.png" alt="Integrated Terminal Services"><div class="dt">${RT[d.kind||'DAR'].toUpperCase()}<small>${esc([d.job.ref,shortDay(d.day||d.shift.day),d.number&&'Report '+d.number].filter(Boolean).join(' · '))}</small></div></div><div class="stripe"></div>${ok?'':'<div class="draft">Draft, not approved</div>'}<div class="pb">${b}</div></div>`;
}

const toJPEG=url=>new Promise(res=>{const im=new Image();im.onload=()=>{const s=Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*s;c.height=im.naturalHeight*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res({d:c.toDataURL('image/jpeg',.8),r:c.height/c.width})};im.onerror=()=>res(null);im.src=url});
const plain=s=>String(s??'').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/[\u00a0\u202f]/g,' ').normalize('NFC').replace(/[^\n\x20-\x7e\u00a1-\u00ff]/g,'?');
let logo;
const logoPNG=async()=>{if(logo)return logo;const b=await (await fetch('brand/logo-white.png')).blob();return logo=await new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(b)})};
const fileName=r=>{const d=view(r);return `${(d.job.ref||d.job.vessel||'job').replace(/[^\w-]+/g,'_')}_${RT[d.kind||'DAR'].replace(/ /g,'-')}_${d.day||d.shift.day}${d.shift?'_'+(d.shift.no||d.number):''}${final(r)?'':'_DRAFT'}.pdf`};
async function pdf(r){
  const d=view(r),ok=final(r),L=await logoPNG().catch(()=>null);
  const mr=d.kind==='MR',doc=new window.jspdf.jsPDF({unit:'mm',format:'letter',compress:true,orientation:mr?'landscape':'portrait'}),[W,HT,M]=mr?[279.4,215.9,10]:[215.9,279.4,14],IN=W-2*M;let y=0,missing=0;
  const INK=[13,17,21],BLUE=[0,113,188],GREY=[91,107,125],LINE=[220,226,232];
  const font=(b,s,c=INK)=>{doc.setFont('helvetica',b?'bold':'normal');doc.setFontSize(s);doc.setTextColor(...c)};
  const top=()=>{doc.setFillColor(...INK);doc.rect(0,0,W,25,'F');doc.setFillColor(...BLUE);doc.rect(0,25,W,1.6,'F');if(L)doc.addImage(L,'PNG',M,8,58,9);else{font(1,14,[255,255,255]);doc.text('INTEGRATED TERMINAL SERVICES',M,15)}
    font(1,13,[255,255,255]);doc.text(RT[d.kind||'DAR'].toUpperCase(),W-M,12.5,{align:'right'});font(0,8.5,[190,204,217]);doc.text(plain([d.job.ref,...(mr?[[d.job.vessel,d.job.voyage&&'V. '+d.job.voyage].filter(Boolean).join(' '),d.job.terminal,d.job.port]:[]),shortDay(d.day||d.shift.day)+(mr?', '+d.day.slice(0,4):''),d.number&&'Report '+d.number].filter(Boolean).join('  |  ')),W-M,18.5,{align:'right'});y=35;if(!ok){font(1,9,[176,58,46]);doc.text('DRAFT, NOT APPROVED',M,y-3);y+=3.5}};
  const need=h=>{if(y+h>HT-18){doc.addPage();top()}};
  const H=(t,keep=17)=>{need(keep);font(1,9.5);doc.text(plain(t),M,y,{charSpace:.5});doc.setDrawColor(...INK);doc.setLineWidth(.4);doc.line(M,y+1.7,W-M,y+1.7);y+=4};
  const table=(cols,rows)=>{
    const header=()=>{doc.setFillColor(238,242,246);doc.rect(M,y,IN,6,'F');font(1,8.5);let x=M;cols.forEach(c=>{doc.text(c.h,c.r?x+c.w-2:x+2,y+4.1,{align:c.r?'right':'left'});x+=c.w});y+=6};header();
    for(const row of rows){font(0,9);const cells=row.map((c,i)=>doc.splitTextToSize(plain(c),cols[i].w-4));const n=Math.max(...cells.map(c=>c.length));
      // a very long entry runs on over as many pages as it needs
      for(let at=0;at<n;){let fit=Math.floor((HT-18-y-2.4)/4);if(fit<Math.min(n-at,3)){doc.addPage();top();header();fit=Math.floor((HT-18-y-2.4)/4)}const take=Math.min(fit,n-at);let x=M;cells.forEach((c,i)=>{font(!!cols[i].b,9);const part=c.slice(at,at+take);if(part.length)doc.text(part,cols[i].r?x+cols[i].w-2:x+2,y+4.1,{align:cols[i].r?'right':'left'});x+=cols[i].w});y+=take*4+2.4;at+=take}
      doc.setDrawColor(...LINE);doc.setLineWidth(.2);doc.line(M,y,W-M,y)}
    y+=6.5};
  const kv=rows=>{const cw=IN/2,LB=43;for(let i=0;i<rows.length;i+=2){const pair=rows.slice(i,i+2).map(([k,v])=>[k,(font(1,9),doc.splitTextToSize(plain(v)||'-',cw-LB-2))]);const h=Math.max(...pair.map(p=>p[1].length))*4+1.6;need(h);pair.forEach(([k,v],j)=>{const x=M+j*cw;font(0,8.5,GREY);doc.text(k,x,y+3);font(1,9);doc.text(v,x+LB,y+3)});y+=h}y+=5};
  const para=t=>{y+=1.5;for(const l of(font(0,9.5),doc.splitTextToSize(plain(t),IN))){need(5);font(0,9.5);doc.text(l,M,y+2);y+=4.4}y+=5};
  /* the receipt keeps the column order of the paper form */
  const grid=(cols,rows,last)=>{const LH=3,header=()=>{const hs=cols.map(c=>c.h.split('\n'));doc.setFillColor(70,80,92);doc.rect(M,y,IN,9,'F');font(1,6.6,[255,255,255]);let x=M;cols.forEach((c,i)=>{const n=hs[i].length;hs[i].forEach((t,k)=>doc.text(t,x+c.w/2,y+5.4+(k-(n-1)/2)*2.8,{align:'center'}));x+=c.w});y+=9};header();
    [...rows,last].forEach(row=>{const tot=row===last;font(tot,7.2);const cs=row.map((c,i)=>doc.splitTextToSize(plain(c),cols[i].w-2.4)),n=Math.max(...cs.map(c=>c.length));
      for(let at=0;at<n;){let fit=Math.floor((HT-18-y-2.6)/LH);if(fit<Math.min(n-at,3)){doc.addPage();top();header();fit=Math.floor((HT-18-y-2.6)/LH)}const take=Math.min(fit,n-at),h=take*LH+2.6;if(tot){doc.setFillColor(255,242,170);doc.rect(M,y,IN,h,'F')}
        let x=M;doc.setDrawColor(150,160,170);doc.setLineWidth(.15);cs.forEach((c,i)=>{const w=cols[i].w,part=c.slice(at,at+take);doc.rect(x,y,w,h);font(tot||cols[i].b,7.2);part.forEach((t,k)=>doc.text(t,cols[i].l?x+1.2:x+w/2,y+3.6+k*LH,{align:cols[i].l?'left':'center'}));x+=w});y+=h;at+=take}});y+=6.5};
  top();
  if(!mr){H('PROJECT');kv([...head(d),...meta(r,d)])}
  if(mr){const X=d.lines,q=k=>String(sum(X,k)||0),mt=sum(X,'mt');
    grid([{h:'BOOKING\nOR B/L',w:26},{h:'MARKS & #S',w:17},{h:'SERIAL\nNUMBER',w:18},{h:'COMMODITY',w:27,l:1},{h:'OBL\nQUANTITY',w:15},{h:'QUANTITY\nRECEIVED',w:15,b:1},{h:'QUANTITY\nEXCEPTIONS',w:16},{h:'TOTAL\nWEIGHT MT',w:16},{h:'TOTAL\nWEIGHT LBS',w:17},{h:'CBM',w:14},{h:'LOAD/\nDISCHARGE',w:16},{h:'OPERATION',w:18},{h:'STORAGE',w:14},{h:'EXCEPTIONS/\nNOTES',w:IN-229,l:1}],
      X.map(x=>[x.bl,x.marks,x.serial,x.cargo,x.planned,x.got,x.exc,num(x.mt),x.mt==null?'-':num(x.mt*LB,0),num(x.cbm),d.job.operation,d.receipt.operation||'-',d.receipt.storage||'-',x.note]),
      ['TOTALS','','','',q('planned'),q('got'),q('exc'),num(mt),mt==null?'-':num(mt*LB,0),num(sum(X,'cbm')),'','','',''])}
  else if(d.kind==='VSR'){if(has(d,'info')){H('VESSEL PARTICULARS');kv([['Name',d.job.vessel],['IMO',d.job.imo],...VINFO.map(([k,l])=>[l,d.info?.[k]])])}H('SURVEY FINDINGS');table([{h:'Item',w:66},{h:'Condition',w:34,b:1},{h:'Remarks',w:IN-100}],d.survey)}
  else{const s=d.shift;const dr=has(d,'draft');H('SHIFT');table([{h:'Shift',w:dr?38:IN-80},{h:'Start',w:20},{h:'Finish',w:20},{h:'ST hours',w:20},{h:'OT hours',w:20},...(dr?[{h:'Draft fwd / aft',w:32},{h:'Gangs',w:IN-150}]:[])],[[s.name,mil(s.start)||'-',mil(s.end)||'-',hrs(s.st),hrs(s.ot),...(dr?[s.fwd||s.aft?`${s.fwd||'-'} / ${s.aft||'-'}`:'-',s.gangs||'-']:[])]]);
    if(d.summary){H('SUMMARY');para(d.summary)}
    if(d.totals.length){H('OPERATIONAL TOTALS: '+(d.job.operation||'').toUpperCase());table([{h:'Bill of lading',w:40},{h:'Cargo',w:IN-120},{h:'Planned',w:20,r:1},{h:'This shift',w:20,r:1,b:1},{h:'Previous',w:20,r:1},{h:'Remaining',w:20,r:1}],d.totals.map(t=>[t.bl,cargoName(t)+(t.note?'\n* '+t.note:''),t.planned,t.now,t.prev,t.left]))}
    H('ACTIVITY LOG');table([{h:'Start / stop',w:28,b:1},{h:'Hatch',w:18},{h:'Activity',w:IN-46}],d.entries.length?d.entries.map(e=>[range(e.s,e.e),e.hatch,e.body]):[['','','No entries.']]);
    if(d.crew?.length){H('PERSONNEL');table([{h:'Name',w:44},{h:'Role',w:40},{h:'Company',w:IN-134},{h:'In',w:16},{h:'Out',w:18},{h:'Hours',w:16,r:1}],d.crew.map(c=>[c.name,c.role,c.company,mil(c.in),c.out?mil(c.out):'on site',c.h==null?'-':c.h.toFixed(1)]))}}
  if(d.scope){H('SCOPE FOR NEXT SHIFT');para(d.scope)}
  if(has(d,'remarks')){H(mr?'GENERAL NOTES':'REMARKS');para(d.remarks||(mr?'None.':'No further remarks.'))}
  need(48);H('SIGN-OFF');y+=20;const sw=(IN-12)/2;
  [[d.sign?.img,d.sign?.name,mr?'Stevedoring representative, Integrated Terminal Services':'For Integrated Terminal Services'],[d.sign?.wimg,d.sign?.witness,wit(d.job)]].forEach(([img,n,l],k)=>{const x=M+k*(sw+12);if(img)try{const p=doc.getImageProperties(img),s=Math.min(sw/p.width,17/p.height);doc.addImage(img,'PNG',x,y-1-p.height*s,p.width*s,p.height*s)}catch(e){}doc.setDrawColor(...INK);doc.setLineWidth(.3);doc.line(x,y,x+sw,y);font(0,8.5,GREY);doc.text(l,x,y+4);doc.text('Name: '+plain(n),x,y+11);doc.text('Date and time: '+(img?plain(stamp(d.sign.at)):''),x,y+16)});y+=26;
  if(d.photos.length){H('PHOTOS',75);const pw=(IN-6)/2,ph=62;
    for(const g of groups(d.photos)){need(ph+14);y+=3;font(1,9);doc.text(plain(g.label),M,y);y+=3;let i=0;
      for(const x of g.items){let j=null;try{j=await toJPEG(await S.photoURL(x.id))}catch(e){}if(!j){missing++;continue}
        if(i%2===0)need(ph+9);const px=M+(i%2)*(pw+6);let w=pw,h=pw*j.r;if(h>ph){h=ph;w=ph/j.r}doc.addImage(j.d,'JPEG',px,y,w,h);font(0,8,GREY);doc.text(doc.splitTextToSize(plain(caption(x)),pw)[0]||'',px,y+ph+4);if(i++%2)y+=ph+9}
      if(i%2)y+=ph+9}}
  const n=doc.getNumberOfPages(),printed=stamp(Date.now());for(let i=1;i<=n;i++){doc.setPage(i);doc.setDrawColor(...LINE);doc.setLineWidth(.2);doc.line(M,HT-13,W-M,HT-13);font(0,7.5,GREY);doc.text(plain(ok?`Prepared by ${who(r)}. Approved by ${r.approved_by}, ${stamp(r.approved_at)}.`:'Draft, not approved.'),M,HT-9);doc.text('Printed '+plain(printed),M,HT-5.5);doc.text(`Page ${i} of ${n}`,W-M,HT-9,{align:'right'})}
  return {blob:doc.output('blob'),missing,name:fileName(r)};
}
/* ---------- Excel ---------- */
const XT='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',safe=p=>(p.ref||p.vessel||'job').replace(/[^\w-]+/g,'_');
function book(){const X=window.XLSX,wb=X.utils.book_new();return {put:(n,rows,w)=>{const ws=X.utils.json_to_sheet(rows.length?rows:[{Empty:'No records'}]);ws['!cols']=w.map(x=>({wch:x}));X.utils.book_append_sheet(wb,ws,n)},file:name=>({blob:new Blob([X.write(wb,{bookType:'xlsx',type:'array'})],{type:XT}),name})}}
const reportOf=s=>S.get('reports',s.id);
const crewRows=ss=>ss.flatMap(s=>signins(s.id).map(x=>{const c=S.raw('crew',x.crew_id)||{};return {Date:s.day,Shift:s.name,Name:c.name,Role:c.role,Company:c.company,'Signed in':hm(x.time_in),'Signed out':x.time_out?hm(x.time_out):'On site',Hours:x.time_out?+hours(x.time_in,x.time_out).toFixed(2):null,'Safety acknowledged':x.ack?'Yes':'No'}}));
function crewXlsx(pid){const b=book();b.put('Crew hours',crewRows(shifts(pid)),[12,16,22,20,24,10,10,8,18]);return b.file(safe(S.get('projects',pid))+'_crew-hours.xlsx')}
function receiptXlsx(r){const d=view(r),X=d.lines,b=book(),row=(x,o)=>({'Booking or B/L':x.bl,'Marks & #s':x.marks,'Serial number':x.serial,Commodity:x.cargo,'OBL quantity':x.planned,'Quantity received':x.got,'Quantity exceptions':x.exc,'Total weight MT':x.mt,'Total weight lbs':x.mt==null?null:Math.round(x.mt*LB),CBM:x.cbm,'Load/discharge':o?d.job.operation:'',Operation:o?d.receipt.operation:'',Storage:o?d.receipt.storage:'','Exceptions/notes':x.note});
  b.put('Mates receipt',X.length?[...X.map(x=>row(x,1)),row({bl:'TOTALS',planned:sum(X,'planned'),got:sum(X,'got'),exc:sum(X,'exc'),mt:sum(X,'mt'),cbm:sum(X,'cbm')})]:[],[22,18,18,30,12,16,18,16,16,10,14,24,12,60]);b.put('Notes',[...head(d).map(([k,v])=>({Field:k,Value:v||''})),{Field:'General notes',Value:has(d,'remarks')?d.remarks:''}],[26,70]);return b.file(fileName(r).replace(/pdf$/,'xlsx'))}
function xlsx(pid,only){
  const p=S.get('projects',pid),all=shifts(pid),ss=only?all.filter(s=>s.id===only):all,last=ss[ss.length-1],b=book();
  b.put('Job',[...JOB.map(k=>({Field:k.replace(/_/g,' '),Value:p[k]||''})),...VINFO.map(([k,l])=>({Field:'vessel '+l.toLowerCase(),Value:(p.vessel_info||{})[k]||''}))],[20,40]);
  b.put('Totals',totals(pid,last,reportOf(last||{})?.line_notes||{}).map(t=>({'Bill of lading':t.bl,Cargo:t.cargo,Unit:t.unit,Hold:t.hold,Planned:t.planned,...(only?{'This shift':t.now,Previous:t.prev}:{Done:t.now+t.prev}),Remaining:t.left,Note:t.note})),[24,30,12,14,10,10,10,10,40]);
  if(!only)b.put('Cargo check',check(pid).map(c=>({'Bill of lading':c.l.bl,Cargo:c.l.cargo,Unit:c.l.unit,Stowed:c.l.hold,'Weight (MT)':c.l.weight_mt==null?null:+c.l.weight_mt,'Volume (CBM)':c.l.cbm==null?null:+c.l.cbm,Marks:c.l.marks,'Serial number':c.l.serial,Expected:c.l.planned,Counted:c.got,Difference:c.diff,Damaged:c.damaged,Notes:c.ex.map(e=>`${e.kind} ${e.qty}${e.body?': '+e.body:''}`).join('; ')})),[24,30,12,24,12,12,18,18,10,10,11,10,60]);
  b.put('Shifts',ss.map(s=>({Date:s.day,Shift:s.name,Start:s.start_time,Finish:s.end_time,'ST hours':s.st_hours,'OT hours':s.ot_hours,'Draft fwd':s.draft_fwd,'Draft aft':s.draft_aft,Gangs:s.gangs,Report:reportOf(s)?.status||'not started',Remarks:reportOf(s)?.remarks||''})),[12,16,8,8,9,9,10,10,20,12,50]);
  b.put('Activity log',ss.flatMap(s=>entries(s).map(e=>({Date:s.day,Shift:s.name,Start:e.start_time,Stop:e.end_time,Hatch:e.hatch,Category:e.kind||'General',Cargo:lineName(e.line_id),Description:e.body,'Logged by':S.memberName(e.created_by),Source:e.source}))),[12,16,8,8,8,11,24,70,18,14]);
  b.put('Counts',ss.flatMap(s=>S.all('counts').filter(c=>c.shift_id===s.id).map(c=>{const l=S.raw('cargo_lines',c.line_id)||{};return {Date:s.day,Shift:s.name,Time:c.counted_at,'Bill of lading':l.bl,Cargo:l.cargo,Quantity:c.qty,Hatch:c.hatch,'Counted by':S.memberName(c.created_by)}})),[12,16,8,24,30,10,8,18]);
  b.put('Crew hours',crewRows(ss),[12,16,22,20,24,10,10,8,18]);
  return b.file(only?`${safe(p)}_daily-log_${last.day}_${last.no}.xlsx`:safe(p)+'_field-log.xlsx');
}
return {whole,receipt,receiptXlsx,esc,mil,range,mins,span,hm,hours,dur,order,longDay,shortDay,stamp,dock,shifts,lines,entries,totals,signins,cargoName,lineName,build,view,stale,signState,print:r=>print(content(r)),final,html,pdf,fileName,xlsx,crewXlsx,RT,SURVEY,VINFO,SECTIONS,check,full,autoScope,PAGE,standard};
})();
