/* Turns the log and counts into one report object, then into a preview, a PDF or a spreadsheet. */
window.Report=(()=>{
const S=window.Store;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mil=t=>(t||'').replace(':','');
const range=(s,e)=>mil(s)+(e?' - '+mil(e):'');
const mins=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const dateOf=d=>{const[y,m,x]=d.split('-').map(Number);return new Date(y,m-1,x)};
const longDay=d=>dateOf(d).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const shortDay=d=>dateOf(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const stamp=v=>v?new Date(v).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZoneName:'short'}):'';
const dock=v=>v?dateOf(v.slice(0,10)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+' '+mil(v.slice(11,16)):'';
const shifts=pid=>S.all('shifts').filter(s=>s.project_id===pid).sort((a,b)=>a.day.localeCompare(b.day)||a.no-b.no);
const lines=pid=>S.all('cargo_lines').filter(l=>l.project_id===pid).sort((a,b)=>a.sort-b.sort||String(a.created_at).localeCompare(String(b.created_at)));
/* a night shift runs past midnight: times well before the start belong to the next morning */
const order=(sh,t)=>{const m=mins(t);if(!sh.start_time)return m;return m<mins(sh.start_time)-240?m+1440:m};
const entries=sh=>S.all('log_entries').filter(l=>l.shift_id===sh.id).sort((a,b)=>order(sh,a.start_time)-order(sh,b.start_time)||String(a.created_at).localeCompare(String(b.created_at)));
function totals(pid,sh,notes={}){
  const ss=shifts(pid),at=ss.findIndex(s=>s.id===sh?.id),before=new Set(ss.slice(0,Math.max(0,at)).map(s=>s.id)),live=new Set(ss.map(s=>s.id));
  const cs=S.all('counts').filter(c=>c.project_id===pid&&live.has(c.shift_id));
  return lines(pid).map(l=>{const mine=cs.filter(c=>c.line_id===l.id);
    const now=mine.filter(c=>c.shift_id===sh?.id).reduce((a,c)=>a+c.qty,0),prev=mine.filter(c=>before.has(c.shift_id)).reduce((a,c)=>a+c.qty,0);
    return {id:l.id,bl:l.bl,cargo:l.cargo,unit:l.unit,hold:l.hold,planned:l.planned,now,prev,left:l.planned-now-prev,note:notes[l.id]||''}});
}
const JOB=['ref','client','craft','vessel','voyage','imo','prev_port','port','terminal','berth','docked_at','side_to','agent','linehandlers','operation'];
function build(sh){
  const p=S.get('projects',sh.project_id),r=S.get('reports',sh.id)||{};
  const es=entries(sh),ph=S.all('photos').filter(x=>x.shift_id===sh.id).sort((a,b)=>order(sh,a.taken_at||'00:00')-order(sh,b.taken_at||'00:00'));
  return {job:Object.fromEntries(JOB.map(k=>[k,p[k]||''])),number:shifts(p.id).findIndex(s=>s.id===sh.id)+1,
    shift:{day:sh.day,name:sh.name,start:sh.start_time||'',end:sh.end_time||'',st:sh.st_hours??null,ot:sh.ot_hours??null},
    totals:totals(p.id,sh,r.line_notes||{}),entries:es.map(e=>({s:e.start_time,e:e.end_time,hatch:e.hatch,body:e.body})),
    photos:ph.map(x=>({id:x.id,caption:x.caption,time:x.taken_at,body:es.find(e=>e.id===x.entry_id)?.body||''})),remarks:r.remarks||''};
}
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x);
/* an approved report is frozen as it was approved */
const view=sh=>{const r=S.get('reports',sh.id);return {d:r?.status==='approved'&&r.snapshot?r.snapshot:build(sh),r}};
const stale=sh=>{const r=S.get('reports',sh.id);return !!(r?.status==='approved'&&r.snapshot&&canon(build(sh))!==canon(r.snapshot))};
const head=d=>{const j=d.job;return [[j.craft||'Vessel',j.vessel],['Voyage',j.voyage],['Previous port',j.prev_port],['Port',j.port],['Terminal',j.terminal],['Berth',j.berth],['Docked',dock(j.docked_at)],['Side to dock',j.side_to],['Local agent',j.agent],['Linehandlers by stevedore',j.linehandlers],['Client',j.client],['IMO',j.imo]].filter(([k,v],i)=>i<10||v)};
const hrs=v=>v==null||v===''?'-':String(+v);
const cargoName=t=>t.cargo+(t.unit&&!t.cargo.toLowerCase().includes(t.unit.toLowerCase())?` (${t.unit})`:'');
const caption=x=>[mil(x.time),x.caption||x.body].filter(Boolean).join('  ');

function html(sh){
  const {d,r}=view(sh),ok=r?.status==='approved';
  const row=c=>`<tr>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`;
  return `<article class="paper"><div class="ph"><b>Integrated Terminal Services</b><div>Daily Activity Log<small>${esc(d.job.ref)} · Report ${d.number}</small></div></div>${ok?'':'<div class="draft">Draft, not approved</div>'}<div class="pb">
  <p class="pd"><b>${esc(longDay(d.shift.day))}</b><br>${esc(d.shift.name)}${d.shift.start?', '+mil(d.shift.start)+' start':''}</p>
  <dl>${head(d).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)||'-'}</dd></div>`).join('')}</dl>
  <h4>Cargo operations: ${esc(d.job.operation)}</h4><table>${row(['Start','Finish','ST hours','OT hours']).replace(/td>/g,'th>')}${row([mil(d.shift.start)||'-',mil(d.shift.end)||'-',hrs(d.shift.st),hrs(d.shift.ot)])}</table>
  <h4>Operational totals</h4>${d.totals.length?`<table class="tot"><tr><th>B/L and cargo</th><th>Planned</th><th>This shift</th><th>Previous</th><th>Left</th></tr>${d.totals.map(t=>`<tr><td>${t.bl?`<small>${esc(t.bl)}</small>`:''}${esc(cargoName(t))}${t.note?`<em>* ${esc(t.note)}</em>`:''}</td><td>${t.planned}</td><td><b>${t.now}</b></td><td>${t.prev}</td><td>${t.left}</td></tr>`).join('')}</table>`:'<p>No cargo entered.</p>'}
  <h4>Activity log</h4><table class="act"><tr><th>Time</th><th>Hatch</th><th>Description</th></tr>${d.entries.map(e=>row([range(e.s,e.e),esc(e.hatch),esc(e.body)])).join('')||'<tr><td colspan="3">No entries yet.</td></tr>'}</table>
  ${d.remarks?`<h4>Remarks</h4><p class="pre">${esc(d.remarks)}</p>`:''}
  ${d.photos.length?`<h4>Photos</h4><div class="pg">${d.photos.map(x=>`<figure><img data-photo="${esc(x.id)}" alt="${esc(x.caption||'Site photo')}"><figcaption>${esc(caption(x))}</figcaption></figure>`).join('')}</div>`:''}
  <h4>Sign-off</h4><div class="sig"><div>Stevedoring representative</div><div>Captain, sign and stamp</div></div>
  <p class="made">${ok?`Prepared by ${esc(r.prepared_by)} ${stamp(r.prepared_at)}. Approved by ${esc(r.approved_by)} ${stamp(r.approved_at)}.`:''}</p></div></article>`;
}

const toJPEG=url=>new Promise(res=>{const im=new Image();im.onload=()=>{const s=Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*s;c.height=im.naturalHeight*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res({d:c.toDataURL('image/jpeg',.8),r:c.height/c.width})};im.onerror=()=>res(null);im.src=url});
const plain=s=>String(s??'').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/[\u00a0\u202f]/g,' ').normalize('NFC').replace(/[^\n\x20-\x7e\u00a1-\u00ff]/g,'?');
async function pdf(sh){
  const {d,r}=view(sh),ok=r?.status==='approved';
  const doc=new window.jspdf.jsPDF({unit:'mm',format:'letter'}),W=215.9,HT=279.4,M=14,IN=W-2*M;let y=0,missing=0;
  const INK=[24,34,45],GREY=[95,107,120],LINE=[205,212,220];
  const font=(b,s,c=INK)=>{doc.setFont('helvetica',b?'bold':'normal');doc.setFontSize(s);doc.setTextColor(...c)};
  const top=()=>{font(1,13);doc.text('Integrated Terminal Services',M,15);font(1,15);doc.text('Daily Activity Log',W-M,15,{align:'right'});font(0,9,GREY);doc.text(plain([d.job.ref,'Report '+d.number,shortDay(d.shift.day)].filter(Boolean).join('  |  ')),W-M,20.5,{align:'right'});if(!ok){font(1,9,[176,58,46]);doc.text('DRAFT, NOT APPROVED',M,20.5)}doc.setDrawColor(...INK);doc.setLineWidth(.6);doc.line(M,24,W-M,24);y=31};
  const need=h=>{if(y+h>HT-18){doc.addPage();top()}};
  const H=(t,keep=16)=>{need(keep);y+=2;font(1,10.5);doc.text(t,M,y);y+=2.2};
  const table=(cols,rows)=>{
    const header=()=>{doc.setFillColor(233,237,242);doc.rect(M,y,IN,6,'F');font(1,8.5);let x=M;cols.forEach(c=>{doc.text(c.h,c.r?x+c.w-2:x+2,y+4.1,{align:c.r?'right':'left'});x+=c.w});y+=6};
    header();
    for(const row of rows){font(0,9);const cells=row.map((c,i)=>doc.splitTextToSize(plain(c),cols[i].w-4));const h=Math.max(...cells.map(c=>c.length))*4+2.4;
      if(y+h>HT-18){doc.addPage();top();header()}
      let x=M;cells.forEach((c,i)=>{font(!!cols[i].b,9);doc.text(c,cols[i].r?x+cols[i].w-2:x+2,y+4.1,{align:cols[i].r?'right':'left'});x+=cols[i].w});
      y+=h;doc.setDrawColor(...LINE);doc.setLineWidth(.2);doc.line(M,y,W-M,y)}
    y+=5};
  top();
  font(1,11);doc.text(longDay(d.shift.day),M,y);font(0,10);doc.text(plain(d.shift.name+(d.shift.start?', '+mil(d.shift.start)+' start':'')),W-M,y,{align:'right'});y+=6;
  const hd=head(d),cw=IN/2;for(let i=0;i<hd.length;i+=2){const pair=hd.slice(i,i+2).map(([k,v])=>[k,(font(0,9),doc.splitTextToSize(plain(v)||'-',cw-46))]);const h=Math.max(...pair.map(p=>p[1].length))*4+1.8;pair.forEach(([k,v],j)=>{const x=M+j*cw;font(0,8.5,GREY);doc.text(k,x,y+3);font(1,9);doc.text(v,x+42,y+3)});y+=h}
  y+=3;
  H('Cargo operations: '+plain(d.job.operation));table([{h:'Start',w:47},{h:'Finish',w:47},{h:'Straight time hours',w:47},{h:'Overtime hours',w:IN-141}],[[mil(d.shift.start)||'-',mil(d.shift.end)||'-',hrs(d.shift.st),hrs(d.shift.ot)]]);
  if(d.totals.length){H('Operational totals');table([{h:'Bill of lading',w:42},{h:'Cargo',w:IN-122},{h:'Planned',w:20,r:1},{h:'This shift',w:20,r:1,b:1},{h:'Previous',w:20,r:1},{h:'Remaining',w:20,r:1}],d.totals.map(t=>[t.bl,cargoName(t)+(t.note?'\n* '+t.note:''),t.planned,t.now,t.prev,t.left]))}
  H('Activity log');table([{h:'Start / stop',w:30},{h:'Hatch',w:20},{h:'Description',w:IN-50}],d.entries.length?d.entries.map(e=>[range(e.s,e.e),e.hatch,e.body]):[['','','No entries.']]);
  if(d.remarks){H('Remarks');font(0,9.5);y+=3;for(const l of doc.splitTextToSize(plain(d.remarks),IN)){need(5);font(0,9.5);doc.text(l,M,y);y+=4.4}y+=3}
  need(44);H('Sign-off');y+=20;const sw=(IN-12)/2;['Stevedoring representative','Captain, sign and stamp'].forEach((t,k)=>{const x=M+k*(sw+12);doc.setDrawColor(...INK);doc.setLineWidth(.3);doc.line(x,y,x+sw,y);font(0,8.5,GREY);doc.text(t,x,y+4);doc.text('Name:',x,y+11);doc.text('Date and time:',x+sw/2,y+11)});y+=18;
  if(d.photos.length){H('Photos',75);y+=2;const pw=(IN-6)/2,ph=62;let i=0;
    for(const x of d.photos){let j=null;try{j=await toJPEG(await S.photoURL(x.id))}catch(e){}if(!j){missing++;continue}
      if(i%2===0)need(ph+9);const px=M+(i%2)*(pw+6);let w=pw,h=pw*j.r;if(h>ph){h=ph;w=ph/j.r}doc.addImage(j.d,'JPEG',px,y,w,h);font(0,8,GREY);doc.text(doc.splitTextToSize(plain(caption(x)),pw)[0]||'',px,y+ph+4);if(i++%2)y+=ph+9}
    if(i%2)y+=ph+9}
  const n=doc.getNumberOfPages(),printed=stamp(Date.now());for(let i=1;i<=n;i++){doc.setPage(i);font(0,7.5,GREY);doc.text(plain(ok?`Prepared by ${r.prepared_by}, ${stamp(r.prepared_at)}. Approved by ${r.approved_by}, ${stamp(r.approved_at)}.`:'Draft, not approved.'),M,HT-11);doc.text(`Printed ${printed}`,M,HT-7.5);doc.text(`Page ${i} of ${n}`,W-M,HT-7.5,{align:'right'})}
  return {blob:doc.output('blob'),missing,name:`${(d.job.ref||'job').replace(/[^\w-]+/g,'_')}_Daily-Activity-Log_${d.shift.day}_${sh.no}${ok?'':'_DRAFT'}.pdf`};
}
function xlsx(pid){
  const X=window.XLSX,p=S.get('projects',pid),wb=X.utils.book_new(),ss=shifts(pid),last=ss[ss.length-1];
  const put=(n,rows,w)=>{const ws=X.utils.json_to_sheet(rows.length?rows:[{Empty:'No records'}]);ws['!cols']=w.map(x=>({wch:x}));X.utils.book_append_sheet(wb,ws,n)};
  put('Job',JOB.map(k=>({Field:k.replace(/_/g,' '),Value:p[k]||''})),[18,40]);
  put('Totals',totals(pid,last).map(t=>({'Bill of lading':t.bl,Cargo:t.cargo,Unit:t.unit,Hold:t.hold,Planned:t.planned,Done:t.now+t.prev,Remaining:t.left})),[24,30,12,14,10,10,10]);
  put('Shifts',ss.map(s=>({Date:s.day,Shift:s.name,Start:s.start_time,Finish:s.end_time,'ST hours':s.st_hours,'OT hours':s.ot_hours,Report:S.get('reports',s.id)?.status||'not started',Remarks:S.get('reports',s.id)?.remarks||''})),[12,16,8,8,9,9,12,50]);
  put('Activity log',ss.flatMap(s=>entries(s).map(e=>({Date:s.day,Shift:s.name,Start:e.start_time,Stop:e.end_time,Hatch:e.hatch,Description:e.body,'Logged by':S.memberName(e.created_by)}))),[12,16,8,8,8,70,18]);
  put('Counts',ss.flatMap(s=>S.all('counts').filter(c=>c.shift_id===s.id).map(c=>{const l=S.raw('cargo_lines',c.line_id)||{};return {Date:s.day,Shift:s.name,Time:c.counted_at,'Bill of lading':l.bl,Cargo:l.cargo,Quantity:c.qty,Hatch:c.hatch,'Counted by':S.memberName(c.created_by)}})),[12,16,8,24,30,10,8,18]);
  return {blob:new Blob([X.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name:`${(p.ref||'job').replace(/[^\w-]+/g,'_')}_field-log.xlsx`};
}
return {esc,mil,range,mins,order,longDay,shortDay,stamp,dock,shifts,lines,entries,totals,build,view,stale,html,pdf,xlsx};
})();
