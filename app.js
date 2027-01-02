import {config,ADMIN_EMAIL} from './config.js';
import {initStore} from './store.js';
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
students:f('name:নাম,sid:Student ID,cls:Class,year:Academic year,roll:Roll,admit:ভর্তির তারিখ:date,status:অবস্থা,rejoin:Rejoining timeline,gender:Gender'),
contacts:f('phone:Student phone,wa:WhatsApp,fName:বাবার নাম,fPhone:বাবার mobile,mName:মায়ের নাম,mPhone:মায়ের mobile,gName:অন্য guardian,gPhone:Guardian mobile'),
private:f('dob:জন্মতারিখ:date,religion:ধর্ম,brn:Birth registration,email:Gmail,fb:Facebook,addr:বর্তমান ঠিকানা,house:House/Holding,road:Road,paddr:স্থায়ী ঠিকানা,school:বর্তমান school,classTime:Class time,schoolYear:সাল,result:Result,pSchool:আগের school,pClassTime:আগের class time,pYear:আগের সাল,pResult:আগের result,fNid:বাবার NID,fJob:বাবার পেশা,mNid:মায়ের NID,mJob:মায়ের পেশা,gNid:Guardian NID,gJob:Guardian পেশা,refName:Referrer নাম,refPhone:Referrer mobile,refSid:Referrer ID,refRel:সম্পর্ক'),
fees:f('fee:মাসিক বেতন:number')};
const P={sv:'Student দেখা',se:'Student যোগ/বদল',pv:'Phone দেখা',fv:'বেতন দেখা',fc:'টাকা নেওয়া',fe:'বেতন বদল',av:'Attendance দেখা ও নেওয়া',mv:'Exam (তৈরি, mark, মোছা)',rp:'Report পাঠানো',hv:'History দেখা (শুধু দেখা, Undo নয়)',st:'Store (order দেখা, টাকা/delivery mark)'};
let me,admin,set={name:'Sohag Academy',address:'Laki Bazar Mor, Enayetnagar, Narayanganj-1421',phone:'01744580583',feeStart:'2027-01',card:false,classes:['Class 6','Class 7','Class 8','SSC Commerce','SSC Science','HSC 1st Year','HSC 2nd Year']};
let cls,list=[],trash=false,st='Active';
const can=k=>admin||!!me.perms?.[k];
const see=g=>admin||g==='students'&&can('sv')||g==='contacts'&&can('pv')||g==='fees'&&can('fv');
const write=g=>admin||g==='students'&&can('se')||g==='contacts'&&can('se')&&can('pv')||g==='fees'&&can('fe');
const classes=()=>admin?set.classes:me.classes;
const run=fn=>async ev=>{try{await fn(ev)}catch(x){alert('হয়নি: '+x.message)}};
const on=(s,fn)=>{$(s).onclick=run(fn)};
const commit=b=>{b.commit().catch(x=>alert('Save হয়নি: '+x.message))};

const shopUI=initStore({F,db,D,C,$,$$,e,on:(s,fn)=>on(s,fn),getSet:()=>set,isAdmin:()=>admin,getMe:()=>me});
function login(msg=''){if(!msg&&location.hash==='#community')return shopUI.community();if(!msg)return studentLogin();staffLogin(msg)}
function staffLogin(msg=''){document.body.className='auth';$('#nav').innerHTML='';$('#m').innerHTML=`<div class="box"><img src="icon.png" alt=""><h1>${e(set.name)}</h1><p>${e(msg||'আপনার account দিয়ে ঢুকুন')}</p><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password"><button class="p" id="go">Login</button></div>`;
 on('#go',()=>A.signInWithEmailAndPassword(auth,$('#em').value.trim(),$('#pw').value))}
const I={Result:'M6 3h9l3 3v15H6zM9 13l2 2 4-4',Store:'M5 8h14l-1 13H6zM9 8a3 3 0 016 0',Community:'M4 5h16v11H9l-5 4z',Exam:'M6 3h9l3 3v15H6zM9 10h6M9 14h6',Dashboard:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',Students:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 4a4 4 0 010 7M22 21a7 7 0 00-4-6','বেতন':'M3 6h18v12H3zM12 9a3 3 0 100 6 3 3 0 000-6z',Attendance:'M5 5h14v16H5zM9 3v4M15 3v4M9 14l2 2 4-4',Report:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',Teacher:'M12 3l10 5-10 5L2 8zM6 11v5c3 3 9 3 12 0v-5',History:'M3 12a9 9 0 103-7L3 8M3 3v5h5M12 7v5l3 2',Settings:'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M7 16v4',Logout:'M9 4H5v16h4M15 8l4 4-4 4M19 12H9'};
A.onAuthStateChanged(auth,run(async u=>{
 if(!u)return login();
 admin=u.email===ADMIN_EMAIL.toLowerCase();
 if(admin)me={name:'Admin'};else{const r=D('staff',u.uid),c=(await F.getDocFromCache(r).catch(()=>null))?.data();
  if(c?.active){me=c;const key=x=>JSON.stringify([x?.active,x?.name,x?.classes,Object.entries(x?.perms||{}).sort()]);
   F.getDocFromServer(r).then(n=>{if(key(n.data())!==key(c))location.reload()}).catch(()=>{})}else me=(await F.getDoc(r)).data()}
 if(!me||(!admin&&!me.active)){await A.signOut(auth);return login('আপনার access বন্ধ আছে।')}
 const sr=D('meta','settings'),s=await F.getDocFromCache(sr).catch(()=>F.getDoc(sr));if(s.exists())set={...set,...s.data()};
 F.getDoc(sr).then(n=>{if(n.exists()){set={...set,...n.data()};$('#h').textContent=set.name}
  if(admin&&!set.fs27){const p={fs27:true,feeStart:set.feeStart>'2027-01'?'2027-01':set.feeStart};Object.assign(set,p);F.setDoc(sr,p,{merge:true}).catch(()=>{})}}).catch(()=>{});
 $('#h').textContent=set.name;
 if(admin)shopUI.syncIds();
 const tabs=[['Dashboard',admin?dashboard:teacherHome],...(can('sv')?[['Students',students]]:[]),...(can('av')?[['Attendance',attendance]]:[]),...(can('fv')&&can('sv')?[['বেতন',feePage]]:[]),...(can('mv')&&can('sv')?[['Exam',examPage]]:[]),...(can('st')?[['Store',shopUI.admin]]:[]),...(admin?[['Report',weeklyPage],['Teacher',staffPage]]:[]),['Community',shopUI.communityAdmin],...(admin||can('hv')?[['History',historyPage]]:[]),...(admin?[['Settings',settings]]:[]),['Logout']];
 document.body.className='';
 $('#nav').innerHTML=tabs.map((t,i)=>`<button data-t="${i}"><svg viewBox="0 0 24 24"><path d="${I[t[0]]}"/></svg>${t[0]}</button>`).join('');
 const mark=i=>{$$('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t==i));barOn(tabs[i][0])};mark(0);
 $$('[data-t]').forEach(b=>b.onclick=run(()=>{if(tabs[b.dataset.t][0]==='Logout')return ask('আবার ঢুকতে email আর password লাগবে।',async()=>{await A.signOut(auth);location.reload()});if(!leave())return;stop?.();mark(b.dataset.t);return tabs[b.dataset.t][1]()}));
 cls=classes()[0];$('#tt').textContent=tabs[0][0];try{await tabs[0][1]()}finally{$('#splash')?.remove()}
 if(admin&&Date.now()-(+localStorage.getItem('bk')||0)>7*864e5)$('#m').insertAdjacentHTML('afterbegin','<div class="note">এই device থেকে সাম্প্রতিক backup নেই। Settings থেকে download করুন।</div>')}));

const store={};let watching,paint=()=>{};
function watch(){return watching??=Promise.all(Object.keys(G).filter(g=>see(g)&&(admin||me.classes.length)).map(g=>new Promise((ok,no)=>{
  const q=admin?C(g):F.query(C(g),F.where('cls','in',me.classes.slice(0,30)));
  F.onSnapshot(q,n=>{store[g]=n.docs;ok();paint();if(admin&&g==='students')soon()},no)})))}
async function load(c){await watch();const m={};
 for(const g in store)for(const d of store[g]){const x=d.data();if(c&&x.cls!==c)continue;(m[d.id]??={id:d.id,raw:{}}).raw[g]=x;Object.assign(m[d.id],x)}
 return Object.values(m).filter(s=>s.name).sort((a,b)=>(+a.roll||999)-(+b.roll||999)||a.name.localeCompare(b.name))}

const barOn=n=>{const k=['Dashboard','Students','বেতন'].includes(n)?n:'More';$$('#bar [data-b]').forEach(x=>x.classList.toggle('on',x.dataset.b===k))};
const tabOn=n=>{$$('[data-t]').forEach(x=>x.classList.toggle('on',x.textContent.trim()===n));barOn(n)};
const go=n=>[...$$('[data-t]')].find(x=>x.textContent.trim()===n)?.click();
const DI={users:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 4a4 4 0 010 7M22 21a7 7 0 00-4-6',absent:'M10 11a4 4 0 100-8 4 4 0 000 8zM3 21a7 7 0 0114 0M16 8l5 5M21 8l-5 5',wallet:'M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l13-4v4M16 14h2',coins:'M4 7c0-4 12-4 12 0S4 11 4 7v10c0 4 12 4 12 0V7M4 12c0 4 12 4 12 0',cap:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',more:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'};
const ic=n=>`<svg viewBox="0 0 24 24"><path d="${DI[n]}"/></svg>`;
function bottomBar(){if($('#bar'))return;const n=document.createElement('nav');n.id='bar';
 n.innerHTML=[['Dashboard','home','Home'],['Students','users','Students'],['বেতন','wallet','Payments'],['More','more','More']].map(([k,i,t])=>`<button data-b="${k}" class="${k==='Dashboard'?'on':''}">${ic(i)}${t}</button>`).join('');
 document.body.append(n);n.querySelectorAll('button').forEach(x=>x.onclick=ev=>{ev.stopPropagation();x.dataset.b==='More'?$('#mb').click():go(x.dataset.b)})}
async function dashboard(){
 await payWatch();const all=(await load()).filter(x=>!x.deleted),att=await attDocs();
 if(!$('[data-t="0"].on'))return;
 bottomBar();
 const act=all.filter(isActive),today=iso(new Date()),day=+today.slice(8),now=new Date(),h=now.getHours();
 const due=all.reduce((a,x)=>a+ledger(x,paidOf(x.id)).due,0),got=PAY.filter(p=>!p.void&&iso(new Date(p.at)).slice(0,7)===nowM()).reduce((a,p)=>a+p.amt,0);
 let absent=0,wait=0;
 for(const c of classes()){const l=act.filter(x=>x.cls===c),x=att.find(a=>a.cls===c&&a.month===today.slice(0,7)),v=l.map(y=>x?.d?.[y.id]?.[day]);
  if(x?.off?.[day]||!l.length)continue;if(v.some(Boolean))absent+=v.filter(y=>y==='A').length;else wait++}
 const stat=(id,icon,n,t,tint)=>`<button class="d-stat" id="${id}"><i class="${tint}">${ic(icon)}</i><span><b>${n}</b><small>${t}</small></span></button>`;
 const money=n=>'৳'+n.toLocaleString('en-IN');
 $('#m').innerHTML=`<div id="dash"><header class="d-head"><img src="icon.png" alt=""><div><b>${e(set.name)}</b><small>Be the best version of yourself.</small></div></header>
 <h1>${h<12?'Good morning':h<17?'Good afternoon':'Good evening'}! 👋</h1><p class="d-date">${now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short',year:'numeric'})}</p>
 <div class="d-grid">${stat('ac','users',act.length,'Total students','t0')}${stat('ab','absent',absent,'Today absent'+(wait?' ('+wait+' class বাকি)':''),'t2')}${stat('mo','wallet',money(got),'This month','t1')}${stat('du','coins',money(due),'Due fees','t3')}</div>
 <button id="take">${ic('wallet')}<span>Collect fee</span><span>→</span></button>
 <div class="d-title"><b>Class overview</b><button id="va">View all ›</button></div>
 <div class="d-grid">${classes().map((c,i)=>`<button class="d-class" data-k="${e(c)}"><i class="c${i%6}">${ic('cap')}</i><span><b>${e(c)}</b><small>${act.filter(x=>x.cls===c).length} Students</small></span></button>`).join('')}</div></div>`;
 const open=c=>{cls=c;st='Active';trash=false;go('Students')};
 $$('[data-k]').forEach(x=>x.onclick=()=>open(x.dataset.k));
 on('#ac',()=>go('Students'));on('#va',()=>go('Students'));on('#ab',()=>{aView='abs';go('Attendance')});
 on('#mo',()=>{aM=nowM();tabOn('বেতন');return accounts()});on('#du',()=>go('বেতন'));
 on('#take',()=>pickFee(all));
 paint=()=>{if($('#dash')&&!$('dialog'))dashboard()}}
function pickFee(all){const box=document.createElement('dialog');box.className='sheet';
 box.innerHTML='<h1>কার বেতন?</h1><input id="fq" placeholder="নাম বা ID লিখুন"><div id="fl"></div><div class="acts2"><button id="fx">বন্ধ করুন</button></div>';
 $('#dash').append(box);const q=box.querySelector('#fq'),l=box.querySelector('#fl');
 const draw=()=>{const t=q.value.toLowerCase();l.innerHTML=all.filter(x=>(x.name+' '+(x.sid||'')).toLowerCase().includes(t)).map(x=>`<div class="arow" data-p="${x.id}"><b>${e(x.name)}<br><small>${e(x.cls)} ${e(x.sid)}</small></b>›</div>`).join('')||'<p class="hint">পাওয়া যায়নি</p>';
  l.querySelectorAll('[data-p]').forEach(r=>r.onclick=run(()=>{box.close();cls=all.find(x=>x.id===r.dataset.p).cls;tabOn('বেতন');return feeCard(r.dataset.p)}))};
 q.oninput=draw;draw();box.querySelector('#fx').onclick=()=>box.close();box.onclose=()=>box.remove();box.showModal()}
async function duesImport(file){needNet();if(!Array.isArray(file))return alert('এটা বকেয়ার file না');
 await payWatch();const all=(await load()).filter(x=>!x.deleted);
 const sum=d=>Object.values(d).reduce((a,v)=>a+v,0),has=(x,r)=>x.cls===r.c&&[r.n,r.b].some(n=>n&&x.name.toLowerCase().includes(n.toLowerCase()));
 $('#m').innerHTML=`<div id="du2"><h1>নাম মিলিয়ে নিন</h1><p class="hint">যাকে পাওয়া যায়নি সে "বাদ" থাকবে। ভুল হলে বদলে দিন।</p>${file.map((r,i)=>{const m=all.filter(x=>has(x,r)),pick=m.length===1?m[0].id:'';
  return `<div class="card d-row"><b>${e(r.n)} (${e(r.c)}): ${tk(sum(r.d))}</b><small>${Object.entries(r.d).map(([k,v])=>e(label(k))+' '+tk(v)).join(', ')}</small><select data-du="${i}"><option value="">বাদ দিন</option>${[...all].sort((a,b)=>(b.cls===r.c)-(a.cls===r.c)).map(x=>`<option value="${x.id}" ${x.id===pick?'selected':''}>${e(x.name)} (${e(x.cls)})${num(x.old)?' আগে লেখা '+num(x.old)+' বদলাবে':''}${paidOf(x.id)?' · আগে জমা আছে':''}</option>`).join('')}</select></div>`}).join('')}<button class="p" id="dsave">Backup নামিয়ে Save করুন</button></div>`;
 on('#dsave',async()=>{needNet();const rows=[...$$('[data-du]')].filter(x=>x.value).map(x=>[file[x.dataset.du],all.find(y=>y.id===x.value)]);
  if(!rows.length)return alert('কাউকে বাছাই করা হয়নি');
  if(new Set(rows.map(x=>x[1].id)).size!==rows.length)return alert('একই student দুইবার বাছাই হয়েছে');
  if(!confirm(rows.length+' জনের পুরনো বকেয়া save হবে, মোট '+rows.reduce((a,[r])=>a+sum(r.d),0)+' ৳। ঠিক আছে?'))return;
  await backup();const b=F.writeBatch(db);
  for(const [r,x] of rows){b.set(D('fees',x.id),{cls:x.cls,oldm:r.d,old:''},{mergeFields:['cls','oldm','old']});log(b,'পুরনো বকেয়া',x.name,{id:x.id,docs:{fees:x.raw.fees||{cls:x.cls}}})}
  await b.commit();alert('Save হলো');go('Dashboard')})}
const contact=s=>{let d=String(s.wa||s.phone||s.fPhone||s.gPhone||'').replace(/\D/g,'');if(!d)return'';if(d[0]==='0')d='88'+d;return `<em class="acts"><a class="btn call" href="tel:+${d}">Call</a> <a class="btn wa" target="_blank" href="https://wa.me/${d}">WhatsApp</a></em>`};
async function students(){
 if(!can('sv')){$('#m').textContent='Student দেখার access নেই।';return}
 list=await load(cls);
 $('#m').innerHTML=`<div class="head"><h1>${trash?'Trash':'Students'}</h1>${can('se')&&!trash?'<button class="p" id="add">+ নতুন student</button>':''}</div><div class="tabs">${classes().map(c=>`<button data-c="${e(c)}" class="${c===cls?'on':''}">${e(c)}</button>`).join('')}</div><div class="tabs" id="sts"></div><input id="q" placeholder="নাম বা ID দিয়ে খুঁজুন"><div id="l"></div>${admin?`<p><button id="tr">${trash?'← Student list':'Trash দেখুন'}</button></p>`:''}`;
 const stOf=s=>isActive(s)?'Active':s.status;
 const draw=()=>{const q=$('#q').value.toLowerCase(),r=list.filter(s=>!!s.deleted===trash&&(trash||stOf(s)===st)&&(s.name+s.sid).toLowerCase().includes(q));
  $('#sts').innerHTML=trash?'':['Active','Inactive','Left'].map(k=>`<button data-st="${k}" class="${k===st?'on':''}">${k} (${list.filter(s=>!s.deleted&&stOf(s)===k).length})</button>`).join('');
  $$('[data-st]').forEach(b=>b.onclick=()=>{st=b.dataset.st;draw()});
  $('#l').innerHTML=r.length?`<h3>${r.length} জন</h3><div class="wrap">`+r.map(s=>`<div class="row" data-i="${s.id}"><span class="roll" style="flex:none">${e(s.roll)}</span>${s.photo?`<img class="av" src="${s.photo}" loading="lazy" alt="">`:`<i class="av">${e(s.name[0])}</i>`}<span><b>${e(s.name)}</b><br><small>${e(s.sid)}${isActive(s)?'':' · '+e(s.status)}</small></span>${contact(s)}</div>`).join('')+'</div>':`<h3></h3><div class="empty"><b>${trash?'Trash খালি':'এই তালিকায় কোনো student নেই'}</b>${trash?'':'নতুন student যোগ করুন, বা Settings থেকে পুরনো data আনুন।'}</div>`;
  $$('[data-i]').forEach(x=>x.onclick=ev=>{if(!ev.target.closest('a'))form(list.find(s=>s.id===x.dataset.i))})};
 $('#q').oninput=draw;draw();
 paint=async()=>{if($('#l')){list=await load(cls);if($('#l'))draw()}};
 $$('[data-c]').forEach(b=>b.onclick=run(()=>{cls=b.dataset.c;return students()}));
 if($('#add'))on('#add',()=>form({cls}));
 if($('#tr'))on('#tr',()=>{trash=!trash;return students()})}

const shrink=file=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),k=240/Math.max(i.width,i.height);c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};i.onerror=no;i.src=URL.createObjectURL(file)});
function log(b,action,name,before){b.set(F.doc(C('activity')),{at:Date.now(),by:auth.currentUser.uid,who:me.name,action,name});b.set(F.doc(C('history')),{at:Date.now(),by:auth.currentUser.uid,who:me.name,action,name,before})}

function form(s){
 const field=(g,[k,l,t])=>{const dis=k==='sid'||!write(g)||(k==='cls'&&s.id&&!admin)?'disabled':'';
  return `<label>${l}${k==='status'?`<select data-k="status" ${dis}>${['Active','Inactive','Left'].map(o=>`<option ${o===s.status?'selected':''}>${o}</option>`).join('')}</select>`:k==='cls'?`<select data-k="cls" ${dis}>${classes().map(c=>`<option ${c===s.cls?'selected':''}>${e(c)}</option>`).join('')}</select>`:`<input data-k="${k}" type="${t||'text'}" value="${e(s[k])}" ${dis}>`}</label>`};
 $('#m').innerHTML=Object.entries(G).filter(([g])=>see(g)).map(([g,fs])=>`<h3>${{students:'Student',contacts:'যোগাযোগ',private:'বিস্তারিত',fees:'বেতন'}[g]}</h3><div class="grid">${fs.map(x=>field(g,x)).join('')}</div>`).join('')+(write('students')?'<label>ছবি<input id="ph" type="file" accept="image/*"></label>':'')+`<div class="grid">${Object.keys(G).some(write)?'<button class="p" id="save">Save</button>':''}<button id="back">ফিরে যান</button>${admin&&s.id?`<button id="del">${s.deleted?'ফিরিয়ে আনুন':'Trash-এ দিন'}</button>`:''}</div>`;
 on('#back',students);
 if($('#save'))on('#save',async()=>{
  const v={};$$('[data-k]').forEach(i=>v[i.dataset.k]=i.value.trim());
  if(!v.name&&write('students'))return alert('নাম লিখুন');
  const id=s.id||F.doc(C('students')).id,c=v.cls||s.cls,b=F.writeBatch(db),before={};
  if(write('students')){if(!s.id)v.admit||=iso(new Date());const p=$('#ph').files[0];v.photo=p?await shrink(p):s.photo||''}
  for(const g in G){if(!write(g))continue;
   const d={cls:c};G[g].forEach(([k])=>d[k]=v[k]??'');
   if(g==='students'){delete d.sid;d.photo=v.photo;d.deleted=!!s.deleted;if(s.id&&v.status)Object.assign(d,await leaveFix({...s,cls:s.cls},statusChange(s,v)))}
   if(g==='fees'&&v.fee!==s.fee)d.own=!!String(v.fee||'').trim();
   if(g==='fees'&&s.fee&&v.fee!==s.fee&&!s.was?.[nowM()])d.was={[nowM()]:s.fee};
   before[g]=s.raw?.[g]??null;b.set(D(g,id),d,{merge:true})}
  log(b,s.id?'বদল':'যোগ',v.name||s.name,{id,docs:before});
  await commit(b);cls=c;await students()});
 if($('#del'))on('#del',async()=>{const b=F.writeBatch(db);b.set(D('students',s.id),{deleted:!s.deleted},{merge:true});log(b,s.deleted?'ফেরত':'Trash',s.name,{id:s.id,docs:{students:s.raw.students}});await commit(b);await students()})}

async function historyPage(){
 if(!admin){const l=(await F.getDocs(F.query(C('activity'),F.orderBy('at','desc'),F.limit(50)))).docs.map(d=>d.data());
  $('#m').innerHTML='<h3>শেষ ৫০টা বদল (শুধু দেখা)</h3>'+(l.map(x=>`<div class="row"><span><b>${e(x.name)}</b> (${e(x.action)})<br><small>${e(x.who)}, ${new Date(x.at).toLocaleString()}</small></span></div>`).join('')||'<p class="hint">এখনো কিছু নেই</p>');return}
 const h=(await F.getDocs(F.query(C('history'),F.orderBy('at','desc'),F.limit(50)))).docs.map(d=>d.data());
 $('#m').innerHTML='<h3>শেষ ৫০টা বদল</h3>'+h.map((x,i)=>`<div class="row"><span><b>${e(x.name)}</b> (${e(x.action)})<br><small>${e(x.who)}, ${new Date(x.at).toLocaleString()}</small></span>${x.before.pay?'':`<button data-u="${i}">Undo</button>`}</div>`).join('');
 $$('[data-u]').forEach(btn=>btn.onclick=run(async()=>{const x=h[btn.dataset.u];if(!confirm(x.name+' এর এই বদল ফিরিয়ে নেবেন?'))return;
  if(x.before.upgrade)return undoUpgrade(x);
  const c=x.before.att?.cls||x.before.docs?.students?.cls;if(c&&!set.classes.includes(c))return alert(c+' নামে এখন কোনো class নেই, তাই Undo করা যাবে না।');
  if(x.before.att){const b=F.writeBatch(db);b.set(D('attendance',x.before.id),slim(x.before.att),{merge:true});log(b,'Undo',x.name,{id:x.before.id,docs:{}});commit(b);return alert('ফিরিয়ে নেওয়া হলো')}
  const b=F.writeBatch(db),{id,docs}=x.before;
  const now=(await load()).find(a=>a.id===id)?.raw.students;if(docs.students&&now?.sid)docs.students={...docs.students,sid:now.sid,...(now.oldSid!==undefined?{oldSid:now.oldSid}:{}),...(now.ids?{ids:now.ids}:{})};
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
 $('#m').innerHTML=`<div class="grid">${f('name:Coaching নাম,address:ঠিকানা,phone:Phone').map(([k,l])=>`<label>${l}<input id="${k}" value="${e(set[k])}"></label>`).join('')}<button class="p" id="save">Save</button></div><h3>বেতন</h3><label>পুরনো বকেয়ার file (dues-2026.json)<input id="du" type="file" accept=".json"></label><label>হিসাব শুরুর মাস<input id="fs" type="month" value="${e(set.feeStart)}"></label><label><input id="cd" type="checkbox" ${set.card?'checked':''}> Card system (আগের মাসেই পরের মাসের বেতন)</label>${set.classes.map(c=>`<label>${e(c)}-এর বেতন<input data-cf="${e(c)}" inputmode="numeric" value="${e(set.classFee?.[c]||'')}"></label>`).join('')}<h3>WhatsApp message</h3><p class="hint">যেখানে যা বসবে: {নাম} {ক্লাস} {টাকা} {মাস} {তারিখ} {বার} {কোচিং}। বেতন চাওয়ায় {মাস} {টাকা}, অনুপস্থিতিতে {তারিখ} {বার}।</p><label>বেতন চাওয়া<textarea data-msg="due" rows="4">${e(set.msg?.due||MSG.due)}</textarea></label><label>অনুপস্থিত<textarea data-msg="absent" rows="4">${e(set.msg?.absent||MSG.absent)}</textarea></label><h3>Student login</h3><p class="hint">Class-এ ৪ সংখ্যার PIN দিলে সেই class-এর student ID + PIN দিয়ে result দেখতে পারবে। খালি রাখলে বন্ধ।</p>${set.classes.map(c=>`<label>${e(c)}-এর PIN<input data-pin="${e(c)}" inputmode="numeric" maxlength="4" value="${e(set.pin?.[c]||'')}"></label>`).join('')}${set.classes.map(c=>`<label>${e(c)}-এর ID code<input data-code="${e(c)}" maxlength="3" value="${e(codeOf(c))}"></label>`).join('')}<p><button id="nid">${set.sidDone?'Student ID দেওয়া হয়ে গেছে':'সবাইকে class অনুযায়ী ID দিন'}</button></p><h3>Class</h3><button id="cm">Class যোগ / নাম বদল / মুছুন</button> <button id="ug">পরের ক্লাসে তুলুন</button><h3>Student data file আনুন</h3><input type="file" id="imp" accept=".json"><h3>Backup</h3><button id="bk">Backup download</button><h3>Backup থেকে ফিরিয়ে আনুন</h3><input type="file" id="rs" accept=".json">`;
 fold();
 $('#rs').onchange=run(async ev=>restore(JSON.parse(await ev.target.files[0].text())));
 on('#save',async()=>{set={...set,name:$('#name').value,address:$('#address').value,phone:$('#phone').value};await F.setDoc(D('meta','settings'),set);$('#h').textContent=set.name;alert('Save হলো')});
 $('#fs').onchange=run(async ev=>{if(ev.target.value)await saveSet({feeStart:ev.target.value})});$('#cd').onchange=run(ev=>saveSet({card:ev.target.checked}));
 $$('[data-msg]').forEach(x=>x.onchange=run(()=>saveSet({msg:{...set.msg,[x.dataset.msg]:x.value}})));
 $$('[data-cf]').forEach(x=>x.onchange=run(async()=>{needNet();const c=x.dataset.cf,v=num(x.value),all=await load();
  const n=all.filter(s=>s.cls===c&&!s.deleted&&!s.own&&s.status!=='Left').length;
  if(v&&!confirm(c+': '+n+' জনের বেতন '+v+' ৳ হবে। আলাদা করে লেখা বেতন বদলাবে না। ঠিক আছে?')){x.value=set.classFee?.[c]||'';return}
  await saveSet({classFee:{...set.classFee,[c]:v?String(v):''}});await applyClassFees(all)}));
 on('#cm',classPage);on('#ug',upgradePage);
 $('#du').onchange=run(async ev=>duesImport(JSON.parse(await ev.target.files[0].text())));
 $('#imp').onchange=run(async ev=>importOld(JSON.parse(await ev.target.files[0].text())));
 on('#bk',backup);on('#nid',newIds);$$('[data-code]').forEach(x=>x.onchange=run(()=>setCode(x.dataset.code,x)));$$('[data-pin]').forEach(x=>x.onchange=run(()=>setPin(x.dataset.pin,x)))}
async function backup(){const out={};for(const c of [...Object.keys(G),'attendance','payments','exams','board','staff','meta','history','activity','items','orders','ids'])out[c]=(await F.getDocs(C(c))).docs.map(d=>({id:d.id,...d.data()}));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download='sohag-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();localStorage.setItem('bk',Date.now())}

async function restore(d){
 if(!d.students||!d.meta)return alert('এটা এই app-এর backup file না');
 if(!confirm('Backup-এর data বর্তমান data-র উপর বসবে। চালিয়ে যাবেন?'))return;
 const all=[...Object.keys(G),'attendance','payments','exams','board','staff','meta','history','activity','items','orders','ids'].flatMap(c=>(d[c]||[]).map(x=>[c,x]));
 for(let i=0;i<all.length;i+=50){const b=F.writeBatch(db);for(const [c,{id,...v}] of all.slice(i,i+50))b.set(D(c,id),v);await b.commit()}
 alert('ফিরিয়ে আনা হলো')}
async function importOld(d){
 const cn=Object.fromEntries((d.classes||[]).map(c=>[c.id,c.name]));
 let rows;
 if(d.sohag)rows=d.students;
 else if(d.enrollments)rows=d.students.filter(s=>!s.archived).map(s=>({...s,cls:cn[s.classId],admit:s.admission,phone:s.sPhone,addr:s.address,paddr:s.permAddr,fJob:s.fOcc,mJob:s.mOcc,refRel:''}));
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
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const slim=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>typeof v!=='object'||Object.keys(v).length));
const isActive=s=>!s.status||s.status==='Active';
const M={P:'উপস্থিত',A:'অনুপস্থিত',L:'দেরি',E:'ছুটি'};
let aView='day',aDate,aMonth,brush='P',dirty=false,stop;
const leave=()=>{if(dirty&&!confirm('Save না করা লেখা আছে। বাদ দিয়ে যাবেন?'))return false;dirty=false;return true};
onbeforeunload=ev=>{if(dirty)ev.preventDefault()};
async function attendance(){
 stop?.();dirty=false;
 if(!can('av')||!can('sv')||!classes().length){$('#m').textContent='Attendance-এর access নেই। Admin-কে "Student দেখা", "Attendance" আর class চালু করতে বলুন।';return}
 cls=classes().includes(cls)?cls:classes()[0];
 const today=iso(new Date());aDate||=today;aMonth||=today.slice(0,7);
 if(aView==='rep')return reportView();
 if(aView==='abs')return absentView();
 const day=aView==='day',month=day?aDate.slice(0,7):aMonth,id=month+'_'+cls.replaceAll('/','-'),days=new Date(+month.slice(0,4),+month.slice(5),0).getDate();
 let saved={d:{},off:{}},pd={},po={},ready=false,missing=false,studs=[];
 $('#m').innerHTML=`<div id="att"><div class="head"><h1>Attendance</h1><span id="net"></span></div>${viewTabs()}<div class="tabs">${classes().map(c=>`<button data-c="${e(c)}" class="${c===cls?'on':''}">${e(c)}</button>`).join('')}</div><div class="pick"><button data-s="-1">‹</button><input id="when" type="${day?'date':'month'}" value="${day?aDate:aMonth}" max="${day?today:today.slice(0,7)}"><button data-s="1">›</button></div><div id="body">খুলছে…</div></div>`;
 const go=fn=>run(()=>{if(!leave()){$('#when').value=day?aDate:aMonth;return}fn();return attendance()});
 $$('[data-v]').forEach(b=>b.onclick=go(()=>{aView=b.dataset.v;rStudent=null}));
 $$('[data-c]').forEach(b=>b.onclick=go(()=>cls=b.dataset.c));
 const move=v=>{if(!v||v>(day?today:today.slice(0,7)))return;day?aDate=v:aMonth=v};
 $('#when').onchange=ev=>go(()=>move(ev.target.value))();
 $$('[data-s]').forEach(b=>b.onclick=go(()=>{const d=new Date((day?aDate:aMonth+'-01')+'T12:00');day?d.setDate(d.getDate()+ +b.dataset.s):d.setMonth(d.getMonth()+ +b.dataset.s);move(day?iso(d):iso(d).slice(0,7))}));
 const val=(s,n)=>pd[s]?.[n]??saved.d?.[s]?.[n]??'';
 const off=n=>po[n]??saved.off?.[n]??false;
 const put=(s,n,v)=>{(pd[s]??={})[n]=v;dirty=true};
 const save=run(async()=>{
  if(!dirty)return alert('নতুন কোনো বদল নেই');
  const before={cls,month,d:{},off:{}};
  for(const s in pd)for(const n in pd[s])(before.d[s]??={})[n]=saved.d?.[s]?.[n]??'';
  for(const n in po)before.off[n]=saved.off?.[n]??false;
  const b=F.writeBatch(db);b.set(D('attendance',id),slim({cls,month,d:pd,off:po}),{merge:true});
  log(b,'Attendance',cls+', '+(day?aDate:aMonth),{id,att:before,docs:{}});
  pd={};po={};dirty=false;commit(b);draw();alert('Save হলো')});
 const dayView=()=>{
  const n=+aDate.slice(8),list=studs.filter(s=>isActive(s)||val(s.id,n));
  if(!list.length)return $('#body').innerHTML='<div class="empty"><b>কোনো active student নেই</b></div>';
  const mark=s=>val(s.id,n)||'P',count=Object.keys(M).map(k=>`${M[k]} ${list.filter(s=>mark(s)===k).length}`).join(', ');
  const done=list.every(s=>val(s.id,n)&&!pd[s.id]?.[n]);
  const fri=new Date(aDate+'T12:00').getDay()===5?'আজ শুক্রবার। ':'';
  $('#body').innerHTML=off(n)?`<div class="empty"><b>এই দিনে class হয়নি</b>${po[n]===undefined?'':'Save করা বাকি'}</div><div class="acts2"><button id="off">class হয়েছিল</button><button class="p" id="sv">Save করুন</button></div>`
  :`<p class="hint">${fri}${done?'Save করা আছে।':'এখনো Save হয়নি। সবাই Present ধরা আছে, যারা আলাদা শুধু তাদের বদলান।'}<br>${Object.entries(M).map(([k,v])=>k+' '+v).join(', ')}</p><div class="wrap">${list.map(s=>`<div class="arow"><span class="roll">${e(s.roll)}</span><b>${e(s.name)} <small>${e(s.sid)}</small></b><span class="seg">${Object.keys(M).map(k=>`<button data-m="${k}" data-id="${s.id}" class="${mark(s)===k?k:''}">${k}</button>`).join('')}</span></div>`).join('')}</div><p class="hint">${count}</p><div class="acts2"><button id="off">class হয়নি</button><button class="p" id="sv">Attendance Save করুন</button></div>`;
  $$('[data-m]').forEach(b=>b.onclick=()=>{put(b.dataset.id,n,b.dataset.m);draw()});
  $('#off').onclick=()=>{po[n]=!off(n);dirty=true;draw()};
  $('#sv').onclick=ev=>{if(!off(n))list.forEach(s=>{if(!val(s.id,n)||pd[s.id]?.[n])put(s.id,n,mark(s))});return save(ev)}};
 const monthView=()=>{
  const list=studs.filter(s=>isActive(s)||Object.values(saved.d?.[s.id]||{}).some(Boolean)),nums=Array.from({length:days},(_,i)=>i+1);
  const future=n=>month+'-'+String(n).padStart(2,'0')>today,fri=n=>new Date(`${month}-${String(n).padStart(2,'0')}T12:00`).getDay()===5?'fri':'';
  const x=$('#grid')?.scrollLeft||0;
  $('#body').innerHTML=`<div class="tabs">${[...Object.entries(M),['off','class হয়নি'],['x','মুছুন']].map(([k,v])=>`<button data-b="${k}" class="${brush===k?'on':''}">${k.length===1&&k!=='x'?k+' ':''}${v}</button>`).join('')}</div><p class="hint">একটা চিহ্ন বেছে ঘরে চাপুন। তারিখে চাপলে ওই দিনের ফাঁকা ঘর ভরবে।</p><div class="wrap" id="grid"><table><tr><th>নাম</th>${nums.map(n=>`<th class="${fri(n)}" data-h="${n}">${n}</th>`).join('')}<th>মোট</th></tr>${list.map(s=>{let p=0,t=0;const cells=nums.map(n=>{const v=val(s.id,n),o=off(n);if(!o&&v){t++;if(v==='P'||v==='L')p++}return `<td class="${o?fri(n):v||fri(n)}" data-n="${n}" data-id="${s.id}">${o?'—':v}</td>`}).join('');return `<tr><th>${e(s.roll)}. ${e(s.name)}</th>${cells}<td>${p}/${t}</td></tr>`}).join('')}</table></div><div class="acts2"><button class="p" id="sv">Save করুন</button></div>`;
  $('#grid').scrollLeft=x;
  $$('[data-b]').forEach(b=>b.onclick=()=>{brush=b.dataset.b;draw()});
  const tap=(n,ids,fill)=>{if(future(n))return;
   if(brush==='off'){po[n]=!off(n);dirty=true}
   else{if(off(n)){po[n]=false;dirty=true}ids.forEach(s=>{if(brush==='x')put(s,n,'');else if(!fill||!val(s,n))put(s,n,brush)})}
   draw()};
  $$('[data-h]').forEach(h=>h.onclick=()=>{const n=+h.dataset.h;if(brush==='x'&&!confirm(n+' তারিখের সবার চিহ্ন মুছবেন?'))return;tap(n,list.filter(isActive).map(s=>s.id),true)});
  $$('[data-n]').forEach(c=>c.onclick=()=>tap(+c.dataset.n,[c.dataset.id]));
  $('#sv').onclick=save};
 const draw=()=>{if($('#att')&&ready){day?dayView():monthView();$('#net').innerHTML=`<small class="hint">${missing?'Offline: আগের data এই device-এ নাও থাকতে পারে':navigator.onLine?'':'Offline, পরে sync হবে'}</small>`}};
 const fetchStudents=async()=>{studs=(await load(cls)).filter(s=>!s.deleted)};
 await fetchStudents();
 paint=async()=>{if($('#att')){await fetchStudents();draw()}};
 stop=F.onSnapshot(D('attendance',id),{includeMetadataChanges:true},s=>{saved=s.data()||{d:{},off:{}};missing=!s.exists()&&s.metadata.fromCache;ready=true;draw()},x=>{$('#body').textContent='Attendance আনা যায়নি: '+x.message})}
const viewTabs=()=>`<div class="tabs">${[['day','দৈনিক'],['month','মাসের খাতা'],['rep','রিপোর্ট'],['abs','আজ অনুপস্থিত']].map(([k,v])=>`<button data-v="${k}" class="${aView===k?'on':''}">${v}</button>`).join('')}</div>`;
let rStudent=null,rYear;
const bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false});
const monthName=m=>new Date(m+'-01T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const shell=()=>{$('#m').innerHTML=`<div id="att"><div class="head"><h1>Attendance</h1><span id="net"></span></div>${viewTabs()}<div id="body">খুলছে…</div></div>`;
 $$('[data-v]').forEach(b=>b.onclick=run(()=>{aView=b.dataset.v;rStudent=null;return attendance()}));return $('#body')};
async function attDocs(){
 const n=await F.getDocs(admin?C('attendance'):F.query(C('attendance'),F.where('cls','in',me.classes.slice(0,30))));
 if($('#net'))$('#net').innerHTML=n.metadata.fromCache?'<small class="hint">Offline: সব data নাও থাকতে পারে</small>':'';
 return n.docs.map(d=>d.data())}
function tally(docs,id){const t={P:0,A:0,L:0,E:0};
 for(const x of docs)for(const [n,v] of Object.entries(x.d?.[id]||{}))if(t[v]!==undefined&&!x.off?.[n])t[v]++;
 t.all=t.P+t.A+t.L+t.E;t.came=t.P+t.L;return t}
const pct=t=>t.all?Math.round(t.came*100/t.all):null;
const pctText=t=>t.all?bn(pct(t))+'%':'-';
const printHead=sub=>`<div class="ph"><b>${e(set.name)}</b><br>${e(set.address)}<br>${e(sub)}</div>`;
const printBtn='<div class="acts2"><button class="p" id="pr">Print / PDF</button></div>';
async function reportView(){
 const box=shell();let docs=await attDocs(),studs=(await load()).filter(s=>!s.deleted);
 if(!box.isConnected)return;
 const draw=()=>{
  const s=rStudent&&studs.find(x=>x.id===rStudent);
  if(s)yearPage(s);else classMonth();
  if($('#pr'))$('#pr').onclick=()=>print()};
 const classMonth=()=>{
  const md=docs.filter(x=>x.month===aMonth&&x.cls===cls);
  const list=studs.filter(s=>s.cls===cls).map(s=>({s,t:tally(md,s.id)})).filter(x=>isActive(x.s)||x.t.all);
  const held=new Set();let came=0,all=0;
  md.forEach(x=>Object.values(x.d||{}).forEach(days=>Object.entries(days).forEach(([n,v])=>{if(v&&!x.off?.[n])held.add(n)})));
  list.forEach(x=>{came+=x.t.came;all+=x.t.all});
  box.innerHTML=`<div class="pick"><button data-s="-1">‹</button><input id="when" type="month" value="${aMonth}" max="${iso(new Date()).slice(0,7)}"><button data-s="1">›</button></div><div class="tabs" style="margin-top:12px">${classes().map(c=>`<button data-c="${e(c)}" class="${c===cls?'on':''}">${e(c)}</button>`).join('')}</div>${printHead(cls+', '+monthName(aMonth))}<p class="hint">Class হয়েছে ${bn(held.size)} দিন, গড় উপস্থিতি ${pctText({came,all})}</p>${list.length?`<div class="wrap">${list.map(({s,t})=>`<div class="row" data-i="${s.id}"><span><b>${e(s.roll)}${s.roll?'. ':''}${e(s.name)}</b><br><small>উপস্থিত ${bn(t.P)}, অনুপস্থিত ${bn(t.A)}, দেরি ${bn(t.L)}, ছুটি ${bn(t.E)}</small></span><b>${pctText(t)}</b></div>`).join('')}</div>${printBtn}`:'<div class="empty"><b>কোনো student নেই</b></div>'}`;
  const setMonth=v=>{if(v&&v<=iso(new Date()).slice(0,7))aMonth=v;draw()};
  $('#when').onchange=ev=>setMonth(ev.target.value);
  $$('[data-s]').forEach(b=>b.onclick=()=>{const d=new Date(aMonth+'-01T12:00');d.setMonth(d.getMonth()+ +b.dataset.s);setMonth(iso(d).slice(0,7))});
  $$('[data-c]').forEach(b=>b.onclick=()=>{cls=b.dataset.c;draw()});
  $$('[data-i]').forEach(x=>x.onclick=()=>{rStudent=x.dataset.i;rYear=+aMonth.slice(0,4);draw();scrollTo(0,0)})};
 const yearPage=s=>{
  const total={P:0,A:0,L:0,E:0,all:0,came:0};
  const rows=Array.from({length:12},(_,i)=>rYear+'-'+String(i+1).padStart(2,'0')).map(m=>{const t=tally(docs.filter(x=>x.month===m),s.id);if(!t.all)return'';
   for(const k in total)total[k]+=t[k];
   return `<tr><td>${new Date(m+'-01T12:00').toLocaleDateString('en-GB',{month:'long'})}</td>${['P','A','L','E'].map(k=>`<td>${bn(t[k])}</td>`).join('')}<td>${pctText(t)}</td></tr>`}).join('');
  box.innerHTML=`<button id="back">‹ ফিরে যান</button>${printHead('বার্ষিক Attendance রিপোর্ট '+rYear)}<h1 style="margin-top:14px">${e(s.name)}</h1><p class="hint">${e(s.cls)}${s.roll?', Roll '+e(s.roll):''}${s.sid?', ID '+e(s.sid):''}</p><div class="pick"><button data-y="-1">‹</button><b>${rYear}</b><button data-y="1">›</button></div>${rows?`<div class="wrap" style="margin-top:12px;overflow:auto"><table class="rt"><tr><th>মাস</th><th>উপস্থিত</th><th>অনুপস্থিত</th><th>দেরি</th><th>ছুটি</th><th>%</th></tr>${rows}<tr><td><b>মোট</b></td>${['P','A','L','E'].map(k=>`<td><b>${bn(total[k])}</b></td>`).join('')}<td><b>${pctText(total)}</b></td></tr></table></div>${printBtn}`:'<div class="empty"><b>এই বছরের কোনো attendance নেই</b></div>'}`;
  $('#back').onclick=()=>{rStudent=null;draw()};
  $$('[data-y]').forEach(b=>b.onclick=()=>{const y=rYear+ +b.dataset.y;if(y<=new Date().getFullYear()){rYear=y;draw()}})};
 draw();
 paint=async()=>{if($('#att')&&aView==='rep'&&box.isConnected){studs=(await load()).filter(s=>!s.deleted);docs=await attDocs();if(box.isConnected)draw()}}}
const phone=v=>{let d=String(v||'').replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/[\s()-]/g,'');
 const m=d.match(/01\d{9}/);if(m)return'88'+m[0];d=d.replace(/\D/g,'');return /^1\d{9}$/.test(d)?'880'+d:d.length<8?'':d};
const people=(s,wa)=>[['Student',wa?s.wa||s.phone:s.phone||s.wa],['বাবা',s.fPhone],['মা',s.mPhone],[s.gName||'Guardian',s.gPhone]].map(([k,v])=>[k,phone(v),v]).filter(x=>x[1]);
function sheet(s,type,date){
 const d=new Date(date+'T12:00'),list=people(s,type==='wa'),box=document.createElement('dialog');
 const text=msgOf('absent',{'নাম':s.name,'ক্লাস':s.cls,'তারিখ':date.split('-').reverse().join('/'),'বার':d.toLocaleDateString('bn-BD',{weekday:'long'})});
 box.className='sheet';
 box.innerHTML=`<h1>${e(s.name)}: ${type==='wa'?'WhatsApp':'Call'}</h1>${type==='wa'?'<label>Message (পাঠানোর আগে বদলানো যাবে)<textarea id="msg" rows="4"></textarea></label>':''}${list.length?list.map(([k,n,v],i)=>`<div class="arow"><b>${e(k)}<br><small>${e(v)}</small></b><a class="btn ${type==='wa'?'wa':'call'}" data-n="${i}" ${type==='wa'?'target="_blank"':''}>${type==='wa'?'WhatsApp':'Call'}</a></div>`).join(''):'<p class="hint">কোনো number দেওয়া নেই। Students থেকে number যোগ করুন।</p>'}<div class="acts2"><button id="cl">বন্ধ করুন</button></div>`;
 $('#att').append(box);
 const msg=box.querySelector('#msg'),links=()=>box.querySelectorAll('[data-n]').forEach(a=>{const n=list[a.dataset.n][1];a.href=type==='wa'?`https://wa.me/${n}?text=${encodeURIComponent(msg.value)}`:'tel:'+(n.startsWith('88')?'+':'')+n});
 if(msg){msg.value=text;msg.oninput=links}
 links();box.querySelector('#cl').onclick=()=>box.close();box.onclick=ev=>{if(ev.target===box)box.close()};box.onclose=()=>box.remove();box.showModal()}
async function absentView(){
 const box=shell();
 const draw=async()=>{
  const docs=await attDocs(),studs=(await load()).filter(s=>!s.deleted&&isActive(s));
  if(!box.isConnected)return;
  const date=iso(new Date()),n=+date.slice(8),month=date.slice(0,7),out=[],waiting=[],off=[],found={};let total=0;
  for(const c of classes()){
   const list=studs.filter(s=>s.cls===c);if(!list.length)continue;
   const x=docs.find(a=>a.cls===c&&a.month===month);
   if(x?.off?.[n]){off.push(c);continue}
   if(!list.some(s=>x?.d?.[s.id]?.[n])){waiting.push(c);continue}
   const ab=list.filter(s=>x.d?.[s.id]?.[n]==='A');if(!ab.length)continue;total+=ab.length;
   out.push(`<h3>${e(c)}</h3><div class="wrap">${ab.map(s=>{found[s.id]=s;return `<div class="arow"><b>${e(s.roll)}${s.roll?'. ':''}${e(s.name)} <small>${e(s.sid)}</small></b>${see('contacts')?`<button class="btn call" data-call="${s.id}">Call</button><button class="btn wa" data-wa="${s.id}">WhatsApp</button>`:''}</div>`}).join('')}</div>`)}
  box.innerHTML=`<h1>${new Date().toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h1><p class="hint">${bn(total)} জন অনুপস্থিত।${waiting.length?'<br>Attendance এখনো নেওয়া হয়নি: '+e(waiting.join(', ')):''}${off.length?'<br>আজ class হয়নি: '+e(off.join(', ')):''}</p>${out.join('')}`;
  box.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>sheet(found[b.dataset.call],'call',date));
  box.querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>sheet(found[b.dataset.wa],'wa',date))};
 await draw();
 paint=()=>{if($('#att')&&aView==='abs'&&box.isConnected&&!$('dialog'))draw()}}
const needNet=()=>{if(!navigator.onLine)throw Error('এই কাজে internet লাগবে')};
const where=async(c,v)=>(await F.getDocsFromServer(F.query(C(c),F.where('cls','==',v)))).docs;
async function chunks(ops){for(let i=0;i<ops.length;i+=400){const b=F.writeBatch(db);ops.slice(i,i+400).forEach(o=>o(b));await b.commit()}}
async function saveSet(p){set={...set,...p};await F.setDoc(D('meta','settings'),set)}
async function moveClass(from,to,rename){
 needNet();
 if(!set.classes.includes(to))await saveSet({classes:set.classes.flatMap(c=>c===from?[to,c]:[c])});
 const ops=[];
 for(const g in G)(await where(g,from)).forEach(d=>ops.push(b=>b.set(d.ref,{cls:to},{merge:true})));
 if(rename){
  (await where('exams',from)).forEach(d=>ops.push(b=>b.set(d.ref,{cls:to},{merge:true})));
  for(const d of await where('attendance',from)){const x=d.data();
   ops.push(b=>b.set(D('attendance',x.month+'_'+to.replaceAll('/','-')),slim({cls:to,month:x.month,d:x.d||{},off:x.off||{}}),{merge:true}),b=>b.delete(d.ref))}}
 (await F.getDocsFromServer(C('staff'))).docs.forEach(d=>{const c=d.data().classes||[];if(c.includes(from))ops.push(b=>b.set(d.ref,{classes:[...new Set(c.flatMap(x=>x!==from?[x]:rename?[to]:[]))]},{merge:true}))});
 await chunks(ops);
 if(rename&&!set.classes.filter(c=>c!==from&&c!==to).some(c=>codeOf(c)===codeOf(from))&&!set.code?.[to])await saveSet({code:{...set.code,[to]:codeOf(from)}});
 const pin={...set.pin},board={...set.board},bid=board[from];
 if(bid){if(rename&&!board[to]){board[to]=bid;pin[to]=pin[from];await F.setDoc(D('board',bid),{cls:to},{merge:true})}else await F.deleteDoc(D('board',bid));delete board[from];delete pin[from]}
 await saveSet({pin,board});
 await saveSet({classes:set.classes.filter(c=>c!==from),...(to&&set.classFee?.[from]&&!set.classFee[to]?{classFee:{...set.classFee,[to]:set.classFee[from]}}:{})});cls=set.classes[0];soon()}
async function classPage(){
 const all=await load(),lost=[...new Set(all.map(s=>s.cls))].filter(c=>c&&!set.classes.includes(c)),names=[...set.classes,...lost];
 $('#m').innerHTML=`<div class="head"><h1>Class</h1><button id="back">ফিরে যান</button></div><div class="grid"><input id="nc" placeholder="নতুন class-এর নাম"><button class="p" id="addc">+ Class যোগ</button></div>${names.map((c,i)=>`<div class="row"><span><b>${e(c)}</b><br><small>${all.filter(s=>s.cls===c).length} জন${lost.includes(c)?' · list-এ নেই':''}</small></span><em class="acts">${i&&!lost.includes(c)?`<button data-up="${i}">↑</button> `:''}<button data-rn="${i}">নাম বদল</button> <button data-rm="${i}">মুছুন</button></em></div>`).join('')}<div id="mv"></div>`;
 on('#back',settings);
 const valid=n=>{n=(n||'').trim();if(n.includes('/'))throw Error('নামে / দেবেন না');return n};
 const busy=async fn=>{$$('#m button').forEach(b=>b.disabled=true);try{await fn()}finally{await classPage()}};
 on('#addc',async()=>{const n=valid($('#nc').value);if(!n||set.classes.includes(n))return alert('নতুন একটা নাম দিন');await busy(()=>saveSet({classes:[...set.classes,n]}))});
 $$('[data-up]').forEach(b=>b.onclick=run(()=>busy(()=>{const a=[...set.classes],i=+b.dataset.up;[a[i-1],a[i]]=[a[i],a[i-1]];return saveSet({classes:a})})));
 $$('[data-rn]').forEach(b=>b.onclick=run(async()=>{const c=names[b.dataset.rn],n=valid(prompt('নতুন নাম',c));if(!n||n===c)return;
  if(names.includes(n)&&!confirm(n+' আগে থেকেই আছে। দুটো class এক করে দেব? এটা Undo হবে না।'))return;
  await busy(()=>moveClass(c,n,true));alert('হয়ে গেছে')}));
 $$('[data-rm]').forEach(b=>b.onclick=run(async()=>{const c=names[b.dataset.rm],n=all.filter(s=>s.cls===c).length,others=set.classes.filter(x=>x!==c);
  if(!n){if(confirm(c+' মুছবেন?'))await busy(async()=>{const pin={...set.pin},board={...set.board};if(board[c])await F.deleteDoc(D('board',board[c]));delete pin[c];delete board[c];await saveSet({classes:others,pin,board});soon()});return}
  if(!others.length)return alert('আগে আরেকটা class যোগ করুন');
  $('#mv').innerHTML=`<div class="card"><h3>${e(c)}-এর ${n} জন কোথায় যাবে?</h3><select id="to">${others.map(x=>`<option>${e(x)}</option>`).join('')}</select><button class="p" id="do">সরিয়ে class মুছুন</button></div>`;
  $('#mv').scrollIntoView();on('#do',async()=>{const to=$('#to').value;await busy(()=>moveClass(c,to,false));alert('হয়ে গেছে')})}))}
async function upgradePage(){
 const all=(await load()).filter(s=>!s.deleted&&isActive(s)),num=c=>+(c.match(/\d+/)?.[0]??NaN),d=new Date(),yr=d.getMonth()>8?d.getFullYear()+1:d.getFullYear();
 const from=set.classes.filter(c=>all.some(s=>s.cls===c));
 const next=c=>{const m=/^Class \d+$/.test(c)&&set.classes.filter(x=>x===`Class ${num(c)+1}`);return m&&m[0]||''};
 $('#m').innerHTML=`<div class="head"><h1>পরের ক্লাসে তুলুন</h1><button id="back">ফিরে যান</button></div><label>নতুন বছর<input id="yr" type="number" value="${yr}"></label><p class="hint">প্রতিটা class কোথায় যাবে দেখে নিন। কাউকে না তুলতে চাইলে তার টিক তুলে দিন।</p>${from.map((c,i)=>`<div class="card"><h3>${e(c)} →</h3><select data-to="${i}"><option value="">যেমন আছে</option>${set.classes.filter(x=>x!==c).map(x=>`<option ${x===next(c)?'selected':''}>${e(x)}</option>`).join('')}<option value="*">পড়া শেষ (Left)</option></select><details><summary>${all.filter(s=>s.cls===c).length} জন student</summary><div class="chips">${all.filter(s=>s.cls===c).map(s=>`<label><input type="checkbox" checked data-s="${s.id}"> ${e(s.name)}</label>`).join('')}</div></details></div>`).join('')}<button class="p" id="do">এক click-এ তুলুন</button>`;
 on('#back',settings);
 on('#do',async()=>{needNet();const year=$('#yr').value.trim(),to=Object.fromEntries($$('[data-to]').map(x=>[from[x.dataset.to],x.value])),picked=new Set($$('[data-s]:checked').map(x=>x.dataset.s));
  const list=all.filter(s=>picked.has(s.id)&&to[s.cls]&&String(s.year||'')!==year);
  if(!list.length)return alert('তোলার মতো কেউ নেই। আগেই '+year+' সালে তোলা হয়ে থাকতে পারে।');
  if(!confirm(list.length+' জনকে '+year+' সালে তুলবেন?'))return;$('#do').disabled=true;
  const ops=[],before=list.map(s=>({id:s.id,cls:s.cls,year:s.year||'',status:s.status||'Active',g:Object.keys(s.raw)}));
  list.forEach(s=>{const t=to[s.cls];for(const g in s.raw)ops.push(b=>b.set(D(g,s.id),{cls:t==='*'?s.cls:t,...(g==='students'?{year,status:t==='*'?'Left':'Active',...(t==='*'?{stop:nowM()}:{})}:{})},{merge:true}))});
  ops.unshift(b=>log(b,'Class upgrade',list.length+' জন, '+year,{upgrade:before,docs:{}}));
  await chunks(ops);alert('হয়ে গেছে। ভুল হলে History থেকে Undo করুন।');await settings()})}
async function undoUpgrade(x){
 needNet();if(x.before.upgrade.some(s=>!set.classes.includes(s.cls)))throw Error('আগের class-এর নাম বদলেছে বা মোছা হয়েছে। আগে সেই নামে class যোগ করুন।');
 const ops=[];x.before.upgrade.forEach(s=>s.g.forEach(g=>ops.push(b=>b.set(D(g,s.id),{cls:s.cls,...(g==='students'?{year:s.year,status:s.status}:{})},{merge:true}))));
 ops.push(b=>log(b,'Undo',x.name,{docs:{}}));await chunks(ops);alert('ফিরিয়ে নেওয়া হলো')}
const nowM=()=>iso(new Date()).slice(0,7);
const addM=(m,n)=>{const d=new Date(+m.slice(0,4),+m.slice(5,7)-1+n,15);return iso(d).slice(0,7)};
const num=v=>Math.round(+String(v??'').replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/,/g,''))||0;
const tk=n=>bn(n)+' ৳';
async function leaveFix(s,r){
 if(r.stop){let came=null;try{const id=r.stop+'_'+s.cls.replaceAll('/','-');const x=await F.getDoc(D('attendance',id));came=tally([x.data()||{}],s.id).came}catch{}
  r.skip=came!==null&&came<=2?r.stop:''}
 else if('stop' in r&&s.skip){if(s.skip<nowM())r.off=[...new Set([...r.off,s.skip])];r.skip=''}
 return r}
function statusChange(s,v){const was=isActive(s),is=isActive(v),cur=nowM();
 if(was&&!is)return{stop:cur};
 if(!was&&is){const off=new Set(s.off||[]);for(let m=s.stop?addM(s.stop,1):set.feeStart;m<cur;m=addM(m,1))off.add(m);return{off:[...off],stop:''}}
 return{}}
const feeAt=(s,m)=>{const k=Object.keys(s.was||{}).filter(x=>x>m).sort()[0];return num(k?s.was[k]:s.fee)};
function ledger(s,paid){
 const cur=nowM(),last=set.card?addM(cur,1):cur,from=(s.admit||'').slice(0,7),start=from>set.feeStart?from:set.feeStart,items=[];
 let rest=paid;
 const add=(m,amt,future)=>{const got=Math.min(rest,amt);rest-=got;items.push({m,amt,got,left:amt-got,future})};
 const charge=m=>s.adj?.[m]??(!s.off?.includes(m)&&!(s.skip===m&&!isActive(s))&&(isActive(s)||s.stop&&m<=s.stop)?feeAt(s,m):0);
 if(num(s.old))add('old',num(s.old));
 Object.keys(s.oldm||{}).sort().forEach(k=>add(k,num(s.oldm[k])));
 let m=start;for(;m<=last;m=addM(m,1))add(m,charge(m));
 for(let i=0;rest>0&&isActive(s)&&num(s.fee)&&i<36;i++,m=addM(m,1))add(m,s.adj?.[m]??feeAt(s,m),true);
 return{items,credit:rest,due:items.reduce((a,x)=>a+(x.future?0:x.left),0)}}
const label=m=>m==='old'?'পুরনো বকেয়া':m.endsWith('u')?monthName(m.slice(0,7))+' পর্যন্ত':monthName(m);
const bm=(m,o={month:'long',year:'numeric'})=>m==='old'?'পুরনো বকেয়া':new Date(m.slice(0,7)+'-15').toLocaleDateString('bn-BD',o)+(m.endsWith('u')?' পর্যন্ত':'');
const isOld=m=>m==='old'||m<set.feeStart;
const dueSplit=a=>{const o=a.filter(x=>isOld(x.m)).reduce((t,x)=>t+x.left,0),n=a.filter(x=>!isOld(x.m)&&!x.future).reduce((t,x)=>t+x.left,0);return[o?'পুরনো '+tk(o):'',n?'নতুন '+tk(n):''].filter(Boolean).join(' + ')};
let PAY=[],payW;
const payWatch=()=>payW??=new Promise((ok,no)=>{const q=admin?C('payments'):F.query(C('payments'),F.where('cls','in',me.classes.slice(0,30)));
 F.onSnapshot(q,n=>{PAY=n.docs.map(d=>({id:d.id,...d.data()}));ok()},x=>{payW=null;no(x)})});
const paysOf=id=>PAY.filter(p=>p.sid===id).sort((a,b)=>a.at-b.at);
const paidOf=id=>paysOf(id).filter(p=>!p.void).reduce((a,p)=>a+p.amt,0);
async function feePage(){
 cls=classes().includes(cls)?cls:classes()[0];
 await payWatch();const all=(await load()).filter(s=>!s.deleted);
 if(admin)await applyClassFees(all);
 if(admin){const fix=PAY.map(p=>[p,all.find(s=>s.id===p.sid)]).filter(([p,s])=>s&&s.cls!==p.cls).slice(0,400);
  if(fix.length){const b=F.writeBatch(db);fix.forEach(([p,s])=>b.set(D('payments',p.id),{cls:s.cls},{merge:true}));commit(b)}}
 const rows=all.filter(s=>s.cls===cls).map(s=>({s,l:ledger(s,paidOf(s.id))})).filter(x=>isActive(x.s)||x.l.due);
 $('#m').innerHTML=`<div id="fee"><div class="head"><h1>বেতন</h1></div>${admin?'<div class="tabs"><button class="on">আদায়</button><button id="acc">হিসাব</button></div>':''}<div class="tabs">${classes().map(c=>`<button data-c="${e(c)}" class="${c===cls?'on':''}">${e(c)}</button>`).join('')}</div><div class="fhero"><small>${e(cls)}, মোট বকেয়া</small><b>${tk(rows.reduce((a,x)=>a+x.l.due,0))}</b><em>${dueSplit(rows.flatMap(x=>x.l.items))}</em></div>${rows.map(({s,l})=>`<div class="fs" data-i="${s.id}"><div class="ft"><span>${e(s.roll)}${s.roll?'. ':''}${e(s.name)}</span><span>${l.due?tk(l.due):num(s.fee)?'<i>বকেয়া নেই</i>':''}</span></div><small>${[s.sid,isActive(s)?'':s.status,num(s.fee)?'':'মাসিক বেতন লেখা হয়নি'].filter(Boolean).map(e).join(' · ')}</small><div class="chips2">${l.items.filter(x=>x.left&&!x.future).map(x=>`<span>${bm(x.m,{month:'short'})} ${tk(x.left)}</span>`).join('')}</div></div>`).join('')||'<div class="empty">কোনো student নেই</div>'}</div>`;
 $$('[data-c]').forEach(b=>b.onclick=run(()=>{cls=b.dataset.c;return feePage()}));
 $$('[data-i]').forEach(x=>x.onclick=run(()=>feeCard(x.dataset.i)));
 if($('#acc'))on('#acc',()=>accounts());
 paint=()=>{if($('#fee'))feePage()}}
async function feeCard(id,year){
 paint=()=>{};
 const s=(await load()).find(x=>x.id===id),l=ledger(s,paidOf(id)),edit=write('fees'),take=admin||can('fc');
 year||=+(l.items.find(x=>x.left&&!x.future&&x.m!=='old')?.m||(nowM()>set.feeStart?nowM():set.feeStart)).slice(0,4);
 const att=can('av')?await attDocs():[];
 const low=l.items.filter(x=>x.m!=='old'&&x.m>=set.feeStart&&x.m<nowM()&&x.amt&&s.adj?.[x.m]===undefined).map(x=>({m:x.m,t:tally(att.filter(a=>a.month===x.m),id)})).filter(x=>x.t.all&&x.t.came<7);
 const cell=i=>{const m=year+'-'+String(i+1).padStart(2,'0'),x=l.items.find(y=>y.m===m),c=!x||!x.amt?'':!x.left?'P':x.got?'L':x.future?'':'A';
  return `<button data-mo="${m}" class="fm ${c}">${bm(m,{month:'short'})}<small>${!x||!x.amt?'—':!x.left?'✓':bn(x.left)}</small></button>`};
 $('#m').innerHTML=`<div id="fee"><button id="back">‹ ফিরে যান</button><div class="fhero"><h1>${e(s.name)}</h1><small>${e(s.cls)} · মাসিক ${tk(num(s.fee))}${isActive(s)?'':' · '+e(s.status)}</small><small style="margin-top:14px">মোট বকেয়া</small><b>${tk(l.due)}</b><em>${dueSplit(l.items)}${l.credit?' অতিরিক্ত জমা '+tk(l.credit):''}</em></div>
  <div class="pick"><button data-y="-1" aria-label="আগের বছর">‹</button><b>${bn(year)}</b><button data-y="1" aria-label="পরের বছর">›</button></div><div class="fgrid">${Array.from({length:12},(_,i)=>cell(i)).join('')}</div>
  ${l.items.some(x=>x.left&&!x.future)?`<div class="flist">${l.items.filter(x=>x.left&&!x.future).map((x,i)=>`<div><span><b>${bm(x.m)}</b><small>${!i?'সবচেয়ে পুরনো, আগে কাটবে':x.m===nowM()?'চলতি মাস':'বাকি'}</small></span><b>${tk(x.left)}</b></div>`).join('')}</div>`:''}
 ${edit?'<p class="hint">Partial বেতন দিতে মাসের ঘরে চাপুন।</p>':''}
 ${low.map(x=>`<div class="note">${label(x.m)}: ${bn(x.t.came)} দিন উপস্থিত (৭-এর কম)${edit?` <button data-mo="${x.m}">Partial লিখুন</button>`:''}</div>`).join('')}
 ${take&&num(s.fee)?'<div class="pick" style="margin-top:14px"><input id="amt" inputmode="numeric" placeholder="কত টাকা পেলেন"><button class="p" id="pay">জমা নিন</button></div><p class="hint" id="pv"></p>':''}
 ${l.due&&see('contacts')?'<p><button id="rem">বকেয়ার reminder পাঠান</button></p>':''}
 <h3>জমার তালিকা</h3>${paysOf(id).reverse().map(p=>`<div class="row" data-r="${p.id}"><span style="${p.void?'text-decoration:line-through':''}"><b>${tk(p.amt)}</b><br><small>${new Date(p.at).toLocaleDateString('en-GB')}, ${e(p.who)}${p.void?' (বাতিল)':''}</small></span>${admin&&!p.void?`<button data-v="${p.id}">বাতিল</button>`:''}</div>`).join('')||'<p class="hint">এখনো কোনো জমা নেই</p>'}</div>`;
 const again=()=>feeCard(id,year);
 on('#back',feePage);
 $$('[data-y]').forEach(b=>b.onclick=run(()=>feeCard(id,year+ +b.dataset.y)));
 const save=async d=>{needNet();await F.setDoc(D('fees',id),{cls:s.cls,...d},{merge:true});await new Promise(r=>setTimeout(r,200));await again()};
 if(edit){$$('[data-mo]').forEach(b=>b.onclick=run(async()=>{const m=b.dataset.mo,past=m<set.feeStart,v=prompt(label(m)+(past?'-এর বকেয়া কত? খালি রাখলে মুছে যাবে।':'-এর বেতন কত? খালি রাখলে পুরো বেতন।'),(past?s.oldm:s.adj)?.[m]??'');if(v===null)return;await save({[past?'oldm':'adj']:{[m]:v.trim()?num(v):F.deleteField()}})}));
  }
 const preview=a=>ledger(s,paidOf(id)+a).items.map((x,i)=>{const was=l.items[i]?.left??x.amt;return{m:x.m,was,cut:was-x.left,left:x.left,future:!!x.future}}).filter(x=>x.cut||x.left&&!x.future);
 if($('#pay')){$('#amt').oninput=()=>{const a=num($('#amt').value);$('#pv').textContent=a>0?'কাটবে: '+preview(a).filter(x=>x.cut).map(x=>label(x.m)+' '+tk(x.cut)).join(', '):''};
  on('#pay',async()=>{needNet();const amt=num($('#amt').value);if(amt<=0)return alert('টাকার পরিমাণ লিখুন');if(!confirm(s.name+': '+amt+' ৳ জমা নেবেন?'))return;$('#pay').disabled=true;
   const lines=preview(amt),after=ledger(s,paidOf(id)+amt),ref=F.doc(C('payments')),b=F.writeBatch(db);
   const p={sid:id,cls:s.cls,amt,at:Date.now(),by:auth.currentUser.uid,who:me.name,void:false,no:iso(new Date()).slice(2).replaceAll('-','')+'-'+ref.id.slice(0,4),lines,due:after.due,credit:after.credit};
   b.set(ref,p);log(b,'বেতন জমা '+amt+' ৳',s.name,{pay:ref.id,docs:{}});
   try{await b.commit()}catch(x){$('#pay').disabled=false;throw x}
   receipt(s,p)})}
 $$('[data-v]').forEach(btn=>btn.onclick=run(async ev=>{ev.stopPropagation();needNet();if(!confirm('এই জমা বাতিল করবেন? টাকাটা আবার বকেয়া হবে।'))return;
  const b=F.writeBatch(db);b.set(D('payments',btn.dataset.v),{void:true,voidAt:Date.now()},{merge:true});log(b,'জমা বাতিল',s.name,{pay:btn.dataset.v,docs:{}});await b.commit();await again()}));
 $$('[data-r]').forEach(x=>x.onclick=()=>{const p=PAY.find(y=>y.id===x.dataset.r);if(!p.void)receipt(s,p)});
 if($('#rem'))on('#rem',()=>waSheet(s,msgOf('due',{'নাম':s.name,'ক্লাস':s.cls,'টাকা':tk(l.due),'মাস':l.items.filter(x=>x.left&&!x.future).map(x=>label(x.m)+' '+tk(x.left)).join(', ')})))}
const fill=(t,v)=>t.replace(/\{([^{}]+)\}/g,(m,k)=>v[k]??m);
const MSG={due:'আসসালামু আলাইকুম। {নাম}-এর বেতন বাকি: {মাস}। মোট {টাকা}। — {কোচিং}',absent:'আসসালামু আলাইকুম। {নাম} আজ {তারিখ}, {বার}, {কোচিং}-তে অনুপস্থিত ছিল। কারণটি জানালে ভালো হয়।'};
const msgOf=(k,v)=>fill(set.msg?.[k]?.trim()||MSG[k],{'কোচিং':set.name,...v});
async function applyClassFees(all){
 const list=all.filter(s=>!s.deleted&&!s.own&&s.status!=='Left'&&num(set.classFee?.[s.cls])&&num(s.fee)!==num(set.classFee[s.cls])),cur=nowM();
 for(let i=0;i<list.length;i+=400){const b=F.writeBatch(db);list.slice(i,i+400).forEach(s=>{const fee=String(num(set.classFee[s.cls]));
  b.set(D('fees',s.id),{cls:s.cls,fee,...(num(s.fee)&&!s.was?.[cur]?{was:{[cur]:s.fee}}:{})},{merge:true});
  if(num(s.fee))s.was={[cur]:s.fee,...s.was};s.fee=fee});commit(b)}
 return list.length}
function drawReceipt(s,p,logo){
 const W=800,H=640+p.lines.length*92,c=document.createElement('canvas');c.width=W*2;c.height=H*2;const g=c.getContext('2d');g.scale(2,2);
 const ink='#24302c',mut='#7b8782',green='#2f6f62',red='#a8503f';
 const t=(v,x,y,size=22,color=ink,al='left',wt=400,max=W-112)=>{g.font=wt+' '+size+'px "Noto Sans Bengali",system-ui,sans-serif';g.fillStyle=color;g.textAlign=al;g.fillText(v,x,y,max)};
 const line=y=>{g.fillStyle='#e6e9e4';g.fillRect(56,y,W-112,1)};
 g.fillStyle='#fdfcf8';g.fillRect(0,0,W,H);g.fillStyle=green;g.fillRect(0,0,W,8);
 g.globalCompositeOperation='multiply';if(logo)g.drawImage(logo,W/2-55,32,110,110);g.globalCompositeOperation='source-over';
 t(set.name||'',W/2,178,34,ink,'center',600);t(set.address||'',W/2,210,18,mut,'center');t(set.phone||'',W/2,236,18,mut,'center');line(264);
 t('রসিদ নং '+p.no,56,298,17,mut);t(new Date(p.at).toLocaleDateString('en-GB'),W-56,298,17,mut,'right');
 t(s.name,56,344,28,ink,'left',600,430);t(s.cls+(s.sid?' · ID '+s.sid:''),56,374,19,mut);t('জমা',W-56,330,17,mut,'right');t(tk(p.amt),W-56,374,36,green,'right',600,220);line(402);
 p.lines.forEach((x,i)=>{const y=444+i*92;t(label(x.m),56,y,23,ink,'left',600);t('ছিল '+tk(x.was)+'  ·  কাটা '+tk(x.cut),56,y+30,18,mut);
  t(x.left?'বাকি '+tk(x.left):'পরিশোধ ✓',W-56,y+14,21,x.left?red:green,'right');line(y+54)});
 const y=444+p.lines.length*92;g.fillStyle='#eef3ef';g.fillRect(56,y,W-112,84);
 t('মোট বকেয়া',80,y+52,22);t(tk(p.due),W-80,y+54,30,p.due?red:green,'right',600);
 if(p.credit)t('অতিরিক্ত জমা '+tk(p.credit),W/2,y+116,18,green,'center');
 t('ধন্যবাদ',W/2,H-40,19,mut,'center');return c}
async function receipt(s,p){
 paint=()=>{};
 const logo=await new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='icon.png'});
 try{await document.fonts.load('22px "Noto Sans Bengali"','অ')}catch{}
 const c=drawReceipt(s,p,logo),blob=await new Promise(ok=>c.toBlob(ok,'image/png')),name='receipt-'+p.no+'.png',file=new File([blob],name,{type:'image/png'});
 const phoneShare=/Android|iPhone|iPad/i.test(navigator.userAgent)&&navigator.canShare?.({files:[file]});
 $('#m').innerHTML=`<div id="fee"><button id="back">‹ ফিরে যান</button><img alt="রসিদ" src="${c.toDataURL()}" style="display:block;width:100%;max-width:400px;margin:12px 0;border:1px solid #e6e9e4;border-radius:12px"><div class="acts2" style="justify-content:flex-start">${phoneShare||see('contacts')?'<button class="p" id="wa">WhatsApp-এ পাঠান</button>':''}<button id="png">ছবি নামান</button><button id="pr">Print / PDF</button></div></div>`;
 on('#back',()=>feeCard(s.id));on('#pr',()=>print());
 on('#png',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()});
 if($('#wa'))$('#wa').onclick=()=>{if(phoneShare)navigator.share({files:[file]}).catch(()=>{});else waSheet(s,null,blob)}}
function waSheet(s,text,img){
 const list=people(s,true),box=document.createElement('dialog');box.className='sheet';
 box.innerHTML=`<h1>কাকে পাঠাবেন?</h1>${img?'<p class="hint">WhatsApp চাপলে ছবি copy হয়ে ওই number-এর chat খুলবে। Message-এর ঘরে Paste করে Send দিন (Mac-এ Cmd+V)।</p>':'<textarea rows="6"></textarea>'}${list.map(([k,n,v])=>`<div class="arow"><b>${e(k)}<br><small>${e(v)}</small></b><a class="btn wa" target="_blank" data-n="${n}" href="https://wa.me/${n}">WhatsApp</a></div>`).join('')||'<p class="hint">কোনো number দেওয়া নেই।</p>'}<div class="acts2"><button>বন্ধ করুন</button></div>`;
 ($('#fee')||$('#m')).append(box);const links=box.querySelectorAll('[data-n]');
 if(img)links.forEach(a=>a.onclick=()=>{const fail=()=>alert('ছবি copy হয়নি। "ছবি নামান" দিয়ে নামিয়ে chat-এ যোগ করুন।');try{navigator.clipboard.write([new ClipboardItem({'image/png':img})]).catch(fail)}catch{fail()}});
 else{const msg=box.querySelector('textarea'),set_=()=>links.forEach(a=>a.href=`https://wa.me/${a.dataset.n}?text=${encodeURIComponent(msg.value)}`);msg.value=text;msg.oninput=set_;set_()}
 box.querySelector('button').onclick=()=>box.close();box.onclose=()=>box.remove();box.showModal()}
let aM;
const shiftM=(m,n)=>addM(m,n);
let rWeek;
const addD=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
const dm=d=>new Date(d+'T12:00').toLocaleDateString('bn-BD',{day:'numeric',month:'short'});
async function weeklyPage(){
 cls=classes().includes(cls)?cls:classes()[0];paint=()=>{};exDraw=()=>{};
 const now=iso(new Date());rWeek||=addD(now,-((new Date().getDay()+1)%7));
 const list=(await load(cls)).filter(s=>isActive(s)&&!s.deleted);
 $('#m').innerHTML=`<div class="head"><h1>Report</h1></div><div class="tabs">${classes().map(c=>`<button data-c="${e(c)}" class="${c===cls?'on':''}">${e(c)}</button>`).join('')}</div><div class="pick"><button data-w="-7" aria-label="আগের সপ্তাহ">‹</button><b>${dm(rWeek)} – ${dm(addD(rWeek,5))}</b><button data-w="7" aria-label="পরের সপ্তাহ">›</button></div>${list.map(s=>`<div class="fs" data-r="${s.id}"><div class="ft"><span>${e(s.roll)}${s.roll?'. ':''}${e(s.name)}</span><i>পাঠান ›</i></div></div>`).join('')||'<div class="empty">কোনো student নেই</div>'}`;
 $$('[data-c]').forEach(b=>b.onclick=run(()=>{cls=b.dataset.c;return weeklyPage()}));
 $$('[data-w]').forEach(b=>b.onclick=run(()=>{rWeek=addD(rWeek,+b.dataset.w);return weeklyPage()}));
 $$('[data-r]').forEach(b=>b.onclick=run(()=>studentReport(list.find(s=>s.id===b.dataset.r))))}
async function studentReport(s){
 const dates=Array.from({length:6},(_,i)=>addD(rWeek,i)),docs={};
 for(const m of new Set(dates.map(d=>d.slice(0,7))))docs[m]=(await F.getDoc(D('attendance',m+'_'+s.cls.replaceAll('/','-')))).data()||{};
 const days=dates.map(d=>{const x=docs[d.slice(0,7)],n=+d.slice(8),p=d.slice(8),v=x.d?.[s.id]?.[n]??x.d?.[s.id]?.[p];return x.off?.[n]||x.off?.[p]?'E':v});
 await exWatch();const ex=exOf(s.cls).filter(x=>x.date>=rWeek&&x.date<=addD(rWeek,6)).reverse();
 const marks=ex.flatMap(x=>x.subs.map(u=>{const v=x.marks?.[s.id]?.m?.[u.n]??'';return{n:u.n,full:u.full,v:v===''||v==='A'?null:+v}}));
 const came=days.filter(v=>v==='P'||v==='L').length,held=days.filter(v=>v==='P'||v==='L'||v==='A').length;
 const got=marks.reduce((a,m)=>a+(m.v||0),0),max=marks.reduce((a,m)=>a+m.full,0);
 const sc=[held?came/held:null,max?got/max:null].filter(v=>v!==null),avg=sc.length?sc.reduce((a,v)=>a+v,0)/sc.length:null;
 const [grade,col,auto]=avg===null?['তথ্য নেই','#5c655f','এই সপ্তাহের তথ্য এখনো যোগ হয়নি।']:avg>=.8?['খুব ভালো','#1f6b4f','এই সপ্তাহে খুব ভালো করেছে। এভাবেই চালিয়ে যেতে হবে।']:avg>=.6?['ভালো','#735508','ভালো করেছে। বাসায় আরেকটু পড়লে আরও ভালো হবে।']:['মনোযোগ দরকার','#8f3a26','পড়াশোনায় আরও মনোযোগ দরকার। নিয়মিত class ও বাসায় পড়া নিশ্চিত করুন।'];
 const logo=await new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='icon.png'});
 try{await document.fonts.load('22px "Noto Sans Bengali"','অ')}catch{}
 const W=720,c=document.createElement('canvas'),g=c.getContext('2d');let blob;
 const t=(v,x,y,z,f='#26302d',a='left',w=600)=>{g.font=w+' '+z+'px Inter,"Noto Sans Bengali",sans-serif';g.fillStyle=f;g.textAlign=a;g.fillText(v,x,y,W-80)};
 const box=(x,y,w,h,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,18);g.fill()};
 const wrap=v=>{g.font='400 24px Inter,"Noto Sans Bengali"';const out=[''];for(const w of v.split(/\s+/)){const q=(out.at(-1)+' '+w).trim();g.measureText(q).width>W-130&&out.at(-1)?out.push(w):out[out.length-1]=q}return out};
 const draw=async note=>{g.font='400 24px Inter';const lines=wrap(note),mh=Math.max(1,marks.length)*62,H=250+190+24+80+mh+24+120+lines.length*36+90;
  c.width=W*2;c.height=H*2;g.setTransform(2,0,0,2,0,0);box(-20,-20,W+40,H+40,'#f5f3ee');g.fillStyle='#123c33';g.fillRect(0,0,W,150);
  g.font='700 38px Inter,"Noto Sans Bengali"';const name=set.name||'Sohag Academy',tw=Math.min(g.measureText(name).width,500),x=(W-tw-(logo?96:0))/2;
  if(logo){box(x,28,78,78,'#fff');g.drawImage(logo,x+5,33,68,68)}
  t(name,x+(logo?96:0),80,38,'#fff','left',700);t('সাপ্তাহিক রিপোর্ট · '+dm(rWeek)+' – '+dm(addD(rWeek,5))+' '+bn(rWeek.slice(0,4)),W/2,134,20,'#e8d3a2','center');
  t(s.name,40,200,34,'#26302d','left',700);t(s.cls+(s.roll?' · Roll '+bn(s.roll):''),40,232,21,'#5c655f');
  let y=250;box(24,y,W-48,190,'#fffefc');t(held?`উপস্থিতি: ${bn(held)} দিনের মধ্যে ${bn(came)} দিন`:'উপস্থিতি: এই সপ্তাহে নেওয়া হয়নি',44,y+48,25,'#123c33');
  ['শনি','রবি','সোম','মঙ্গল','বুধ','বৃহঃ'].forEach((d,i)=>{const v=days[i],bx=44+i*107,[b,f,m]=v==='P'||v==='L'?['#e3efe9','#1f6b4f',v==='L'?'দেরি':'✓']:v==='A'?['#f8ebe6','#8f3a26','✕']:['#f0ede5','#5c655f',v==='E'?'ছুটি':'—'];box(bx,y+72,96,96,b);t(d,bx+48,y+105,19,f,'center');t(m,bx+48,y+148,28,f,'center',700)});
  y+=214;box(24,y,W-48,80+mh,'#fffefc');t(max?`Weekly Exam: মোট ${bn(got)}/${bn(max)}`:'Weekly Exam',44,y+48,25,'#123c33');
  if(!marks.length)t('এই সপ্তাহে কোনো exam হয়নি',44,y+100,22,'#5c655f');
  marks.forEach((m,i)=>{const q=y+92+i*62;t(m.n,44,q,22);t(m.v===null?'অনুপস্থিত':bn(m.v)+'/'+bn(m.full),W-44,q,22,m.v===null?'#8f3a26':'#26302d','right');box(44,q+12,W-88,12,'#ece9e0');if(m.v)box(44,q+12,(W-88)*Math.min(1,m.v/m.full),12,'#1f6b4f')});
  y+=mh+104;box(24,y,W-48,120+lines.length*36,'#fffefc');t('পড়াশোনার অগ্রগতি',44,y+44,25,'#123c33');t('★ '+grade,44,y+88,32,col,'left',700);lines.forEach((l,i)=>t(l,44,y+128+i*36,24,'#26302d','left',400));
  t('কোনো প্রশ্ন থাকলে '+name+'-তে যোগাযোগ করুন',W/2,H-34,20,'#5c655f','center',400);
  blob=await new Promise(ok=>c.toBlob(ok,'image/png'));$('#rimg').src=c.toDataURL()};
 const file=()=>new File([blob],'report-'+(s.sid||s.id)+'-'+rWeek+'.png',{type:'image/png'});
 $('#m').innerHTML=`<button id="back">‹ ফিরে যান</button><img id="rimg" alt="সাপ্তাহিক রিপোর্ট" style="display:block;width:100%;max-width:440px;margin:12px 0;border-radius:14px"><label>মন্তব্য (চাইলে বদলান)<textarea id="note" rows="3">${auto}</textarea></label><div class="grid"><button class="p" id="send">পাঠান</button><button id="share">ছবি share</button><button id="png">ছবি নামান</button><button id="pdf">PDF নামান</button></div>`;
 await draw(auto);
 $('#note').onchange=run(()=>draw($('#note').value.trim()));
 on('#back',weeklyPage);on('#send',()=>waSheet(s,null,blob));on('#png',()=>dl(blob,file().name));
 if(navigator.canShare?.({files:[file()]}))on('#share',()=>navigator.share({files:[file()]}).catch(()=>{}));else $('#share').remove();
 on('#pdf',()=>dl(pdfOf(c),file().name.replace('png','pdf')))}
function pdfOf(c){
 const jpg=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),w=595,h=Math.round(595*c.height/c.width),draw=`q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
 const objs=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>',`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n${jpg}\nendstream`,`<</Length ${draw.length}>>stream\n${draw}\nendstream`];
 let out='%PDF-1.4\n';const at=objs.map((o,i)=>{const p=out.length;out+=`${i+1} 0 obj\n${o}\nendobj\n`;return p});
 const x=out.length;out+=`xref\n0 6\n0000000000 65535 f \n${at.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
 return new Blob([Uint8Array.from(out,ch=>ch.charCodeAt(0))],{type:'application/pdf'})}
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()};
async function accounts(){
 aM||=nowM();await payWatch();const all=(await load()).filter(x=>!x.deleted),by={};
 const row=c=>by[c]??={cash:0,bill:0,got:0};
 const pays=PAY.filter(p=>!p.void&&iso(new Date(p.at)).slice(0,7)===aM).sort((a,b)=>a.at-b.at);
 pays.forEach(p=>row(p.cls).cash+=p.amt);
 all.forEach(x=>ledger(x,paidOf(x.id)).items.filter(i=>i.m===aM).forEach(i=>{const r=row(x.cls);r.bill+=i.amt;r.got+=i.got}));
 const T=Object.values(by).reduce((a,r)=>({cash:a.cash+r.cash,bill:a.bill+r.bill,got:a.got+r.got}),{cash:0,bill:0,got:0});
 const line=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
 $('#m').innerHTML=`<div id="ac"><div class="head"><h1>মাসিক হিসাব</h1><button id="back">আদায়</button></div><div class="pick"><button id="pv">‹</button><b>${monthName(aM)}</b><button id="nx">›</button></div>${line('এই মাসে হাতে এসেছে',tk(T.cash))}${line(monthName(aM)+'-এর বেতন আদায়',tk(T.got)+' / '+tk(T.bill))}${line('এই মাসের বাকি',tk(T.bill-T.got))}<p class="hint">Class অনুযায়ী</p>${Object.entries(by).map(([c,r])=>line(e(c),`<small>হাতে ${tk(r.cash)} · আদায় ${tk(r.got)} · বাকি ${tk(r.bill-r.got)}</small>`)).join('')}<button class="p" id="csv">CSV download</button></div>`;
 on('#back',feePage);on('#pv',()=>{aM=shiftM(aM,-1);return accounts()});on('#nx',()=>{aM=shiftM(aM,1);return accounts()});
 on('#csv',()=>{const q=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"';
  const rows=[['মাস',aM],['Class','হাতে এসেছে','এই মাসের বেতন','আদায়','বাকি'],...Object.entries(by).map(([c,r])=>[c,r.cash,r.bill,r.got,r.bill-r.got]),['মোট',T.cash,T.bill,T.got,T.bill-T.got],[],['তারিখ','রসিদ নং','নাম','Class','টাকা','নিয়েছেন'],...pays.map(p=>[iso(new Date(p.at)),p.no,all.find(x=>x.id===p.sid)?.name,p.cls,p.amt,p.who])];
  dl(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}),'hisab-'+aM+'.csv')});
 paint=()=>{if($('#ac'))accounts()}}

let EX=[],exW,exDraw=()=>{};
const exWatch=()=>exW??=new Promise((ok,no)=>{const q=admin?C('exams'):F.query(C('exams'),F.where('cls','in',me.classes.slice(0,30)));
 F.onSnapshot(q,n=>{EX=n.docs.map(d=>({id:d.id,...d.data()}));ok();exDraw()},x=>{exW=null;no(x)})});
const exOf=c=>EX.filter(x=>x.cls===c&&!x.deleted).sort((a,b)=>b.date.localeCompare(a.date));
const mark=v=>{const t=String(v).trim().replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c));return t===''?'':Number(t)};
const full=x=>x.subs.reduce((a,u)=>a+u.full,0);
function merit(x){const l=Object.entries(x.marks||{}).filter(([,v])=>x.subs.some(u=>(v.m?.[u.n]??'')!=='')).map(([id,v])=>({id,name:v.n,roll:v.r,total:x.subs.reduce((a,u)=>a+(+v.m?.[u.n]||0),0)}));
 l.forEach(a=>a.rank=1+l.filter(b=>b.total>a.total).length);return l.sort((a,b)=>a.rank-b.rank||(+a.roll||999)-(+b.roll||999))}
const score=(x,t)=>`${t}/${full(x)} · ${Math.round(t/full(x)*100)}%`;
const studentsOf=async()=>(await load(cls)).filter(x=>!x.deleted);
async function examPage(){
 cls=classes().includes(cls)?cls:classes()[0];await exWatch();paint=()=>{};
 const draw=()=>{if(!$('#exl'))return;const l=exOf(cls);$('#exl').innerHTML=l.map(x=>`<div class="row" data-x="${x.id}"><span><b>${e(x.name)}</b><br><small>${e(x.date)} · ${x.subs.map(u=>e(u.n)).join(', ')} (${full(x)})</small></span>›</div>`).join('')||'<p class="hint">এই class-এ কোনো exam নেই।</p>';
  $$('[data-x]').forEach(b=>b.onclick=run(()=>markPage(b.dataset.x)))};
 $('#m').innerHTML=`<div class="head"><h1>Exam</h1></div><div class="tabs">${classes().map(c=>`<button data-c="${e(c)}" class="${c===cls?'on':''}">${e(c)}</button>`).join('')}</div><div id="exl"></div><div class="grid"><button class="p" id="new">+ নতুন Exam</button>${can('rp')?'<button id="rpt">Report পাঠান</button>':''}</div>`;
 $$('[data-c]').forEach(b=>b.onclick=run(()=>{cls=b.dataset.c;return examPage()}));
 on('#new',()=>examForm());if($('#rpt'))on('#rpt',()=>reportPage());exDraw=draw;draw()}
function examForm(x){
 exDraw=()=>{};const old=x||exOf(cls)[0];
 const block=(u={})=>`<div class="card x-sub"><div class="x-two"><label>Subject<input class="sn" value="${e(u.n||'')}"></label><label>Total mark<input class="sf" inputmode="numeric" value="${e(u.full||'')}"></label></div><label>Chapter<input class="sc" placeholder="যেমন: অধ্যায় ২, ৩" value="${e(x?u.ch||'':'')}"></label><button class="sx">বাদ দিন</button></div>`;
 $('#m').innerHTML=`<div class="head"><h1>${x?'Exam বদলান':'নতুন Exam'}</h1><button id="back">ফিরে যান</button></div><p class="hint">${e(cls)}${x?'। Subject-এর নাম বদলালে সেই subject-এর mark আবার বসাতে হবে।':''}</p><div class="x-two"><label>Exam-এর নাম<input id="en" list="el" placeholder="Weekly Test" value="${e(x?.name||'')}"></label><label>তারিখ<input id="ed" type="date" value="${x?.date||iso(new Date())}"></label></div><datalist id="el">${[...new Set(EX.map(y=>y.name))].map(n=>`<option value="${e(n)}">`).join('')}</datalist><div id="subs">${(old?.subs||[{}]).map(block).join('')}</div><button id="add">+ আরো subject (combined exam)</button><button class="p" id="ok">Save করে mark দিন</button>`;
 const wire=()=>$$('.sx').forEach(b=>b.onclick=()=>{if($$('.x-sub').length>1)b.closest('.x-sub').remove();else alert('অন্তত একটা subject লাগবে')});wire();
 on('#add',()=>{$('#subs').insertAdjacentHTML('beforeend',block());wire()});
 on('#back',examPage);
 on('#ok',()=>{const name=$('#en').value.trim(),date=$('#ed').value,subs=$$('.x-sub').map(d=>({n:d.querySelector('.sn').value.trim(),full:mark(d.querySelector('.sf').value),ch:d.querySelector('.sc').value.trim()}));
  if(!name||!date||subs.some(u=>!u.n||!(u.full>0))||new Set(subs.map(u=>u.n)).size!==subs.length)return alert('Exam-এর নাম, তারিখ, আর প্রতিটা আলাদা subject-এর total mark লিখুন');
  const ref=x?D('exams',x.id):F.doc(C('exams')),b=F.writeBatch(db);b.set(ref,{cls,name,date,subs},{merge:true});commit(b);return EX.some(y=>y.id===ref.id)?markPage(ref.id):examPage()})}
async function markPage(id,si=0){
 exDraw=()=>{};const x=EX.find(y=>y.id===id),studs=(await studentsOf()).filter(s=>isActive(s)||x.marks?.[s.id]);
 const val={},changed=new Set();studs.forEach(s=>val[s.id]={...x.marks?.[s.id]?.m});
 const draw=()=>{const u=x.subs[si];
  $('#m').innerHTML=`<div class="head"><h1>${e(x.name)}</h1><button id="back">ফিরে যান</button></div><p class="hint">${e(x.cls)} · ${e(x.date)}</p><div class="tabs">${x.subs.map((v,i)=>`<button data-u="${i}" class="${i===si?'on':''}">${e(v.n)} /${v.full}</button>`).join('')}</div>${studs.map(s=>{const v=val[s.id][u.n]??'';return `<div class="row"><span>${e(s.roll)}${s.roll?'. ':''}${e(s.name)}</span><input data-s="${s.id}" inputmode="decimal" style="width:70px" value="${v==='A'?'':v}" ${v==='A'?'disabled':''}><label><input type="checkbox" data-a="${s.id}" ${v==='A'?'checked':''}> Absent</label></div>`}).join('')||'<p class="hint">এই class-এ student নেই।</p>'}<div class="grid"><button class="p" id="sv">Save</button><button id="mr">Merit দেখুন</button><button id="ed">Exam বদলান</button><button id="rm">Exam মুছুন</button></div>`;
  const set_=(sid,v)=>{val[sid][u.n]=v;changed.add(sid);dirty=true};
  $$('[data-s]').forEach(i=>i.oninput=()=>set_(i.dataset.s,i.value));
  $$('[data-a]').forEach(c=>c.onchange=()=>{set_(c.dataset.a,c.checked?'A':'');draw()});
  $$('[data-u]').forEach(b=>b.onclick=()=>{si=+b.dataset.u;draw()});
  on('#back',()=>{if(leave()){dirty=false;return examPage()}});
  on('#ed',()=>{if(leave()){dirty=false;examForm(x)}});
  on('#mr',()=>{if(leave()){dirty=false;meritPage(id)}});
  on('#rm',()=>{if(!confirm(x.name+' exam মুছবেন?'))return;dirty=false;const b=F.writeBatch(db);b.set(D('exams',id),{deleted:true,pub:0},{merge:true});if(x.pub&&set.board?.[x.cls])b.update(D('board',set.board[x.cls]),new F.FieldPath('exams',id),F.deleteField());commit(b);return examPage()});
  on('#sv',()=>{const marks={};for(const s of studs.filter(s=>changed.has(s.id))){const m={};for(const v of x.subs){const raw=val[s.id][v.n]??'',n=raw==='A'?'A':mark(raw);if(n!=='A'&&n!==''&&!(n>=0&&n<=v.full))return alert(s.name+': '+v.n+' 0 থেকে '+v.full+'-এর মধ্যে লিখুন');m[v.n]=n}marks[s.id]={n:s.name,r:s.roll||'',m}}
   if(changed.size){const b=F.writeBatch(db);b.set(D('exams',id),{marks},{merge:true});commit(b)}changed.clear();dirty=false;alert('Save হলো')})};
 draw()}
function card(title,sub,rows){
 const W=800,H=250+rows.length*56,c=document.createElement('canvas');c.width=W*2;c.height=H*2;const g=c.getContext('2d');g.scale(2,2);
 const t=(v,x,y,size=21,color='#24302c',al='left',max=W-112)=>{g.font=size+'px "Noto Sans Bengali",system-ui,sans-serif';g.fillStyle=color;g.textAlign=al;g.fillText(v,x,y,max)};
 g.fillStyle='#fdfcf8';g.fillRect(0,0,W,H);g.fillStyle='#2f6f62';g.fillRect(0,0,W,8);
 t(set.name,W/2,60,32,'#24302c','center');t(title,W/2,110,25,'#2f6f62','center');t(sub,W/2,144,18,'#7b8782','center');
 rows.forEach(([a,b],i)=>{const y=200+i*56;t(a,56,y,21,'#24302c','left',420);t(b,W-56,y,21,'#24302c','right',260);g.fillStyle='#e6e9e4';g.fillRect(56,y+18,W-112,1)});return c}
async function imagePage(c,name,back,s){
 exDraw=()=>{};const blob=await new Promise(ok=>c.toBlob(ok,'image/png')),file=new File([blob],name,{type:'image/png'});
 const phoneShare=/Android|iPhone|iPad/i.test(navigator.userAgent)&&navigator.canShare?.({files:[file]});
 $('#m').innerHTML=`<button id="back">‹ ফিরে যান</button><img alt="ছবি" src="${c.toDataURL()}" style="display:block;width:100%;max-width:440px;margin:12px 0"><div class="grid">${phoneShare||s&&see('contacts')?'<button class="p" id="wa">WhatsApp-এ পাঠান</button>':''}<button id="png">ছবি নামান</button></div>`;
 on('#back',back);on('#png',()=>dl(blob,name));
 if($('#wa'))$('#wa').onclick=()=>{if(phoneShare)navigator.share({files:[file]}).catch(()=>{});else waSheet(s,null,blob)}}
function meritPage(id){
 exDraw=()=>{};const x=EX.find(y=>y.id===id),l=merit(x);
 $('#m').innerHTML=`<div class="head"><h1>Merit</h1><button id="back">ফিরে যান</button></div><p class="hint">${e(x.cls)} · ${e(x.name)} · ${e(x.date)}</p>${l.length?'<button class="p" id="lbv">🏆 Leaderboard দেখুন</button>':''}${l.map(a=>`<div class="row"><span><b>${bn(a.rank)}. ${e(a.name)}</b><br><small>${e(sidOf(a.id))}</small></span>${score(x,a.total)}</div>`).join('')||'<p class="hint">এখনও mark বসানো হয়নি।</p>'}${l.length?'<button class="p" id="lb">Leaderboard ছবি</button>':''}`;
 on('#back',()=>markPage(id));
 if(l.length){$('#m').insertAdjacentHTML('beforeend',`<div class="card" style="margin-top:14px"><p>${x.pub?'<b>Published ✓</b> Mark বদলালে আবার Publish চাপুন।':'Publish না করা পর্যন্ত student দেখবে না।'}</p><button class="p" id="pub">${x.pub?'আবার Publish':'Publish'}</button> ${x.pub?'<button id="unpub">Publish বন্ধ করুন</button>':''}</div>`);
  on('#pub',async()=>{await publish(x,true);meritPage(id)});if($('#unpub'))on('#unpub',async()=>{await publish(x,false);meritPage(id)})}
 if(l.length)on('#lbv',run(()=>lbPage(x,()=>meritPage(id))));
 if(l.length)on('#lb',()=>imagePage(card(x.name+' · Merit',x.cls+' · '+x.date,l.map(a=>[bn(a.rank)+'. '+a.name+(sidOf(a.id)?' ('+sidOf(a.id)+')':''),score(x,a.total)])),'merit.png',()=>meritPage(id)))}
let rType='week',rDate;
async function reportPage(sid){
 exDraw=()=>{};rDate||=iso(new Date());const studs=(await studentsOf()).filter(isActive),s=studs.find(a=>a.id===sid);
 const d=new Date(rDate+'T12:00');let from,to;
 if(rType==='week'){d.setDate(d.getDate()-(d.getDay()+1)%7);from=iso(d);d.setDate(d.getDate()+6);to=iso(d)}else{from=rDate.slice(0,7)+'-01';to=rDate.slice(0,7)+'-31'}
 $('#m').innerHTML=`<div class="head"><h1>Report</h1><button id="back">ফিরে যান</button></div><div class="tabs"><button data-r="week" class="${rType==='week'?'on':''}">সাপ্তাহিক</button><button data-r="month" class="${rType==='month'?'on':''}">মাসিক</button></div><input id="rd" type="date" value="${rDate}"><p class="hint">${e(cls)} · ${from} থেকে ${to}। Student বেছে নিন।</p>${studs.map(a=>`<div class="row" data-p="${a.id}"><span>${e(a.roll)}${a.roll?'. ':''}${e(a.name)} <small>${e(a.sid)}</small></span>›</div>`).join('')}`;
 on('#back',examPage);$('#rd').onchange=run(ev=>{rDate=ev.target.value||rDate;return weeklyPage()});
 $$('[data-r]').forEach(b=>b.onclick=run(()=>{rType=b.dataset.r;return weeklyPage()}));
 $$('[data-p]').forEach(b=>b.onclick=run(()=>reportPage(b.dataset.p)));
 if(!s)return;const rows=[];
 if(can('av')){const t={P:0,A:0,L:0,E:0};
  for(const m of new Set([from.slice(0,7),to.slice(0,7)])){const a=(await F.getDoc(D('attendance',m+'_'+cls.replace('/','-'))).catch(()=>null))?.data();
   for(const [n,v] of Object.entries(a?.d?.[sid]||{})){const day=m+'-'+String(+n).padStart(2,'0');if(day>=from&&day<=to&&!a.off?.[n]&&v in t)t[v]++}}
  const all=t.P+t.A+t.L;rows.push(['উপস্থিতি',all?bn(t.P+t.L)+'/'+bn(all)+' দিন':'তথ্য নেই']);if(t.E)rows.push(['ছুটি',bn(t.E)+' দিন'])}
 for(const x of exOf(cls).filter(x=>x.date>=from&&x.date<=to).reverse()){const r=merit(x).find(a=>a.id===sid);if(!r)continue;
  rows.push([x.name+' ('+x.date+')',score(x,r.total)+' · Merit '+bn(r.rank)]);
  x.subs.forEach(u=>{const v=x.marks[sid].m?.[u.n]??'';rows.push(['    '+u.n,v==='A'?'Absent':v===''?'-':v+'/'+u.full])})}
 await imagePage(card((rType==='week'?'সাপ্তাহিক':'মাসিক')+' Report · '+s.name,s.cls+(s.sid?' · '+s.sid:'')+(s.roll?' · Roll '+s.roll:'')+' · '+from+' – '+to,rows),'report.png',()=>reportPage(),s)}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

/* Student login, IDs, publish */
const CODE={'Class 6':'6','Class 7':'7','Class 8':'8','SSC Commerce':'C','SSC Science':'S','HSC 1st Year':'11','HSC 2nd Year':'12'};
const codeOf=c=>set.code?.[c]||CODE[c]||String(c).match(/\d+/)?.[0]||'X';
const okId=(v,c)=>{const p='SA'+codeOf(c);return !!v&&v.startsWith(p)&&/^\d{2,}$/.test(v.slice(p.length))};
const digits=v=>String(v).trim().replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c));
const sidOf=id=>store.students?.find(d=>d.id===id)?.data().sid||'';
const hash=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const order=(a,b)=>{const i=c=>{const n=set.classes.indexOf(c);return n<0?999:n};return i(a.cls)-i(b.cls)||(+a.roll||999)-(+b.roll||999)||String(a.name).localeCompare(String(b.name))};
const allStudents=async()=>(await F.getDocsFromServer(C('students'))).docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.name).sort(order);
async function newIds(){needNet();if(set.sidDone)return alert('চালু আছে। Class বদলালে ID নিজে থেকে বদলায়।');
 if(!confirm('সব student class অনুযায়ী নতুন ID পাবে। আগে একটা backup download হবে। চালিয়ে যাবেন?'))return;
 await backup();const all=await allStudents();
 await chunks(all.map(x=>b=>b.set(D('students',x.id),{oldSid:x.oldSid??x.sid??''},{merge:true})));
 await saveSet({sidDone:true});await syncLogin();alert('ID দেওয়া হলো');settings()}
async function setCode(c,input){needNet();const v=input.value.trim().toUpperCase(),old=codeOf(c);
 if(!/^[A-Z0-9]{1,3}$/.test(v)||set.classes.some(x=>x!==c&&codeOf(x)===v)){input.value=old;return alert('আলাদা code দিন (১ থেকে ৩টা অক্ষর বা সংখ্যা)')}
 if(v===old)return;if(!confirm(c+'-এর সব student-এর ID বদলে যাবে। ঠিক আছে?')){input.value=old;return}
 await saveSet({code:{...set.code,[c]:v}});await syncLogin();alert('Code save হলো')}
let timer,logins,syncing=Promise.resolve();
function soon(){clearTimeout(timer);timer=setTimeout(()=>syncLogin().catch(x=>console.warn(x)),2500)}
function syncLogin(){return syncing=syncing.catch(()=>{}).then(doSync)}
async function doSync(){if(!admin||!navigator.onLine)return;
 const sn=await F.getDocFromServer(D('meta','settings'));if(sn.exists())set={...set,...sn.data()};
 if(!set.sidDone)return;
 const all=await allStudents(),seen=new Set(),need=[],seq={...set.seq};
 for(const x of all){if(okId(x.sid,x.cls)&&!seen.has(x.sid)){seen.add(x.sid);const c=codeOf(x.cls);seq[c]=Math.max(seq[c]||0,+x.sid.slice(2+c.length))}else need.push(x)}
 const ops=[];
 for(const x of need){const c=codeOf(x.cls);let sid=x.ids?.[c];
  if(!okId(sid,x.cls)||seen.has(sid))do{seq[c]=(seq[c]||0)+1;sid='SA'+c+String(seq[c]).padStart(2,'0')}while(seen.has(sid));
  seen.add(sid);x.sid=sid;ops.push(b=>b.set(D('students',x.id),{sid,ids:{[c]:sid}},{merge:true}))}
 if(need.length){await saveSet({seq});await chunks(ops)}
 logins??=new Map((await F.getDocsFromServer(C('login'))).docs.map(d=>[d.id,d.data()]));
 const want=new Map();
 for(const x of all){const pin=set.pin?.[x.cls],b=set.board?.[x.cls];if(pin&&b&&!x.deleted&&isActive(x))want.set(await hash(x.sid+'|'+pin),{b,sid:x.sid})}
 const lops=[];
 for(const [k,v] of want){const o=logins.get(k);if(!o||o.b!==v.b||o.sid!==v.sid)lops.push(b=>b.set(D('login',k),v))}
 for(const k of logins.keys())if(!want.has(k))lops.push(b=>b.delete(D('login',k)));
 try{await chunks(lops);logins=want}catch(x){logins=null;throw x}}
async function setPin(c,input){needNet();const v=digits(input.value);if(v&&!/^\d{4}$/.test(v)){input.value=set.pin?.[c]||'';return alert('৪ সংখ্যার PIN দিন')}
 const id=set.board?.[c]||F.doc(C('board')).id;
 await F.setDoc(D('board',id),{cls:c,name:set.name},{merge:true});
 await saveSet({pin:{...set.pin,[c]:v},board:{...set.board,[c]:id}});await syncLogin();
 alert(!set.sidDone?'PIN save হলো। এবার "নতুন ID দিন" চাপুন।':v?'PIN save হলো':'এই class-এর student login বন্ধ হলো')}
async function publish(x,yes){needNet();const bid=set.board?.[x.cls];if(!bid)return alert('আগে Admin-কে Settings-এ এই class-এর PIN দিতে হবে।');
 await watch();const b=F.writeBatch(db);
 if(yes){const rows=merit(x).map(a=>({rank:a.rank,name:a.name||'',sid:sidOf(a.id),total:a.total,m:x.subs.map(u=>x.marks[a.id].m?.[u.n]??'')}));
  b.set(D('board',bid),{cls:x.cls,name:set.name,exams:{[x.id]:{name:x.name,date:x.date,full:full(x),subs:x.subs.map(u=>u.n),ch:x.subs.map(u=>u.ch||''),rows}}},{merge:true})}
 else b.update(D('board',bid),new F.FieldPath('exams',x.id),F.deleteField());
 b.set(D('exams',x.id),{pub:yes?Date.now():0},{merge:true});await b.commit()}
function studentLogin(msg=''){document.body.className='auth';$('#nav').innerHTML='';
 let saved;try{saved=JSON.parse(localStorage.getItem('sa-stu'))}catch{}
 if(saved&&!msg)return showResult(saved.sid,saved.pin).catch(()=>studentLogin('Result আনা যায়নি। Internet দেখে আবার চেষ্টা করুন।'));
 $('#m').innerHTML=`<div class="box"><img src="icon.png" alt=""><h1>${e(set.name)}</h1>${msg?`<p>${e(msg)}</p>`:''}<input id="si" placeholder="আপনার ID (যেমন SA601)" autocapitalize="characters"><input id="sp" placeholder="Class-এর PIN (৪ সংখ্যা)" inputmode="numeric" maxlength="4"><button class="p" id="sgo">Student Login</button><p><button id="staff">Teacher / Admin login</button></p></div>`;
 on('#staff',()=>staffLogin());
 on('#sgo',()=>{let sid=digits($('#si').value).toUpperCase().replace(/\s/g,'');if(sid&&!sid.startsWith('SA'))sid='SA'+sid;return showResult(sid,digits($('#sp').value))})}
async function showResult(sid,pin){
 const ref=D('login',await hash(sid+'|'+pin));
 const fail=()=>{try{localStorage.removeItem('sa-stu')}catch{}studentLogin('ID বা PIN মেলেনি')};
 const keep=()=>{try{localStorage.setItem('sa-stu',JSON.stringify({sid,pin}))}catch{}};
 const cl=await F.getDocFromCache(ref).catch(()=>null),cb=cl?.exists()?await F.getDocFromCache(D('board',cl.data().b)).catch(()=>null):null;
 if(cb?.exists()){const d=cb.data(),old=JSON.stringify(d);keep();studentApp(d,sid);
  (async()=>{const l=await F.getDocFromServer(ref),bd=l.exists()&&await F.getDocFromServer(D('board',l.data().b));
   if(!bd||!bd.exists())return fail();
   if(JSON.stringify(bd.data())===old)return;
   for(const k in d)delete d[k];Object.assign(d,bd.data());
   const at=$('[data-s].on');if(at&&['Dashboard','Result'].includes(at.dataset.s))at.click()})().catch(()=>{});return}
 const l=await F.getDoc(ref),bd=l.exists()&&await F.getDoc(D('board',l.data().b));
 if(!bd||!bd.exists())return fail();
 keep();studentApp(bd.data(),sid)}

/* Student ও Teacher dashboard: admin dashboard-এর মতো design, শুধু অনুমতি পাওয়া জিনিস */
const ABOUT={Result:'Exam-এর mark ও merit',Store:'Notes ও Sheets',Community:'Group, Facebook, YouTube',Students:'Student list',Attendance:'হাজিরা','বেতন':'Fee',Exam:'Mark ও merit',History:'কে কী করেছে'};
function homeHtml(hello,names,main,extra=''){const h=new Date().getHours(),css=document.getElementById('rolecss');
 if(!css)document.head.insertAdjacentHTML('beforeend','<style id="rolecss">@media(max-width:860px){body:has(#dash.role):not(.auth) #top{display:flex}}</style>');
 return`<div id="dash" class="role"><header class="d-head"><img src="icon.png" alt=""><div><b>${e(set.name)}</b><small>Be the best version of yourself.</small></div></header><h1>${h<12?'Good morning':h<17?'Good afternoon':'Good evening'}! 👋</h1><p class="d-date">${e(hello)}${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short',year:'numeric'})}</p>
 <div class="d-grid">${names.map((n,i)=>`<button class="d-class" data-go="${n}"><i class="c${i%6}"><svg viewBox="0 0 24 24"><path d="${I[n]}"/></svg></i><span><b>${n}</b><small>${ABOUT[n]||''}</small></span></button>`).join('')}</div>
 ${main?`<button id="take" data-go="${main[0]}"><span>${main[1]}</span><span>→</span></button>`:''}${extra}</div>`}
async function teacherHome(){const names=$$('[data-t]').map(x=>x.textContent.trim()).filter(n=>n!=='Dashboard'&&n!=='Logout');
 const all=can('sv')&&me.classes.length?(await load()).filter(x=>!x.deleted&&isActive(x)):null;
 if(!$('[data-t="0"].on'))return;
 $('#m').innerHTML=homeHtml(me.name+' · ',names,can('av')?['Attendance','Attendance নিন']:null,all?`<div class="d-title"><b>Class overview</b></div><div class="d-grid">${classes().map((c,i)=>`<button class="d-class" data-k="${e(c)}"><i class="c${i%6}">${ic('cap')}</i><span><b>${e(c)}</b><small>${all.filter(x=>x.cls===c).length} Students</small></span></button>`).join('')}</div>`:'');
 $$('[data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go));
 $$('[data-k]').forEach(x=>x.onclick=()=>{cls=x.dataset.k;st='Active';trash=false;go('Students')});
 paint=()=>{if($('#dash')&&!$('dialog'))teacherHome()}}
function studentApp(d,sid){const exams=()=>Object.values(d.exams||{}).sort((a,b)=>b.date.localeCompare(a.date));
 let ym=(exams()[0]?.date||new Date().toISOString()).slice(0,7);
 const result=()=>{const list=exams(),[y,m]=ym.split('-').map(Number),l=list.filter(x=>x.date.startsWith(ym));
  const card=(x,k)=>{const me=x.rows.find(r=>r.sid===sid),ab=me&&me.m.every(v=>v==='A');
   return `<details class="ex"${k?'':' open'}><summary><div class="day"><b>${e(x.date.slice(8))}</b><small>${MON[m-1]}</small></div><span><b>${e(x.name)}</b><small>${x.subs.map((n,j)=>e(n)+(x.ch?.[j]?' ('+e(x.ch[j])+')':'')).join(', ')} · মোট ${x.full}</small></span><div class="got">${me?`<b>${ab?'Absent':me.total+'/'+x.full}</b>${ab?'':`<small>${bn(me.rank)} নম্বর</small>`}`:'<b>—</b>'}</div></summary><div class="in">${lbHtml(x,list.slice(list.indexOf(x)+1).find(z=>z.name===x.name),sid)}</div></details>`};
  $('#m').innerHTML=`<div class="head"><div><h1>🏆 Leaderboard</h1><small>${e(d.cls)} · ${e(sid)}</small></div></div><div class="mbar"><button id="mprev" aria-label="আগের মাস">‹</button><button id="mpick">${MONTHS[m-1]} ${y}<i>▾</i></button><button id="mnext" aria-label="পরের মাস">›</button></div>${l.length?`<p class="hint">এই মাসে ${bn(l.length)}টা পরীক্ষা</p>`+l.map(card).join(''):`<div class="nores">এই মাসে কোনো result নেই<br><small>অন্য মাস বেছে নিন</small></div>`}`;
  const step=n=>{const t=y*12+m-1+n;ym=Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0');result()};
  $('#mprev').onclick=()=>step(-1);$('#mnext').onclick=()=>step(1);
  $('#mpick').onclick=()=>monthPick(ym,v=>{ym=v;result()})};
 const dash=()=>{const name=exams().flatMap(x=>x.rows).find(r=>r.sid===sid)?.name;$('#m').innerHTML=homeHtml((name?name+' · ':'')+sid+' · ',['Result','Store','Community'],['Result','Result দেখুন']);$$('[data-go]').forEach(x=>x.onclick=()=>open(x.dataset.go))};
 const pages={Dashboard:dash,Result:result,Store:()=>shopUI.shop(true),Community:()=>shopUI.community(true)};
 const open=n=>{if(n==='Logout')return ask('আবার ঢুকতে ID আর PIN লাগবে।',()=>{try{localStorage.removeItem('sa-stu')}catch{}location.reload()});
  $$('[data-s]').forEach(x=>x.classList.toggle('on',x.dataset.s===n));$('#tt').textContent=n;scrollTo(0,0);return pages[n]()};
 document.body.className='';$('#h').textContent=set.name;
 $('#nav').innerHTML=[...Object.keys(pages),'Logout'].map(n=>`<button data-s="${n}"><svg viewBox="0 0 24 24"><path d="${I[n]}"/></svg>${n}</button>`).join('');
 $$('[data-s]').forEach(b=>b.onclick=run(()=>open(b.dataset.s)));open('Dashboard')}

const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'],MON=MONTHS.map(x=>x.slice(0,3));
function monthPick(ym,done){const d=document.createElement('dialog');d.className='mp';let y=+ym.slice(0,4);
 const draw=()=>{d.innerHTML=`<div class="yr"><button data-y="-1" aria-label="আগের বছর">‹</button><b>${y}</b><button data-y="1" aria-label="পরের বছর">›</button></div><div class="ms">${MON.map((n,i)=>`<button data-m="${String(i+1).padStart(2,'0')}"${ym===y+'-'+String(i+1).padStart(2,'0')?' class="on"':''}>${n}</button>`).join('')}</div>`;
  d.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{y+=+b.dataset.y;draw()});
  d.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{d.close();done(y+'-'+b.dataset.m)})};
 draw();d.onclick=ev=>{if(ev.target===d)d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal()}

function lbHtml(x,prev,sid){const multi=x.subs.length>1;
  const absent=r=>r.m.every(v=>v==='A'),move=r=>{const p=prev?.rows.find(y=>y.sid===r.sid),d=p?p.rank-r.rank:0;return d>0?`<em class="up">▲ ${bn(d)}</em>`:d<0?`<em class="down">▼ ${bn(-d)}</em>`:''};
  const marks=r=>multi?x.subs.map((n,j)=>`${e(n)} <b>${r.m[j]==='A'?'Absent':r.m[j]===''?'-':e(r.m[j])}</b>`).join(' · '):'';
  const me=x.rows.find(r=>r.sid===sid),aim=me&&!absent(me)&&me.rank>1?x.rows[me.rank>3?2:0]:null,need=aim?aim.total-me.total:0;
  const step=r=>{const k=x.rows.indexOf(r);const g=Math.min(r.rank,3)-1;return `<div class="p${g}${r.sid===sid?' mine':''}"><span>${['👑','🥈','🥉'][g]}</span>${g?'':'<em>⭐ TOPPER</em>'}<b>${e(r.name)}</b><strong>${r.total}/${x.full}</strong><small>${Math.round(r.total/x.full*100)}%</small></div>`};
  const top=x.rows.slice(0,3),rest=multi?x.rows:x.rows.slice(3);
  return `<p class="hint">${x.subs.map((n,j)=>e(n)+(x.ch?.[j]?' ('+e(x.ch[j])+')':'')).join(', ')}</p><div class="lb">${[top[1],top[0],top[2]].map(r=>r?step(r):'<i></i>').join('')}</div>
  ${me?`<div class="lb-me"><b>তুমি ${bn(me.rank)} নম্বরে ${move(me)}</b><span>${absent(me)?'Absent':me.total+'/'+x.full}</span>${need>0?`<small>${me.rank>3?'৩':'১'} নম্বরে উঠতে আর ${bn(need)} mark</small>`:me.rank===1?'<small>তুমিই সবার উপরে! ধরে রাখো।</small>':''}</div>`:''}
  ${rest.map(r=>`<div class="card lb-row${r.sid===sid?' mine':''}"><b>${bn(r.rank)}</b><span><b>${e(r.name)}</b> ${move(r)}<small>${e(r.sid)}${multi?'<br>'+marks(r):''}</small></span><b>${absent(r)?'Absent':r.total+'/'+x.full}</b></div>`).join('')}`}
const lbData=x=>({full:full(x),subs:x.subs.map(u=>u.n),ch:x.subs.map(u=>u.ch||''),rows:merit(x).map(a=>({rank:a.rank,name:a.name||'',sid:sidOf(a.id),total:a.total,m:x.subs.map(u=>x.marks[a.id].m?.[u.n]??'')}))});
async function lbPage(x,back){await watch();const l=exOf(x.cls),prev=l.slice(l.findIndex(y=>y.id===x.id)+1).find(y=>y.name===x.name&&merit(y).length);
 $('#m').innerHTML=`<div class="lb-page"><div class="head"><div><h1>🏆 Leaderboard</h1><small>${e(x.cls)} · ${e(x.name)} · ${e(x.date)}</small></div><button id="lbk">ফিরে যান</button></div><div id="rows">${merit(x).length?lbHtml(lbData(x),prev&&lbData(prev)):'<div class="empty">আগে mark দিন।</div>'}</div></div>`;
 scrollTo(0,0);on('#lbk',back)}
function ask(text,yes){const d=document.createElement('dialog');d.className='confirm';
 d.innerHTML=`<b>Log out করবেন?</b><p>${text}</p><div><button>না, থাকব</button><button class="danger">হ্যাঁ, Log out</button></div>`;
 document.body.append(d);const [no,ok]=d.querySelectorAll('button');no.onclick=()=>d.close();ok.onclick=()=>{d.close();return yes()};d.onclose=()=>d.remove();d.showModal();no.focus()}
const opened=new Set();
function fold(){const NAMES={'বেতন':['বেতন','প্রতি class-এর বেতন, শুরুর মাস'],'WhatsApp message':['WhatsApp message','বেতন চাওয়া, অনুপস্থিত'],'Student login':['Student login','PIN আর ID code'],'Class':['Class','যোগ, নাম বদল, পরের class'],'data':['Data আর Backup','আনা, download, ফিরিয়ে আনা']};
 const m=$('#m'),kids=[...m.children],box={};
 const make=(key,title,sub)=>{if(box[key])return box[key];const d=document.createElement('details');d.className='cat';d.open=opened.has(key);d.innerHTML=`<summary><span><b>${title}</b><small>${sub}</small></span></summary><div></div>`;d.ontoggle=()=>d.open?opened.add(key):opened.delete(key);m.append(d);return box[key]=d.lastChild};
 m.innerHTML='<div class="head"><h1>Settings</h1></div>';let cur=make('info','কোচিং-এর তথ্য','নাম, ঠিকানা, phone');
 for(const el of kids){if(el.tagName==='H3'){const t=el.textContent;if(NAMES[t])cur=make(t,...NAMES[t]);else{cur=make('data',...NAMES.data);cur.append(el)}}else cur.append(el)}}
