import {config,ADMIN_EMAIL} from './config.js';
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
if(!config.apiKey){$('#m').textContent='config.js এখনো ভরা হয়নি।';throw 0}
const [{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(n=>import(V+n+'.js')));
const app=initializeApp(config),auth=A.getAuth(app);
const db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
const D=(c,i)=>F.doc(db,c,i),C=c=>F.collection(db,c);
const f=s=>s.split(',').map(x=>x.split(':'));
const G={
students:f('name:নাম,sid:Student ID,cls:Class,year:Academic year,roll:Roll,admit:ভর্তির তারিখ:date,rejoin:Rejoining timeline,gender:Gender'),
contacts:f('phone:Student phone,wa:WhatsApp,fName:বাবার নাম,fPhone:বাবার mobile,mName:মায়ের নাম,mPhone:মায়ের mobile,gName:অন্য guardian,gPhone:Guardian mobile'),
private:f('dob:জন্মতারিখ:date,religion:ধর্ম,brn:Birth registration,email:Gmail,fb:Facebook,addr:বর্তমান ঠিকানা,house:House/Holding,road:Road,paddr:স্থায়ী ঠিকানা,school:বর্তমান school,classTime:Class time,schoolYear:সাল,result:Result,pSchool:আগের school,pClassTime:আগের class time,pYear:আগের সাল,pResult:আগের result,fNid:বাবার NID,fJob:বাবার পেশা,mNid:মায়ের NID,mJob:মায়ের পেশা,gNid:Guardian NID,gJob:Guardian পেশা,refName:Referrer নাম,refPhone:Referrer mobile,refSid:Referrer ID,refRel:সম্পর্ক'),
fees:f('fee:মাসিক বেতন:number')};
const P={sv:'Student দেখা',se:'Student যোগ/বদল',pv:'Phone দেখা',fv:'বেতন দেখা',fe:'বেতন বদল',av:'Attendance (পরের ধাপে)',mv:'Exam mark (পরের ধাপে)',rp:'Report পাঠানো (পরের ধাপে)'};
let me,admin,set={name:'Sohag Academy',address:'Laki Bazar Mor, Enayetnagar, Narayanganj-1421',phone:'01744580583',classes:['Class 6','Class 7','Class 8','SSC Commerce','SSC Science','HSC 1st Year','HSC 2nd Year']};
let cls,list=[],trash=false;
const can=k=>admin||!!me.perms?.[k];
const see=g=>admin||g==='students'&&can('sv')||g==='contacts'&&can('pv')||g==='fees'&&can('fv');
const write=g=>admin||g==='students'&&can('se')||g==='contacts'&&can('se')&&can('pv')||g==='fees'&&can('fe');
const classes=()=>admin?set.classes:me.classes;
const run=fn=>async ev=>{try{await fn(ev)}catch(x){alert('হয়নি: '+x.message)}};
const on=(s,fn)=>{$(s).onclick=run(fn)};
const commit=b=>{b.commit().catch(x=>alert('Save হয়নি: '+x.message))};

function login(msg=''){document.body.className='auth';$('#nav').innerHTML='';$('#m').innerHTML=`<div class="box"><img src="icon.png" alt=""><h1>${e(set.name)}</h1><p>${e(msg||'আপনার account দিয়ে ঢুকুন')}</p><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password"><button class="p" id="go">Login</button></div>`;
 on('#go',()=>A.signInWithEmailAndPassword(auth,$('#em').value.trim(),$('#pw').value))}
const I={Dashboard:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',Students:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 4a4 4 0 010 7M22 21a7 7 0 00-4-6',Teacher:'M12 3l10 5-10 5L2 8zM6 11v5c3 3 9 3 12 0v-5',History:'M3 12a9 9 0 103-7L3 8M3 3v5h5M12 7v5l3 2',Settings:'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M7 16v4',Logout:'M9 4H5v16h4M15 8l4 4-4 4M19 12H9'};
A.onAuthStateChanged(auth,run(async u=>{
 if(!u)return login();
 admin=u.email===ADMIN_EMAIL.toLowerCase();
 me=admin?{name:'Admin'}:(await F.getDoc(D('staff',u.uid))).data();
 if(!me||(!admin&&!me.active)){await A.signOut(auth);return login('আপনার access বন্ধ আছে।')}
 const sr=D('meta','settings'),s=await F.getDocFromCache(sr).catch(()=>F.getDoc(sr));if(s.exists())set={...set,...s.data()};
 F.getDoc(sr).then(n=>{if(n.exists()){set={...set,...n.data()};$('#h').textContent=set.name}}).catch(()=>{});
 $('#h').textContent=set.name;
 const tabs=[['Dashboard',dashboard],['Students',students],...(admin?[['Teacher',staffPage],['History',historyPage],['Settings',settings]]:[]),['Logout',async()=>{await A.signOut(auth);location.reload()}]];
 document.body.className='';
 $('#nav').innerHTML=tabs.map((t,i)=>`<button data-t="${i}"><svg viewBox="0 0 24 24"><path d="${I[t[0]]}"/></svg>${t[0]}</button>`).join('');
 const mark=i=>$$('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t==i));mark(0);
 $$('[data-t]').forEach(b=>b.onclick=run(()=>{mark(b.dataset.t);return tabs[b.dataset.t][1]()}));
 cls=classes()[0];await dashboard();
 if(admin&&Date.now()-(+localStorage.getItem('bk')||0)>7*864e5)$('#m').insertAdjacentHTML('afterbegin','<div class="note">এই device থেকে সাম্প্রতিক backup নেই। Settings থেকে download করুন।</div>')}));

const store={};let watching,paint=()=>{};
function watch(){return watching??=Promise.all(Object.keys(G).filter(g=>see(g)&&(admin||me.classes.length)).map(g=>new Promise((ok,no)=>{
  const q=admin?C(g):F.query(C(g),F.where('cls','in',me.classes.slice(0,30)));
  F.onSnapshot(q,n=>{store[g]=n.docs;ok();paint()},no)})))}
async function load(c){await watch();const m={};
 for(const g in store)for(const d of store[g]){const x=d.data();if(c&&x.cls!==c)continue;(m[d.id]??={id:d.id,raw:{}}).raw[g]=x;Object.assign(m[d.id],x)}
 return Object.values(m).filter(s=>s.name).sort((a,b)=>(+a.roll||999)-(+b.roll||999)||a.name.localeCompare(b.name))}

async function dashboard(){
 const all=can('sv')?(await load()).filter(s=>!s.deleted):[],n=classes().map(c=>[c,all.filter(s=>s.cls===c).length]),mx=Math.max(1,...n.map(x=>x[1])),h=new Date().getHours();
 $('#m').innerHTML=`<div class="head"><h1>Dashboard</h1></div><div class="hero"><h1>${h<12?'Good morning':h<17?'Good afternoon':'Good evening'}, ${e(me.name)}</h1><p>${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</p></div><div class="grid" id="stats"><div class="card stat"><small>Active students</small><b>${all.length}</b></div><div class="card stat"><small>Classes</small><b>${classes().length}</b></div></div><div class="card"><h3>Students by class</h3>${n.map(([c,v])=>`<div class="bar"><span>${e(c)}</span><i style="width:${v/mx*55}%"></i><b>${v}</b></div>`).join('')}</div>`;
 paint=()=>{if($('#stats'))dashboard()}}
const contact=s=>{let d=String(s.wa||s.phone||s.fPhone||s.gPhone||'').replace(/\D/g,'');if(!d)return'';if(d[0]==='0')d='88'+d;return `<em class="acts"><a class="btn call" href="tel:+${d}">Call</a> <a class="btn wa" target="_blank" href="https://wa.me/${d}">WhatsApp</a></em>`};
async function students(){
 if(!can('sv')){$('#m').textContent='Student দেখার access নেই।';return}
 list=await load(cls);
 $('#m').innerHTML=`<div class="head"><h1>${trash?'Trash':'Students'}</h1>${can('se')&&!trash?'<button class="p" id="add">+ নতুন student</button>':''}</div><div class="tabs">${classes().map(c=>`<button data-c="${e(c)}" class="${c===cls?'on':''}">${e(c)}</button>`).join('')}</div><input id="q" placeholder="নাম বা ID দিয়ে খুঁজুন"><div id="l"></div>${admin?`<p><button id="tr">${trash?'← Student list':'Trash দেখুন'}</button></p>`:''}`;
 const draw=()=>{const q=$('#q').value.toLowerCase(),r=list.filter(s=>!!s.deleted===trash&&(s.name+s.sid).toLowerCase().includes(q));
  $('#l').innerHTML=r.length?`<h3>${r.length} জন</h3><div class="wrap">`+r.map(s=>`<div class="row" data-i="${s.id}"><span class="roll" style="flex:none">${e(s.roll)}</span>${s.photo?`<img class="av" src="${s.photo}" loading="lazy" alt="">`:`<i class="av">${e(s.name[0])}</i>`}<span><b>${e(s.name)}</b><br><small>${e(s.sid)}</small></span>${contact(s)}</div>`).join('')+'</div>':`<h3></h3><div class="empty"><b>${trash?'Trash খালি':'কোনো student নেই'}</b>${trash?'':'নতুন student যোগ করুন, বা Settings থেকে পুরনো data আনুন।'}</div>`;
  $$('[data-i]').forEach(x=>x.onclick=ev=>{if(!ev.target.closest('a'))form(list.find(s=>s.id===x.dataset.i))})};
 $('#q').oninput=draw;draw();
 paint=async()=>{if($('#l')){list=await load(cls);if($('#l'))draw()}};
 $$('[data-c]').forEach(b=>b.onclick=run(()=>{cls=b.dataset.c;return students()}));
 if($('#add'))on('#add',()=>form({cls}));
 if($('#tr'))on('#tr',()=>{trash=!trash;return students()})}

const shrink=file=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),k=240/Math.max(i.width,i.height);c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};i.onerror=no;i.src=URL.createObjectURL(file)});
function log(b,action,name,before){b.set(F.doc(C('history')),{at:Date.now(),by:auth.currentUser.uid,who:me.name,action,name,before})}

function form(s){
 const field=(g,[k,l,t])=>{const dis=!write(g)||(k==='cls'&&s.id&&!admin)?'disabled':'';
  return `<label>${l}${k==='cls'?`<select data-k="cls" ${dis}>${classes().map(c=>`<option ${c===s.cls?'selected':''}>${e(c)}</option>`).join('')}</select>`:`<input data-k="${k}" type="${t||'text'}" value="${e(s[k])}" ${dis}>`}</label>`};
 $('#m').innerHTML=Object.entries(G).filter(([g])=>see(g)).map(([g,fs])=>`<h3>${{students:'Student',contacts:'যোগাযোগ',private:'বিস্তারিত',fees:'বেতন'}[g]}</h3><div class="grid">${fs.map(x=>field(g,x)).join('')}</div>`).join('')+(write('students')?'<label>ছবি<input id="ph" type="file" accept="image/*"></label>':'')+`<div class="grid">${Object.keys(G).some(write)?'<button class="p" id="save">Save</button>':''}<button id="back">ফিরে যান</button>${admin&&s.id?`<button id="del">${s.deleted?'ফিরিয়ে আনুন':'Trash-এ দিন'}</button>`:''}</div>`;
 on('#back',students);
 if($('#save'))on('#save',async()=>{
  const v={};$$('[data-k]').forEach(i=>v[i.dataset.k]=i.value.trim());
  if(!v.name&&write('students'))return alert('নাম লিখুন');
  const id=s.id||F.doc(C('students')).id,c=v.cls||s.cls,b=F.writeBatch(db),before={};
  if(write('students')){v.sid||='SA'+String(Date.now()).slice(-6);const p=$('#ph').files[0];v.photo=p?await shrink(p):s.photo||''}
  for(const g in G){if(!write(g))continue;
   const d={cls:c};G[g].forEach(([k])=>d[k]=v[k]??'');
   if(g==='students'){d.photo=v.photo;d.deleted=!!s.deleted}
   before[g]=s.raw?.[g]??null;b.set(D(g,id),d,{merge:true})}
  log(b,s.id?'বদল':'যোগ',v.name||s.name,{id,docs:before});
  await commit(b);cls=c;await students()});
 if($('#del'))on('#del',async()=>{const b=F.writeBatch(db);b.set(D('students',s.id),{deleted:!s.deleted},{merge:true});log(b,s.deleted?'ফেরত':'Trash',s.name,{id:s.id,docs:{students:s.raw.students}});await commit(b);await students()})}

async function historyPage(){
 const h=(await F.getDocs(F.query(C('history'),F.orderBy('at','desc'),F.limit(50)))).docs.map(d=>d.data());
 $('#m').innerHTML='<h3>শেষ ৫০টা বদল</h3>'+h.map((x,i)=>`<div class="row"><span><b>${e(x.name)}</b> (${e(x.action)})<br><small>${e(x.who)}, ${new Date(x.at).toLocaleString()}</small></span><button data-u="${i}">Undo</button></div>`).join('');
 $$('[data-u]').forEach(btn=>btn.onclick=run(async()=>{const x=h[btn.dataset.u];if(!confirm(x.name+' এর এই বদল ফিরিয়ে নেবেন?'))return;
  const b=F.writeBatch(db),{id,docs}=x.before;
  for(const g in docs){if(docs[g])b.set(D(g,id),docs[g]);else if(g==='students')b.set(D(g,id),{deleted:true},{merge:true})}
  log(b,'Undo',x.name,{id,docs:{}});await commit(b);alert('ফিরিয়ে নেওয়া হলো')}))}

async function staffPage(){
 const all=(await F.getDocs(C('staff'))).docs.map(d=>({id:d.id,...d.data()}));
 const edit=(t={perms:{},classes:[],active:true})=>{const box=(a,k,l,on)=>`<label><input type="checkbox" data-${a}="${e(k)}" ${on?'checked':''}> ${e(l)}</label>`;
  $('#m').innerHTML=`<div class="grid"><input id="n" placeholder="নাম" value="${e(t.name)}">${t.id?'':'<input id="em" type="email" placeholder="Email"><input id="pw" placeholder="Password (৬+ অক্ষর)">'}</div><h3>কী করতে পারবেন</h3><div class="chips">${Object.entries(P).map(([k,l])=>box('p',k,l,t.perms[k])).join('')}</div><h3>কোন class</h3><div class="chips">${set.classes.map(c=>box('c',c,c,t.classes.includes(c))).join('')}</div><div class="chips">${box('a','1','Access চালু',t.active)}</div><button class="p" id="save">Save</button>`;
  on('#save',async()=>{let id=t.id,email=t.email;
   if(!id){email=$('#em').value.trim();const a=A.initializeAuth(initializeApp(config,'x'+Date.now()),{persistence:A.inMemoryPersistence});id=(await A.createUserWithEmailAndPassword(a,email,$('#pw').value)).user.uid;await A.signOut(a)}
   await F.setDoc(D('staff',id),{name:$('#n').value.trim(),email,active:$('[data-a]').checked,perms:Object.fromEntries($$('[data-p]').map(i=>[i.dataset.p,i.checked])),classes:$$('[data-c]:checked').map(i=>i.dataset.c)});
   await staffPage()})};
 $('#m').innerHTML='<div class="grid"><button class="p" id="add">নতুন teacher</button></div>'+all.map((t,i)=>`<div class="row" data-i="${i}"><span><b>${e(t.name)}</b><br><small>${e(t.email)}</small></span>${t.active?'চালু':'বন্ধ'}</div>`).join('');
 on('#add',()=>edit());$$('[data-i]').forEach(x=>x.onclick=()=>edit(all[x.dataset.i]))}

function settings(){
 $('#m').innerHTML=`<div class="grid">${f('name:Coaching নাম,address:ঠিকানা,phone:Phone').map(([k,l])=>`<label>${l}<input id="${k}" value="${e(set[k])}"></label>`).join('')}<label>Class (কমা দিয়ে)<input id="cl" value="${e(set.classes.join(', '))}"></label><button class="p" id="save">Save</button></div><h3>পুরনো student আনুন</h3><input type="file" id="imp" accept=".json"><h3>Backup</h3><button id="bk">Backup download</button><h3>Backup থেকে ফিরিয়ে আনুন</h3><input type="file" id="rs" accept=".json">`;
 $('#rs').onchange=run(async ev=>restore(JSON.parse(await ev.target.files[0].text())));
 on('#save',async()=>{set={name:$('#name').value,address:$('#address').value,phone:$('#phone').value,classes:$('#cl').value.split(',').map(x=>x.trim()).filter(Boolean)};await F.setDoc(D('meta','settings'),set);$('#h').textContent=set.name;cls=set.classes[0];alert('Save হলো')});
 $('#imp').onchange=run(async ev=>importOld(JSON.parse(await ev.target.files[0].text())));
 on('#bk',async()=>{const out={};for(const c of [...Object.keys(G),'staff','meta','history'])out[c]=(await F.getDocs(C(c))).docs.map(d=>({id:d.id,...d.data()}));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download='sohag-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();localStorage.setItem('bk',Date.now())})}

async function restore(d){
 if(!d.students||!d.meta)return alert('এটা এই app-এর backup file না');
 if(!confirm('Backup-এর data বর্তমান data-র উপর বসবে। চালিয়ে যাবেন?'))return;
 const all=[...Object.keys(G),'staff','meta','history'].flatMap(c=>(d[c]||[]).map(x=>[c,x]));
 for(let i=0;i<all.length;i+=50){const b=F.writeBatch(db);for(const [c,{id,...v}] of all.slice(i,i+50))b.set(D(c,id),v);await b.commit()}
 alert('ফিরিয়ে আনা হলো')}
async function importOld(d){
 const cn=Object.fromEntries((d.classes||[]).map(c=>[c.id,c.name]));
 let rows;
 if(d.enrollments)rows=d.students.filter(s=>!s.archived).map(s=>({...s,cls:cn[s.classId],admit:s.admission,phone:s.sPhone,addr:s.address,paddr:s.permAddr,fJob:s.fOcc,mJob:s.mOcc,refRel:''}));
 else if(d.pays)rows=d.students.filter(s=>s.active).map(s=>({name:s.name,sid:s.sid,cls:cn[s.cls],admit:s.admit&&s.admit+'-01',phone:s.ph,gPhone:s.gph,fee:s.fees?.at(-1)?.fee}));
 else return alert('পুরনো app-এর backup file না');
 const key=s=>(s.name+'|'+s.cls).toLowerCase().replace(/\s/g,''),old=await load(),free=new Map();
 old.forEach(s=>free.set(key(s),[...free.get(key(s))||[],s]));
 const plan=rows.map(r=>({r,m:free.get(key(r))?.shift()})),same=plan.filter(x=>x.m);
 const found=[...new Set(rows.map(r=>r.cls||'Class নেই'))];
 if(!confirm(`নতুন: ${plan.length-same.length}\nআগের সাথে মিলবে: ${same.map(x=>x.r.name).join(', ')||'নেই'}\nClass: ${found.join(', ')}\n\nআনব?`))return;
 for(let i=0;i<plan.length;i+=100){const b=F.writeBatch(db);
  for(const {r,m} of plan.slice(i,i+100)){const id=m?.id||F.doc(C('students')).id,c=m?.cls||r.cls||'Class নেই';
   for(const g in G){const x={cls:c};G[g].forEach(([k])=>{if(k!=='cls')x[k]=String(m?.[k]||r[k]||'')});if(g==='students'){x.photo=m?.photo||'';x.deleted=!!m?.deleted}b.set(D(g,id),x,{merge:true})}}
  await b.commit()}
 set.classes=[...new Set([...set.classes,...found])];await F.setDoc(D('meta','settings'),set);alert('আনা হলো')}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
