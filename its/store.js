/* Data on the phone first, server second.
   Every change is written to IndexedDB together with a queued operation, then pushed in order when there is a connection. */
window.Store=(()=>{
const {url:URL_,key:KEY}=window.ITS;
const TABLES=['projects','cargo_lines','shifts','crew','signins','objectives','log_entries','counts','photos','reports','exceptions','docs'];
const rows=Object.fromEntries(TABLES.map(t=>[t,new Map()]));
let ops=[],cursors={},members=[],db,auth=null,expired=false,busy=false,again=false,lastSync=null,offline=!navigator.onLine,problem='';
let rev=0;const subs=[];const emit=()=>subs.forEach(f=>f());
const uuid=()=>crypto.randomUUID();
const iso=()=>new Date().toISOString();

/* ---------- IndexedDB ---------- */
const open=()=>new Promise((res,rej)=>{const r=indexedDB.open('its-field-log',1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('rows');d.createObjectStore('ops',{keyPath:'seq',autoIncrement:true});d.createObjectStore('blobs');d.createObjectStore('meta')};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=(stores,mode,fn)=>new Promise((res,rej)=>{const t=db.transaction(stores,mode);let out;out=fn(t);t.oncomplete=()=>res(out);t.onerror=t.onabort=()=>rej(t.error||new Error('Storage is full'))});
const ask=(store,fn)=>new Promise((res,rej)=>{const q=fn(db.transaction(store).objectStore(store));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
const setMeta=(k,v)=>tx(['meta'],'readwrite',t=>{t.objectStore('meta').put(v,k)});

async function init(){
  db=await open();
  const [keys,vals]=await Promise.all([ask('rows',s=>s.getAllKeys()),ask('rows',s=>s.getAll())]);
  keys.forEach((k,i)=>{const [t]=k.split('|');rows[t]&&rows[t].set(vals[i].id,vals[i])});
  ops=await ask('ops',s=>s.getAll());
  cursors=await ask('meta',s=>s.get('cursors'))||{};members=await ask('meta',s=>s.get('members'))||[];lastSync=await ask('meta',s=>s.get('lastSync'))||null;
  try{auth=JSON.parse(localStorage.getItem('its-auth'))}catch(e){}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  addEventListener('online',()=>{offline=false;emit();sync()});
  addEventListener('offline',()=>{offline=true;emit()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  setInterval(()=>{if(!document.hidden)sync()},30000);
}
/* ---------- local writes ---------- */
async function commit(table,row,op,blob){
  const before=rows[table].get(row.id);rows[table].set(row.id,row);ops.push(op);rev++;
  try{
    await tx(['rows','ops','blobs'],'readwrite',t=>{
      t.objectStore('rows').put(row,table+'|'+row.id);
      if(blob)t.objectStore('blobs').put(blob,row.id);
      const q=t.objectStore('ops').add(op);q.onsuccess=()=>{op.seq=q.result};
    });
  }catch(e){if(before)rows[table].set(row.id,before);else rows[table].delete(row.id);ops=ops.filter(o=>o!==op);rev++;emit();throw e}
  emit();sync();return row;
}
const add=(table,fields,blob)=>{const row={id:uuid(),created_at:iso(),deleted:false,...fields};return commit(table,row,{kind:'insert',table,id:row.id,fields:{...row}},blob)};
const patch=(table,id,fields)=>{const old=rows[table].get(id);if(!old)return Promise.resolve();
  const ch={};for(const k in fields)if(JSON.stringify(old[k])!==JSON.stringify(fields[k]))ch[k]=fields[k];
  if(!Object.keys(ch).length)return Promise.resolve(old);
  return commit(table,{...old,...ch},{kind:'patch',table,id,fields:ch})};
const all=t=>[...rows[t].values()].filter(r=>!r.deleted);
const get=(t,id)=>{const r=rows[t].get(id);return r&&!r.deleted?r:null};
const raw=(t,id)=>rows[t].get(id);

/* ---------- server ---------- */
class Net extends Error{}
async function req(path,o={},signed=true){
  const h={apikey:KEY,...(o.headers||{})};if(signed)h.Authorization='Bearer '+auth.access_token;
  let r;try{r=await fetch(URL_+path,{...o,headers:h,signal:AbortSignal.timeout(o.timeout||20000)})}catch(e){throw new Net('No connection')}
  if(r.status>=500||r.status===429||r.status===408)throw new Net('The server is not answering');
  return r;
}
const saveAuth=a=>{auth=a;a?localStorage.setItem('its-auth',JSON.stringify(a)):localStorage.removeItem('its-auth')};
const pickAuth=(j,old={})=>({access_token:j.access_token,refresh_token:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,uid:j.user?.id||old.uid,email:j.user?.email||old.email});
async function refresh(){
  // another tab may already have refreshed
  try{const s=JSON.parse(localStorage.getItem('its-auth'));if(s&&s.refresh_token!==auth.refresh_token&&s.uid===auth.uid){auth=s;if(auth.exp-Date.now()>60000)return}}catch(e){}
  const r=await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refresh_token:auth.refresh_token})},false);
  if(!r.ok){expired=true;throw new Error('Sign in again')}
  saveAuth(pickAuth(await r.json(),auth));
}
async function call(path,o){
  if(auth.exp-Date.now()<60000)await refresh();
  let r=await req(path,o);if(r.status===401){await refresh();r=await req(path,o)}
  if(r.status===401){expired=true;throw new Error('Sign in again')}
  return r;
}
const J={'Content-Type':'application/json'};
async function pushOne(op){
  let r;
  if(op.table==='photos'&&op.kind==='insert'){
    const b=await ask('blobs',s=>s.get(op.id));
    if(b){r=await call('/storage/v1/object/photos/'+op.id+'.jpg',{method:'POST',headers:{'Content-Type':'image/jpeg'},body:b,timeout:60000});
      if(!r.ok){const t=await r.text();if(r.status!==409&&!/duplicate|already exists/i.test(t))return 'The photo could not be uploaded'}}
  }
  if(op.table==='docs'&&op.kind==='insert'){
    const b=await ask('blobs',s=>s.get(op.id));
    if(b){r=await call('/storage/v1/object/docs/'+op.id,{method:'POST',headers:{'Content-Type':op.fields.mime},body:b,timeout:180000});
      if(!r.ok){const t=await r.text();if(r.status!==409&&!/duplicate|already exists/i.test(t))return 'The document could not be uploaded'}}
  }
  if(op.kind==='insert')r=await call('/rest/v1/'+op.table+'?on_conflict=id',{method:'POST',headers:{...J,Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(op.fields)});
  else r=await call('/rest/v1/'+op.table+'?select=id&id=eq.'+encodeURIComponent(op.id),{method:'PATCH',headers:{...J,Prefer:'return=representation'},body:JSON.stringify(op.fields)});
  if(!r.ok){let m='';try{m=(await r.json()).message}catch(e){}return m||'The server refused this change'}
  // the same shift may have been started, then deleted, on another phone: starting it again brings it back
  if(op.table==='shifts'&&op.kind==='insert')await call('/rest/v1/shifts?deleted=is.true&id=eq.'+encodeURIComponent(op.id),{method:'PATCH',headers:J,body:'{"deleted":false}'});
  if(op.kind==='patch'&&!(await r.json()).length)return 'You don\'t have permission for this change';
  return '';
}
async function pull(){
  let changed=false;
  for(const t of TABLES){
    const from=cursors[t]?new Date(new Date(cursors[t])-120000).toISOString():'1970-01-01T00:00:00Z';
    let last=cursors[t]||'';
    for(let off=0;;off+=1000){
      const r=await call(`/rest/v1/${t}?select=*&updated_at=gte.${encodeURIComponent(from)}&order=updated_at.asc,id.asc&limit=1000&offset=${off}`);
      if(!r.ok)throw new Error('Could not load the latest data');
      const list=await r.json();const put=[];
      for(const s of list){
        if(!last||s.updated_at>last)last=s.updated_at;
        const row={...s};for(const o of ops)if(o.table===t&&o.id===s.id&&o.kind==='patch')Object.assign(row,o.fields);
        if(JSON.stringify(rows[t].get(s.id))!==JSON.stringify(row)){rows[t].set(s.id,row);rev++;put.push(row)}
      }
      if(put.length){changed=true;await tx(['rows'],'readwrite',x=>put.forEach(p=>x.objectStore('rows').put(p,t+'|'+p.id)))}
      if(list.length<1000)break;
    }
    cursors[t]=last;
  }
  const r=await call('/rest/v1/members?select=user_id,name,role,removed_at');
  if(r.ok){const m=await r.json();
    // someone whose access was removed gets an empty list: take the job data off this phone
    if(!m.some(x=>x.user_id===auth.uid)){saveAuth(null);await wipe();problem='Your access has been removed. Ask your office if that is a mistake.';return true}
    if(JSON.stringify(m)!==JSON.stringify(members)){members=m;changed=true;rev++;await setMeta('members',m)}}
  lastSync=iso();await setMeta('cursors',cursors);await setMeta('lastSync',lastSync);
  return changed;
}
async function sync(){
  if(!auth||expired||!db)return;if(busy){again=true;return}
  busy=true;problem='';emit();
  const run=async()=>{
    // another tab may have pushed some of these already
    const known=new Set(ops.filter(o=>o.seq)),inDb=new Set(await ask('ops',s=>s.getAllKeys()));ops=ops.filter(o=>!known.has(o)||inDb.has(o.seq));
    for(;;){const op=ops.find(o=>!o.failed&&o.seq);if(!op)break;
      const err=await pushOne(op);
      if(err){op.failed=err;await tx(['ops'],'readwrite',t=>{t.objectStore('ops').put(op)})}
      else{await tx(['ops'],'readwrite',t=>{t.objectStore('ops').delete(op.seq)});ops=ops.filter(o=>o!==op)}
      emit()}
    await pull();offline=false;
  };
  try{if(navigator.locks)await navigator.locks.request('its-sync',run);else await run()}
  catch(e){if(e instanceof Net)offline=true;else problem=e.message}
  busy=false;emit();if(again){again=false;setTimeout(sync,50)}
}
const retry=async()=>{for(const o of ops)if(o.failed){delete o.failed;await tx(['ops'],'readwrite',t=>{t.objectStore('ops').put(o)})}return sync()};
/* drop refused changes and reload the server's version */
const discard=async()=>{const bad=ops.filter(o=>o.failed);
  await tx(['ops','rows'],'readwrite',t=>bad.forEach(o=>{t.objectStore('ops').delete(o.seq);if(o.kind==='insert')t.objectStore('rows').delete(o.table+'|'+o.id)}));
  ops=ops.filter(o=>!o.failed);bad.forEach(o=>o.kind==='insert'&&rows[o.table].delete(o.id));cursors={};rev++;await setMeta('cursors',{});emit();return sync()};

/* ---------- sign-in ---------- */
async function wipe(){rev++;await tx(['rows','ops','blobs','meta'],'readwrite',t=>['rows','ops','blobs','meta'].forEach(s=>t.objectStore(s).clear()));TABLES.forEach(t=>rows[t].clear());ops=[];cursors={};members=[];lastSync=null;Object.keys(urls).forEach(k=>{URL.revokeObjectURL(urls[k]);delete urls[k]})}
async function signIn(email,password){
  const r=await req('/auth/v1/token?grant_type=password',{method:'POST',headers:J,body:JSON.stringify({email:email.trim().toLowerCase(),password})},false);
  if(!r.ok)throw new Error('That email and password don\'t match.');
  const a=pickAuth(await r.json());const prev=await ask('meta',s=>s.get('uid'));
  const m=await req('/rest/v1/members?select=user_id,name,role&user_id=eq.'+a.uid,{headers:{Authorization:'Bearer '+a.access_token}},false);
  const mine=m.ok?await m.json():[];if(!mine.length)throw new Error('This account doesn\'t have access.');
  if(prev&&prev!==a.uid)await wipe();
  saveAuth(a);expired=false;members=mine;await setMeta('uid',a.uid);await setMeta('members',mine);await sync();
}
async function join(email,code,password,link='',name=''){
  const r=await req('/functions/v1/join',{method:'POST',headers:J,body:JSON.stringify({email,code,password,...(link&&{link,name})})},false);
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Could not finish setting up.');
  return signIn(email,password);
}
/* managing people needs a connection, and the server checks that a director is asking */
async function people(action,o={}){const r=await call('/functions/v1/people',{method:'POST',headers:J,body:JSON.stringify({action,...o})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'That did not work. Try again.');return j}
async function signOut(){if(auth)req('/auth/v1/logout?scope=local',{method:'POST'}).catch(()=>{});saveAuth(null);expired=false;await wipe();emit()}

/* ---------- photos ---------- */
const urls={};
async function photoURL(id){if(urls[id])return urls[id];
  let b=await ask('blobs',s=>s.get(id));
  if(!b){const r=await call('/storage/v1/object/authenticated/photos/'+id+'.jpg',{timeout:60000});if(!r.ok)throw new Error('Photo not available yet');b=await r.arrayBuffer();await tx(['blobs'],'readwrite',t=>{t.objectStore('blobs').put(b,id)})}
  return urls[id]=URL.createObjectURL(new Blob([b],{type:'image/jpeg'}))}

/* documents stay on the phone once opened or added, so they work without a signal */
async function docData(id){let b=await ask('blobs',s=>s.get(id));if(!b){const r=await call('/storage/v1/object/authenticated/docs/'+id,{timeout:180000});if(!r.ok)throw new Error('Document not available yet');b=await r.arrayBuffer();await tx(['blobs'],'readwrite',t=>{t.objectStore('blobs').put(b,id)})}return b}
const docSaved=async id=>!!(await ask('blobs',s=>s.getKey(id)));
async function docLink(id){const r=await call('/storage/v1/object/sign/docs/'+id,{method:'POST',headers:J,body:'{"expiresIn":3600}'});if(!r.ok)throw new Error('Document not available yet');return URL_+'/storage/v1'+(await r.json()).signedURL}

return {init,add,patch,all,get,raw,sync,retry,discard,signIn,join,people,signOut,photoURL,docData,docSaved,docLink,uuid,
  on:f=>subs.push(f),
  me:()=>{const m=auth&&members.find(x=>x.user_id===auth.uid);return m?{...m,email:auth.email}:null},
  memberName:id=>members.find(m=>m.user_id===id)?.name||'',
  signedIn:()=>!!auth,rev:()=>rev,members:()=>members,
  status:()=>({offline,busy,expired,problem,waiting:ops.filter(o=>!o.failed).length,failed:ops.filter(o=>o.failed),lastSync})};
})();
