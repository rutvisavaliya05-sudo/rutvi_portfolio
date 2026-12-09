(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const G=GALLERIES,K=Object.keys(G),fine=matchMedia('(pointer:fine)').matches,pad=n=>String(n).padStart(2,'0');
$$('[data-name]').forEach(e=>e.textContent=SITE.name);
$$('.ld span').forEach((s,i)=>s.style.setProperty('--i',i));
// ---------- smooth scrolling ----------
function smooth(sc,ev,ok=()=>true){
  let t=sc.scrollTop,c=t,raf=0;const lim=()=>sc.scrollHeight-sc.clientHeight;
  const loop=()=>{c+=(t-c)*.09;if(Math.abs(t-c)<.5){c=t;raf=0}else raf=requestAnimationFrame(loop);sc.scrollTop=c};
  ev.addEventListener('wheel',e=>{if(e.ctrlKey||!ok()||!fine)return;e.preventDefault();t=Math.max(0,Math.min(lim(),t+(e.deltaMode?e.deltaY*16:e.deltaY)));if(!raf)raf=requestAnimationFrame(loop)},{passive:false});
  (ev===window?window:sc).addEventListener('scroll',()=>{if(!raf)t=c=sc.scrollTop},{passive:true});
  return{to:y=>{t=Math.max(0,Math.min(lim(),y));if(!raf){c=sc.scrollTop;raf=requestAnimationFrame(loop)}}}
}
const gs=$('#gs'),gal=$('#gal');let curK=null;
const pageSm=smooth(document.scrollingElement,window,()=>!curK),galSm=smooth(gs,gs);
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();pageSm.to(t.offsetTop)}));
// ---------- reveal / parallax / progress ----------
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.18});
function parallax(scope){const vh=innerHeight;$$('.par',scope).forEach(p=>{const r=p.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;p.style.setProperty('--py',((r.top+r.height/2-vh/2)*-.05).toFixed(1)+'px')})}
let tick=0;const onScroll=()=>{if(tick)return;tick=requestAnimationFrame(()=>{tick=0;
  if(curK){parallax(gal);$('#gprog').style.width=gs.scrollTop/(gs.scrollHeight-gs.clientHeight)*100+'%'}
  else{parallax(document);const d=document.scrollingElement;$('.progress').style.width=d.scrollTop/(d.scrollHeight-d.clientHeight)*100+'%'}})};
addEventListener('scroll',onScroll,{passive:true});gs.addEventListener('scroll',onScroll,{passive:true});
// ---------- tilt + cursor ----------
let last=null;const cur=$('.cur'),pv=$('#pv'),pvi=$('img',pv);let mx=0,my=0,cx=0,cy=0,px=0,py=0;
addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;if(!fine)return;
  cur.classList.toggle('hov',!!e.target.closest('a,button,.par'));
  const p=e.target.closest('.par');if(last&&last!==p){last.style.setProperty('--rx','0deg');last.style.setProperty('--ry','0deg')}last=p;
  if(p){const r=p.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,t=$('.tilt',p);
    t.style.setProperty('--rx',((.5-y)*7).toFixed(2)+'deg');t.style.setProperty('--ry',((x-.5)*9).toFixed(2)+'deg');t.style.setProperty('--mx',x*100+'%');t.style.setProperty('--my',y*100+'%')}});
(function loop(){cx+=(mx-cx)*.2;cy+=(my-cy)*.2;px+=(mx-px)*.12;py+=(my-py)*.12;cur.style.transform=`translate(${cx}px,${cy}px)`;pv.style.left=px+'px';pv.style.top=py+'px';requestAnimationFrame(loop)})();
// ---------- band + software rows ----------
const b=K.map(k=>`<span>${G[k].label}</span><i>✦</i>`).join('');$('#band').innerHTML=b.repeat(4);
$('#rows').innerHTML=K.map((k,i)=>`<li><button class="row" data-k="${k}" style="--ac:${G[k].color}"><span class="n">${pad(i+1)}</span><span class="big">${G[k].label}</span><span class="inf"><b>${G[k].items.length}</b>${G[k].note}</span><span class="go">↗</span></button></li>`).join('');
let iv;
$$('.row').forEach(r=>{const k=r.dataset.k;let n=0;
  r.addEventListener('mouseenter',()=>{const it=G[k].items;const set=()=>{pvi.src='assets/thumb/'+it[n++%it.length].f+'.jpg'};set();iv=setInterval(set,1000);pv.classList.add('on')});
  r.addEventListener('mouseleave',()=>{clearInterval(iv);pv.classList.remove('on')});
  r.addEventListener('click',e=>{clearInterval(iv);pv.classList.remove('on');const b=r.getBoundingClientRect();openG(k,e.clientX||b.left+b.width/2,e.clientY||b.top+b.height/2)})});
// ---------- gallery ----------
let cio;
function build(k){const g=G[k],n=g.items.length;
  $('#gk').textContent=`Gallery · ${pad(n)} designs`;
  $('#gtitle').innerHTML=g.label.split(' ').map(w=>`<span class="w">${[...w].map((ch,i)=>`<span style="--i:${i}">${ch}</span>`).join('')}</span>`).join(' ');
  $('#gnote').textContent=g.note;
  $('#works').innerHTML=g.items.map((d,i)=>`<article class="work${i%2?' rev':''}" data-i="${i}"><div class="amb" style="--bg:url(assets/thumb/${d.f}.jpg)"></div><span class="ghost">${pad(i+1)}</span><div class="par" data-src="assets/full/${d.f}.jpg" data-t="${d.t}"><figure class="tilt"><div class="mask"><img src="assets/full/${d.f}.jpg" alt="${d.t}" loading="lazy"></div></figure></div><div class="txt"><span class="idx">${pad(i+1)} / ${pad(n)}</span><h3>${d.t}</h3><span class="tag">${g.label}</span></div></article>`).join('');
  const nk=K[(K.indexOf(k)+1)%K.length];const nb=$('#gnext');nb.dataset.k=nk;nb.style.setProperty('--nc',G[nk].color);nb.innerHTML=`<small>Next gallery →</small><b>${G[nk].label}</b>`;
  $$('.par,.txt',$('#works')).forEach(e=>io.observe(e));
  cio&&cio.disconnect();cio=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&($('#gcount').textContent=`${g.label} — ${pad(+e.target.dataset.i+1)} / ${pad(n)}`)),{rootMargin:'-45% 0px -45% 0px'});
  $$('.work').forEach(w=>cio.observe(w));$('#gcount').textContent=g.label;
}
function openG(k,x,y){curK=k;build(k);gal.style.setProperty('--ac',G[k].color);gal.style.setProperty('--x',x+'px');gal.style.setProperty('--y',y+'px');
  gal.hidden=false;document.body.classList.add('lock');gs.scrollTop=0;void gal.offsetWidth;gal.classList.add('open');history.replaceState(null,'','#'+k);setTimeout(()=>parallax(gal),50)}
function closeG(){if(!curK)return;gal.classList.remove('open');curK=null;history.replaceState(null,'','#tools');setTimeout(()=>{if(!curK){gal.hidden=true;document.body.classList.remove('lock')}},1000)}
$('#gx').onclick=$('#gback').onclick=closeG;
$('#gnext').onclick=e=>{const k=e.currentTarget.dataset.k,x=innerWidth/2,y=innerHeight/2;gal.classList.remove('open');curK=null;setTimeout(()=>openG(k,x,y),1000)};
// ---------- viewer ----------
const vw=$('#vw'),vi=$('#vi');let vs=[],vk=0;
function showV(){const p=vs[vk];vi.style.animation='none';void vi.offsetWidth;vi.style.animation='';vi.src=p.dataset.src;vi.alt=p.dataset.t;$('#vc').textContent=`${p.dataset.t} · ${vk+1} / ${vs.length}`;vw.hidden=false}
document.addEventListener('click',e=>{const p=e.target.closest('.par');if(!p)return;vs=$$('.par',p.closest('#gal')||$('#main'));vk=vs.indexOf(p);showV()});
const vstep=d=>{vk=(vk+d+vs.length)%vs.length;showV()};
$('.vx').onclick=()=>vw.hidden=true;$('.vp').onclick=()=>vstep(-1);$('.vn').onclick=()=>vstep(1);vw.onclick=e=>{if(e.target==vw)vw.hidden=true};
addEventListener('keydown',e=>{if(!vw.hidden){if(e.key=='Escape')vw.hidden=true;if(e.key=='ArrowLeft')vstep(-1);if(e.key=='ArrowRight')vstep(1)}else if(e.key=='Escape')closeG()});
let sx=0;vw.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});vw.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)vstep(d>0?-1:1)});
// ---------- start ----------
const start=()=>{$('#loader').classList.add('done');setTimeout(()=>{$$('.rv').forEach(e=>io.observe(e));parallax(document);const h=location.hash.slice(1);if(G[h])openG(h,innerWidth/2,innerHeight/2)},700)};
let started=0;const go=()=>{if(!started){started=1;setTimeout(start,1500)}};addEventListener('load',go);setTimeout(go,4000);
})();
