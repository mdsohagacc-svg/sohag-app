// Notes ও Sheets store + Community page
export function initStore({F,db,D,C,$,$$,e,on,getSet,isAdmin,getMe}){
const num=v=>Number(String(v).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)))||0;
const tk=n=>n?'৳'+n:'FREE';
const url=v=>/^https:\/\/\S+$/.test(v||'')?v:'';
const info=i=>[i.note,i.marks&&i.marks+' নম্বর',i.pages&&i.pages+' পৃষ্ঠা'].filter(Boolean).map(e).join(' · ');
const docs=s=>s.docs.map(d=>({id:d.id,...d.data()}));
const row=(a,b)=>`<div class="arow"><b>${a}</b>${b}</div>`;
const link=(u,t)=>url(u)?`<a class="btn" href="${e(u)}" target="_blank" rel="noopener">${t}</a>`:'';
const back=()=>{history.replaceState(null,'',location.pathname);location.reload()};
const page=(h,inside)=>{if(inside===true){$('#m').innerHTML=`<div class="box">${h}</div>`;return}document.body.className='auth';$('#nav').innerHTML='';$('#m').innerHTML=`<div class="box">${h}<p><button id="pback">ফিরে যান</button></p></div>`;$('#pback').onclick=back};

/* Student: ID দিয়ে list আর order */
function shop(inside){let sid='';try{sid=JSON.parse(localStorage.getItem('sa-stu'))?.sid||''}catch{}
 page(`<h1>Notes ও Sheets</h1><input id="oid" placeholder="আপনার ID (যেমন SA601)" autocapitalize="characters" value="${e(sid)}"><button class="p" id="osee">Sheet দেখুন</button><div id="ol"></div>`,inside);
 if(inside===true){$('#oid').readOnly=true;$('#osee').hidden=true}
 on('#osee',async()=>{let id=$('#oid').value.toUpperCase().replace(/[০-৯]/g,d=>num(d)).replace(/[\s/]/g,'');if(!id)return;if(!id.startsWith('SA'))id='SA'+id;
  const me=await F.getDoc(D('ids',id));if(!me.exists())return alert('এই ID পাওয়া যায়নি');
  const cls=me.data().cls,l=docs(await F.getDocs(F.query(C('items'),F.where('cls','==',cls)))).filter(i=>i.on),pick=new Set();
  $('#ol').innerHTML=`<p>${e(cls)} · ${e(id)}<br><small>PDF কপি group-এ ফ্রি। দাম শুধু print কপির।</small></p>`+(l.map(i=>row(`${e(i.name)}<br><small>${info(i)} · ${tk(i.price)}</small>`,link(i.link,'Demo')+`<button data-i="${e(i.id)}">যোগ</button>`)).join('')||'<p>এখন কোনো sheet নেই</p>')+(l.length?'<button class="p" id="send" disabled>Order দিন</button>':'');
  $$('[data-i]').forEach(b=>b.onclick=()=>{const k=b.dataset.i;pick.has(k)?pick.delete(k):pick.add(k);b.textContent=pick.has(k)?'✓ নিয়েছি':'যোগ';b.classList.toggle('p',pick.has(k));
   $('#send').disabled=!pick.size;$('#send').textContent=`Order দিন (${pick.size}টা, ৳${l.filter(i=>pick.has(i.id)).reduce((a,i)=>a+i.price,0)})`});
  if(l.length)on('#send',async()=>{if(!navigator.onLine)return alert('Internet চালু করুন');$('#send').disabled=true;const ok=[],no=[];
   for(const i of l.filter(i=>pick.has(i.id)))try{await F.setDoc(D('orders',id+'_'+i.id),{sid:id,item:i.id,cls,at:Date.now(),paid:false,given:false});ok.push(i.name)}catch{no.push(i.name)}
   $('#ol').innerHTML=(ok.length?`<p><b>Order পাওয়া গেছে:</b><br>${ok.map(e).join('<br>')}<br>Class-এ টাকা দিয়ে sheet নিন।</p>`:'')+(no.length?`<p>হয়নি (সম্ভবত আগেই order করা আছে):<br>${no.map(e).join('<br>')}</p>`:'')})})}

/* Admin */
let items=[],orders=[],studs=[],ids,ready,tab='list';
function watch(){if(ready)return;ready=true;
 if(!isAdmin()){const m=getMe(),c=m.classes.slice(0,30);F.onSnapshot(C('items'),s=>{items=docs(s);draw()});if(!c.length)return;
  const q=n=>F.query(C(n),F.where('cls','in',c));F.onSnapshot(q('orders'),s=>{orders=docs(s);draw()});if(m.perms.sv)F.onSnapshot(q('students'),s=>{studs=docs(s);draw()});return}
 F.onSnapshot(C('items'),s=>{items=docs(s);draw()});F.onSnapshot(C('orders'),s=>{orders=docs(s);draw()})}
// order-এর সময় ID যাচাইয়ের জন্য শুধু ID আর class publish হয়
function syncIds(){F.onSnapshot(C('students'),{includeMetadataChanges:true},async s=>{studs=docs(s);draw();if(s.metadata.fromCache)return;
 ids??=new Map(docs(await F.getDocs(C('ids'))).map(d=>[d.id,d.cls]));
 const want=new Map(studs.filter(x=>x.sid&&!x.sid.includes('/')&&!x.deleted&&(x.status||'Active')==='Active').map(x=>[x.sid,x.cls||'']));
 for(const [k,c] of want)if(ids.get(k)!==c){ids.set(k,c);F.setDoc(D('ids',k),{cls:c}).catch(()=>ids=null)}
 for(const k of [...ids.keys()])if(!want.has(k)){ids.delete(k);F.deleteDoc(D('ids',k)).catch(()=>ids=null)}})}
const save=p=>p.catch(x=>alert('Save হয়নি: '+x.message));
function draw(){if(!$('#store')||$('#form'))return;
 $('#store').innerHTML=`<div class="head"><h1>Notes ও Sheets</h1></div><div class="tabs"><button data-v="list" class="${tab==='list'?'on':''}">Available</button><button data-v="ord" class="${tab==='ord'?'on':''}">Orders</button></div><div id="body"></div>`;
 $$('[data-v]').forEach(b=>b.onclick=()=>{tab=b.dataset.v;draw()});
 const B=$('#body'),classes=getSet().classes;
 if(!isAdmin()){tab='ord';$('#store .tabs').remove()}
 if(tab==='list'){
  B.innerHTML=`<div class="acts2"><button id="pr">Price list print/PDF</button><button class="p" id="new">+ নতুন sheet</button></div>`+classes.filter(c=>items.some(i=>i.cls===c)).map(c=>`<h3>${e(c)}</h3>`+items.filter(i=>i.cls===c).sort((a,b)=>a.at-b.at).map(i=>row(`${e(i.name)}${i.on?'':' (বন্ধ)'}<br><small>${info(i)} · ${tk(i.price)}</small>`,`<button data-ed="${e(i.id)}">বদলান</button>`)).join('')).join('');
  $('#new').onclick=()=>form();$('#pr').onclick=()=>window.print();
  $$('[data-ed]').forEach(b=>b.onclick=()=>form(items.find(i=>i.id===b.dataset.ed)));
 }else{
  const done=o=>o.paid&&o.given,who=o=>studs.find(s=>s.sid===o.sid)?.name||'';
  const line=o=>row(`${e(who(o))}<br><small>${e(o.sid)}</small>`,['paid:টাকা পেয়েছি','given:দিয়েছি'].map(x=>{const[k,t]=x.split(':');return`<button data-o="${e(o.id)}" data-k="${k}" class="${o[k]?'p':''}">${o[k]?'✓ ':''}${t}</button>`}).join('')+(isAdmin()?`<button data-x="${e(o.id)}" aria-label="বাতিল">✕</button>`:''));
  const got=orders.filter(o=>o.paid).reduce((a,o)=>a+(items.find(i=>i.id===o.item)?.price||0),0);
  B.innerHTML=`<p>Sheet বাবদ টাকা পেয়েছেন: ৳${got}</p>`+(items.map(i=>{const l=orders.filter(o=>o.item===i.id&&!done(o));return l.length?`<details class="cat" open><summary><span><b>${e(i.name)}</b><small>${e(i.cls)} · ${l.filter(o=>!o.given).length}টা print লাগবে</small></span></summary><div>${l.map(line).join('')}</div></details>`:''}).join('')||'<p>নতুন order নেই</p>')+`<details class="cat"><summary><span><b>শেষ হয়েছে (${orders.filter(done).length})</b></span></summary><div>${orders.filter(done).map(o=>`<small>${e(items.find(i=>i.id===o.item)?.name)}</small>`+line(o)).join('')}</div></details>`;
  $$('[data-o]').forEach(b=>b.onclick=()=>{const o=orders.find(o=>o.id===b.dataset.o),k=b.dataset.k;save(F.updateDoc(D('orders',o.id),{[k]:!o[k]}))});
  $$('[data-x]').forEach(b=>b.onclick=()=>{if(confirm('এই order বাতিল করবেন?'))save(F.deleteDoc(D('orders',b.dataset.x)))})}}
function form(i={on:true}){const f=[['name','নাম',i.name],['note','ছোট বিবরণ',i.note],['marks','পরীক্ষায় নম্বর',i.marks],['pages','পৃষ্ঠা সংখ্যা',i.pages],['price','Print মূল্য (০ = FREE)',i.price],['link','Demo PDF link (ঐচ্ছিক)',i.link]];
 $('#body').innerHTML=`<div id="form" class="grid"><label>Class<select id="f_cls">${getSet().classes.map(c=>`<option ${c===i.cls?'selected':''}>${e(c)}</option>`).join('')}</select></label>${f.map(([k,l,v])=>`<label>${l}<input id="f_${k}" value="${e(v)}"></label>`).join('')}<label><input type="checkbox" id="f_on" ${i.on?'checked':''}> Order নেওয়া চালু</label><button class="p" id="sv">Save করুন</button><button id="cx">ফিরে যান</button></div>`;
 const close=()=>{$('#form').remove();draw()};$('#cx').onclick=close;
 $('#sv').onclick=()=>{const v=k=>$('#f_'+k).value.trim();if(!v('name'))return alert('নাম দিন');if(v('link')&&!url(v('link')))return alert('Link https:// দিয়ে শুরু হবে');
  save(F.setDoc(i.id?D('items',i.id):F.doc(C('items')),{cls:v('cls'),name:v('name'),note:v('note'),marks:v('marks'),pages:v('pages'),price:Math.max(0,num(v('price'))),link:v('link'),on:$('#f_on').checked,at:i.at||Date.now()}));close()}}
function admin(){watch();$('#m').innerHTML='<div id="store"></div>';draw()}

/* Community */
const comm=async()=>(await F.getDoc(D('meta','community'))).data()||{};
const G=[['m','Messenger','facebook-messenger'],['w','WhatsApp','whatsapp'],['t','Telegram','telegram']];
const logo=n=>`<i class="logo" style="--i:url(https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.5.2/svgs/brands/${n}.svg)"></i>`;
// Android-এ YouTube ও Messenger link সরাসরি app-এ খোলে; app না থাকলে browser
const deep=u=>{if(!/Android/i.test(navigator.userAgent))return'';const h=new URL(u).hostname.replace(/^(www|m)\./,'');
 const p=['youtube.com','youtu.be'].includes(h)?'com.google.android.youtube':['m.me','messenger.com'].includes(h)||/^https:\/\/m\.me\//.test(u)?'com.facebook.orca':'';
 return p?`intent://${u.slice(8).split('#')[0]}#Intent;scheme=https;package=${p};S.browser_fallback_url=${encodeURIComponent(u)};end`:''};
const go=(u,t,n)=>{if(!url(u))return`<button class="soc none" data-none>${logo(n)}${t}</button>`;const d=deep(u);return`<a class="btn soc" href="${e(d||u)}" ${d?'':'target="_blank" rel="noopener"'}>${logo(n)}${t}</a>`};
function view(c,classes){const s=getSet();return`<div class="socs">${go(c.fb,'Facebook','facebook')}${go(c.yt,'YouTube','youtube')}</div>`+classes.map(k=>`<h3>${e(k)}</h3><div class="socs">${G.map(([x,t,n])=>go(c.groups?.[k]?.[x],t,n)).join('')}</div>`).join('')+`<p>ফোন: <a href="tel:${e(s.phone)}">${e(s.phone)}</a></p>`}
const wire=()=>$$('[data-none]').forEach(x=>x.onclick=()=>alert('এই link এখনো দেওয়া হয়নি'));
async function community(inside){page(`<h1>${e(getSet().name)}</h1><p>আপনার class-এর group-এ যোগ দিন</p><div id="cv">আনা হচ্ছে…</div>`,inside);
 try{const c=await comm();$('#cv').innerHTML=view(c,c.classes||Object.keys(c.groups||{}));wire()}catch{$('#cv').textContent='আনা যায়নি। Internet দেখে আবার খুলুন।'}}
async function communityAdmin(){const c=await comm();
 $('#m').innerHTML=`<div class="head"><h1>Community</h1>${isAdmin()?'<button class="p" id="ced">Link বসান / বদলান</button>':''}</div><div id="cv">${view(c,getSet().classes)}</div>`;
 wire();if(isAdmin())$('#ced').onclick=()=>communityEdit(c)}
function communityEdit(c){const cl=getSet().classes,to=location.origin+location.pathname+'#community';
 const inp=(k,l,v)=>`<label>${l}<input data-u="${k}" value="${e(v)}" placeholder="https://"></label>`;
 $('#m').innerHTML=`<div class="head"><h1>Community-র link</h1><button id="cback">ফিরে যান</button></div><div class="grid">${inp('fb','Facebook page',c.fb)}${inp('yt','YouTube channel',c.yt)}</div>`+cl.map((k,n)=>`<details class="cat"><summary><span><b>${e(k)}</b></span></summary><div>${G.map(([x,t])=>inp(n+'.'+x,t+' invite link',c.groups?.[k]?.[x])).join('')}</div></details>`).join('')+`<div class="acts2"><button class="p" id="cs">Save করুন</button></div><h3>QR code</h3><div id="qr"></div><p><a href="${e(to)}">${e(to)}</a></p>`;
 on('#cback',communityAdmin);on('#cs',async()=>{const o={fb:'',yt:'',groups:{},classes:cl};for(const i of $$('[data-u]')){let v=i.value.trim();const k=i.dataset.u;if(!v)continue;if(!v.includes('://'))v='https://'+v;if(!url(v))return alert('সব link https:// দিয়ে শুরু হবে');
   if(k.includes('.')){const[n,x]=k.split('.');(o.groups[cl[n]]??={})[x]=v}else o[k]=v}
  await F.setDoc(D('meta','community'),o);alert('Save হলো');return communityAdmin()});
 const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
 s.onload=()=>{const q=window.qrcode(0,'M');q.addData(to);q.make();if($('#qr'))$('#qr').innerHTML=q.createImgTag(5,10)};document.head.append(s)}

const bar=document.createElement('div');bar.id='pub';bar.innerHTML='<button>Notes ও Sheets</button><button>Community</button>';
const css=document.createElement('style');css.textContent='#pub{display:none;gap:8px;justify-content:center;padding:12px}body.auth #pub{display:flex}#store .arow{flex-wrap:wrap}.socs{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px;margin:8px 0}.soc{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;font-size:13px;text-decoration:none}.soc.none{opacity:.4}.logo{width:28px;height:28px;background:var(--acc);-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}@media print{#pub,#store button,#store .tabs{display:none!important}}';
document.head.append(css);document.body.append(bar);const[a,b]=bar.children;a.onclick=()=>shop();b.onclick=()=>community();
return{shop,admin,communityAdmin,community,syncIds}}
