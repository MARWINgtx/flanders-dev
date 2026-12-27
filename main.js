const telegram = 'https://t.me/ned_flanders_s';
const $ = selector => document.querySelector(selector);
const menu=$('.menu'), nav=$('#nav');
function toggleMenu(show){
 nav.classList.toggle('open',show);
 menu.setAttribute('aria-expanded',String(show));
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const brief=$('#brief'),form=$('#request'),statusLine=$('#status');
for(const button of document.querySelectorAll('.contact')){
 button.onclick=()=>{

  statusLine.textContent='';
  $('#manual').hidden=true;
  brief.showModal();
 };
}
$('.close').onclick=()=>brief.close();
brief.onclick=e=>{if(e.target===brief&&e.clientX!==0&&!brief.matches(':hover'))brief.close()};
form.oninput=()=>{
 statusLine.textContent='';$('#manual').hidden=true;
 const {task,kind,when}=form.elements;
 const text=['Привет, Flanders! Хочу обсудить проект.',kind.value,task.value.trim(),when.value.trim()&&'Бюджет и сроки — '+when.value.trim()].filter(Boolean).join('\n');
 $('#tg-direct').href=telegram+(task.value.trim()?'?text='+encodeURIComponent(text):'');
};
form.onsubmit=async e=>{
 e.preventDefault();
 const data=new FormData(form),task=data.get('task').trim(),when=data.get('when').trim();
 if(!task){form.elements.task.focus();return}
 const text=['Привет, Flanders! Хочу обсудить проект.',data.get('kind'),task,when&&'Бюджет и сроки — '+when].filter(Boolean).join('\n');
 try{await navigator.clipboard.writeText(text);statusLine.textContent='Скопировано. Вставьте бриф в чат с Flanders.'}
 catch{const manual=$('#manual');manual.value=text;manual.hidden=false;manual.select();statusLine.textContent='Скопируйте выделенный текст и вставьте в чат.'}
};
if($('.studio')) studio();
function studio(){
 const all=s=>[...document.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=()=>!reduced.matches;
 const appear=(el,dx=0,dy=12)=>{
  if(motion())el.animate?.([{opacity:0,transform:'translate('+dx+'px,'+dy+'px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.16,.76,.22,1)'});
 };
 const press=(buttons,active)=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
 for(const anchor of all('a[href^="#"]')){
  anchor.addEventListener('click',e=>{
   const target=$(anchor.hash);
   if(!target||!motion()||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   e.preventDefault();
   if(location.hash!==anchor.hash)history.pushState(null,'',anchor.hash);
   if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({behavior:'smooth'});
  });
 }
 const cards=all('.work'),filters=all('[data-filter]'),views=all('[data-view]'),items=$('#items');
 const pulse=$('#pulse'),wave=$('#wave');
 let current='all',layout='cards';
 const flips=new Set();
 try{if(localStorage.getItem('flanders-view')==='list')layout='list'}catch{}
 function render(){
  items.classList.toggle('list',layout==='list');
  press(views,views.find(b=>b.dataset.view===layout));
  press(filters,filters.find(b=>b.dataset.filter===current));
  cards.forEach(el=>el.hidden=current!=='all'&&el.dataset.category!==current);
  const show=cards.filter(el=>!el.hidden);
  $('#count').textContent=String(show.length).padStart(2,'0');
  items.classList.toggle('all-projects',current==='all');
  items.classList.toggle('apps',current==='app');
  items.classList.toggle('single',show.length===1);
  if(layout==='list'||$('.music').hidden)setWave(false);
 }
 function change(b,e){
  if(b.getAttribute('aria-pressed')==='true')return;
  if(b.dataset.view){
   layout=b.dataset.view;
   try{localStorage.setItem('flanders-view',layout)}catch{}
  }else current=b.dataset.filter;
  // Read every current transform before cancelling, so an interrupted FLIP
  // resumes from the visible position, even on rapid category changes.
  const animate=motion() && e.detail && items.animate;
  const first=animate && cards.map(el=>el.getBoundingClientRect());
  flips.forEach(anim=>anim.cancel());
  flips.clear();
  render();
  if(!animate)return;
  const last=cards.map(el=>el.getBoundingClientRect());
  const track=(el,frames,duration)=>{
   const a=el.animate(frames,{duration,easing:'cubic-bezier(.19,.8,.2,1)'});
   flips.add(a);
   a.onfinish=a.oncancel=()=>flips.delete(a);
  };
  cards.forEach((el,i)=>{
   const a=first[i],b=last[i];
   if(!b.width || b.top>innerHeight+120 || b.bottom<0)return;
   if(!a.width||a.top>innerHeight+120||a.bottom<0){
    track(el,[{opacity:.15,transform:'translateY(14px)'},{opacity:1,transform:'none'}],260);
    return;
   }
   const dx=a.x-b.x,dy=a.y-b.y;
   const sx=a.width/b.width,sy=a.height/b.height;
   track(el,[{transformOrigin:'0 0',opacity:.58,transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'},
     {transformOrigin:'0 0',opacity:1,transform:'none'}],350);
   if(Math.abs(sx-sy)>.25)track(el.querySelector('.info'),[{opacity:0},{opacity:0,offset:.32},{opacity:1}],330);
  });
 }
 for(const b of [...views,...filters])b.onclick=e=>change(b,e);
 const tools=all('.tools button'),samples=all('.samples>div');
 tools.forEach((b,i)=>b.onclick=e=>{
  if(!samples[i].hidden)return;
  press(tools,b);
  samples.forEach((el,k)=>el.hidden=k!==i);
  if(e.detail)appear(samples[i],12,0);
 });
 $('#design').onclick=()=>$('.landing-demo').classList.toggle('alt');
 const format=n=>n.toLocaleString('ru-RU')+' ₽';
 let qty=1;
 const step=all('.shop-demo button');
 step.forEach((b,i)=>b.onclick=()=>{
  qty=Math.max(1,Math.min(99,qty+(i?1:-1)));
  $('.shop-demo output').value=qty;
  $('#price').textContent=format(4900*qty);
  step[0].disabled=qty===1;step[1].disabled=qty===99;
 });
 step[0].disabled=true;
 $('#hours').oninput=e=>$('#cost').value=e.target.value+' кг × 120 ₽ = '+format(e.target.value*120);
 $('.compare input').oninput=e=>$('.compare').style.setProperty('--pct',e.target.value+'%');

 // Render the silent equalizer only while the card is visible and playing.
 const ctx=wave.getContext('2d');
 let playing=false,visible=false,wFrame=0,time=0,previous=0;
 function fit(c){
  const r=Math.min(devicePixelRatio,2);
  c.width=Math.round(c.clientWidth*r);c.height=Math.round(c.clientHeight*r);
 }
 function drawWave(){
  const w=wave.width,h=wave.height;
  if(!w||!h)return;
  ctx.clearRect(0,0,w,h);
  const n=64;
  ctx.lineWidth=w/n*.56;ctx.lineCap='round';
  for(let i=0;i<n;i++){
   const k=i/n,amp=Math.sin(k*Math.PI)**.65;
   const a=amp*h*(.08+.22*(.5+.5*Math.sin(i*.39+time))+.12*(.5+.5*Math.cos(i*1.25-time*1.6)));
   const x=(i+.5)*w/n,y=h*(.5+.05*Math.sin(i*.2-time));
   ctx.strokeStyle=i%6===0?'#ffbd26':'#fff1d2';
   ctx.beginPath();ctx.moveTo(x,y-a);ctx.lineTo(x,y+a);ctx.stroke();
  }
 }
 function beat(t){
  wFrame=0;
  if(!playing||!visible||document.hidden)return;
  if(t-previous>=32){time+=Math.min(t-previous,50)*.003;drawWave();previous=t}
  wFrame=requestAnimationFrame(beat);
 }
 function setWave(on){
  playing=on;
  pulse.textContent=(on?'Ⅱ Пауза':'▶ Визуализатор');
  pulse.setAttribute('aria-pressed',String(on));
  if(!wFrame&&on&&visible)wFrame=requestAnimationFrame(beat);
 }
 pulse.onclick=()=>setWave(!playing);
 new ResizeObserver(()=>{fit(wave);drawWave()}).observe(wave);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;setWave(playing)}).observe(wave);
 document.addEventListener('visibilitychange',()=>setWave(playing));
 render();

 // Project wheel. Each print has two positions on a ten-slot ring.
 const ring=$('.rotary'), leaves=all('.leaf'), openPrint=$('#openPrint'), pause=$('#pauseSpin');
 const copies=leaves.map(el=>{
   const copy=el.cloneNode(true);
   copy.tabIndex=-1;copy.setAttribute('aria-hidden','true');
   $('.spokes').append(copy);return copy;
 });
 const prints=leaves.concat(copies);
 let place=0, pointer=null, offset=0, timer, stopped=!motion(), inView=false, hovering=false;
 const mod=(value,n)=>((value%n)+n)%n;
 function update(extra=0){
   const active=mod(place,leaves.length), button=leaves[active];
   prints.forEach((el,i)=>{
     const x=mod(i-place+leaves.length,prints.length)-leaves.length;
     el.style.setProperty('--pos',x-extra);
     el.style.zIndex=String(prints.length-Math.round(Math.abs(x-extra)*2));
     el.style.visibility=Math.abs(x-extra)>3.6?'hidden':'visible';
     el.toggleAttribute('data-current',x===0);
     el.tabIndex=x===0?0:-1;
     el.setAttribute('aria-hidden',String(Math.abs(x)>2));
   });
   if(openPrint.textContent!==button.dataset.name+' ↗'){
     openPrint.textContent=button.dataset.name+' ↗';
     openPrint.href=button.dataset.url;
     if(motion())openPrint.animate([{transform:'translateY(6px)',opacity:0},{transform:'none',opacity:1}],{duration:280});
   }
 }
 function schedule(){
   clearTimeout(timer);
   if(!stopped&&!hovering&&inView&&!document.hidden&&pointer===null&&!ring.matches(':focus-within'))
     timer=setTimeout(()=>moveBy(-1),3500);
 }
 function moveBy(step){
   place+=step;
   update();
   schedule();
 }
 function playback(){
   $('.folio').classList.toggle('still',stopped);
   pause.textContent=stopped?'▶':'Ⅱ';
   pause.setAttribute('aria-label',stopped?'Запустить анимацию':'Приостановить анимацию');
   schedule();
 }
 pause.onclick=()=>{stopped=!stopped;playback()};
 reduced.onchange=()=>{stopped=!motion();if(stopped)setWave(false);playback()};
 $('.backward').onclick=()=>moveBy(-1);
 $('.forward').onclick=()=>moveBy(1);
 prints.forEach((el,i)=>el.onclick=e=>{
   if(e.detail&&Math.abs(offset)>6)return;
   const step=mod(i-place+leaves.length,prints.length)-leaves.length;
   if(!step)openPrint.click();else moveBy(step);
 });
 ring.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();moveBy(e.key==='ArrowRight'?1:-1);
   if(e.target.closest('.leaf'))prints[mod(place,prints.length)].focus({preventScroll:true});
 };
 ring.onpointerdown=e=>{
   if(e.button||!e.isPrimary||e.target.closest('.readout'))return;
   pointer=e.pointerId;offset=0;
   e.target.setPointerCapture(pointer);
   const start=e.clientX,unit=leaves[0].offsetWidth;
   clearTimeout(timer);
   ring.onpointermove=ev=>{
     if(ev.pointerId!==pointer)return;
     offset=ev.clientX-start;
     if(Math.abs(offset)>6){
       ring.setPointerCapture(pointer);
       ring.classList.add('dragging');
       update(Math.max(-2,Math.min(2,-offset/unit)));
     }
   };
   function finish(ev){
     if(ev.pointerId!==pointer)return;
     pointer=null;ring.onpointermove=null;ring.classList.remove('dragging');
     moveBy(ev.type==='pointercancel'||Math.abs(offset)<unit*.16?0:-Math.sign(offset)*(Math.abs(offset)>unit*1.35?2:1));
   }
   ring.onpointerup=ring.onpointercancel=finish;
 };
 ring.onpointerenter=e=>{hovering=e.pointerType==='mouse';schedule()};
 ring.onpointerleave=()=>{hovering=false;schedule()};
 ring.onfocusin=schedule;ring.onfocusout=()=>requestAnimationFrame(schedule);
 document.addEventListener('visibilitychange',schedule);
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()}).observe(ring);
 update();playback();
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   reveal.unobserve(entry.target);
   if(entry.boundingClientRect.top>0)appear(entry.target,0,20);
  }
 });
 all('.work,.desk h2,.bench,.studio .split>h2,.bio,.final h2').forEach(el=>reveal.observe(el));
}
