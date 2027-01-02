// একই জায়গায় Back বাটন, ফোনের back swipe, আর class popup
(()=>{
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const css=document.createElement('style');
css.textContent=`.gb-h{display:none!important}
#gb{position:fixed;z-index:9;top:14px;left:260px;width:44px;height:44px;min-height:44px;padding:0 0 3px;border-radius:50%;font-size:26px;line-height:1}
.auth #gb{left:12px}body.gb-on:not(.auth) main{padding-top:68px}
@media(max-width:860px){#gb{top:calc(env(safe-area-inset-top) + 8px);left:10px}.gb-on #top{padding-left:62px}body.gb-on:not(.auth) main{padding-top:14px}body.gb-on:not(.auth):has(#dash) main{padding-top:68px}}
.gb-cls{display:flex;align-items:center;gap:10px;margin-bottom:12px;background:var(--soft);color:var(--acc-d);border-color:transparent}
#gbp{position:fixed;inset:0;z-index:30;background:rgba(20,28,26,.25);backdrop-filter:blur(3px)}
#gbp div{position:absolute;width:min(270px,calc(100vw - 24px));overflow:auto;overscroll-behavior:contain;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 14px 40px rgba(20,28,26,.2)}
#gbp button{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:48px;border:0;border-bottom:1px solid var(--line2);border-radius:0;text-align:left}
#gbp button.on{color:var(--acc-d);background:var(--soft)}`;
document.head.append(css);

// এই screen থেকে পিছনে যাওয়ার কাজ; না থাকলে null
function target(){
 const old=q('#back,#lbk,#pback,#cback,#cx');
 if(old)return()=>old.click();
 const tab=n=>qa('#nav [data-t]').find(x=>x.textContent.trim()===n);
 if(q('#m h1')?.textContent==='Trash'&&q('#tr'))return()=>q('#tr').click();
 if(q('#m [data-p][type=checkbox]'))return()=>tab('Teacher')?.click();
 if(q('#du2'))return()=>tab('Settings')?.click();
 if(q('body.auth #em')&&q('#go'))return()=>location.reload();
 const on=q('#nav button.on'),first=q('#nav button');
 if(on&&first&&on!==first)return()=>first.click();
 return null;
}
// খোলা popup বা menu থাকলে আগে সেটা বন্ধ হবে
function goBack(){
 const p=q('#gbp'),d=qa('dialog[open]').pop();
 if(p)p.remove();
 else if(d)d.close();
 else if(document.body.classList.contains('menu'))q('#scrim').click();
 else{const t=target();if(!t)return false;t();scrollTo(0,0)}
 return true;
}

const gb=document.createElement('button');
gb.id='gb';gb.type='button';gb.textContent='‹';gb.setAttribute('aria-label','পিছনে');
gb.onclick=goBack;document.body.append(gb);

function pop(tabs,btn){
 const p=document.createElement('div'),box=document.createElement('div');p.id='gbp';
 for(const t of tabs.querySelectorAll('button')){
  const b=document.createElement('button'),on=t.classList.contains('on');
  b.type='button';b.className=on?'on':'';
  const n=document.createElement('span'),k=document.createElement('span');n.textContent=t.textContent;k.textContent=on?'✓':'';b.append(n,k);
  b.onclick=()=>{p.remove();t.click()};box.append(b);
 }
 p.onclick=ev=>{if(ev.target===p)p.remove()};p.append(box);document.body.append(p);
 const r=btn.getBoundingClientRect(),h=Math.min(box.scrollHeight+2,innerHeight*.6),
  top=Math.max(12,Math.min(r.bottom+8,innerHeight-h-90));
 box.style.cssText=`top:${top}px;left:${Math.max(12,Math.min(r.left,innerWidth-box.offsetWidth-12))}px;max-height:${h}px`;
 box.querySelector('.on')?.scrollIntoView({block:'nearest'});
}

function update(){
 for(const tabs of qa('#m .tabs:not(.gb-h)')){
  const list=[...tabs.children];
  if(!list.length||!list.every(b=>b.matches('button[data-c]')))continue;
  tabs.classList.add('gb-h');
  const btn=document.createElement('button');btn.type='button';btn.className='gb-cls';
  btn.append((tabs.querySelector('.on')||{textContent:'Class বাছুন'}).textContent,' ▾');
  btn.onclick=()=>pop(tabs,btn);tabs.after(btn);
 }
 qa('#back,#lbk,#pback,#cback,#cx').forEach(x=>x.classList.add('gb-h'));
 const has=!!target();
 gb.classList.toggle('gb-h',!has);document.body.classList.toggle('gb-on',has);
}
let wait;
const later=()=>{if(!wait)wait=requestAnimationFrame(()=>{wait=0;update()})};
new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',later);
update();

// Back swipe: প্রতি tap-এ history-তে কিছু ধাপ জমা রাখা হয়, swipe করলে একটা খরচ হয়
const depth=()=>history.state?.gb||0;
document.addEventListener('click',()=>{for(let i=depth()+1;i<=8;i++)history.pushState({gb:i},'')},true);
addEventListener('popstate',()=>{if(!goBack()&&depth())history.go(-depth())});
})();
