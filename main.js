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
function wireDialog(d){
 const close=()=>d.close();
 d.querySelector('.close').onclick=close;
 d.addEventListener('click',e=>{
  if(e.target!==d||!e.detail)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
 });
}
wireDialog(brief);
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
  for(const card of cards){stopEntrance(card);reveal.unobserve(card)}
  render();
  for(const card of cards)if(!card.hidden&&card.getBoundingClientRect().top>=innerHeight)reveal.observe(card);
  measure();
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
  chooseKind(i);
 });
 $('#design').onclick=()=>$('.landing-demo').classList.toggle('alt');
 const format=n=>n.toLocaleString('ru-RU')+' ₽';
 let qty=1;
 const step=all('.shop-demo button');
 step.forEach((b,i)=>b.onclick=()=>{
  qty=Math.max(1,Math.min(99,qty+(i?1:-1)));
  $('.shop-demo output').value=qty;
  $('#price').textContent=format(4900*qty);
  bounceKey(i);
  step[0].disabled=qty===1;step[1].disabled=qty===99;
 });
 step[0].disabled=true;
 $('#hours').oninput=e=>$('#cost').value=e.target.value+' кг × 120 ₽ = '+format(e.target.value*120);
 $('.compare input').oninput=e=>$('.compare').style.setProperty('--pct',e.target.value+'%');

 // Render the silent equalizer only while the card is visible and playing.
 const ctx=wave.getContext('2d');
 let playing=false,visible=false,wFrame=0,time=0,previous=0;
 const compact=matchMedia('(max-width:900px), (pointer:coarse), (hover:none)');
 function resizeWave({width,height}){
  if(!width||!height)return;
  const r=Math.min(devicePixelRatio,compact.matches?1:1.5);
  const w=Math.round(width*r),h=Math.round(height*r);
  if(w===wave.width&&h===wave.height)return;
  wave.width=w;wave.height=h;drawWave();
 }
 function drawWave(){
  const w=wave.width,h=wave.height;
  if(!w||!h)return;
  ctx.clearRect(0,0,w,h);
  const n=64;
  ctx.lineWidth=w/n*.56;ctx.lineCap='round';
  for(let group=0;group<2;group++){
   ctx.strokeStyle=group?'#ffbd26':'#fff1d2';
   ctx.beginPath();
   for(let i=0;i<n;i++){
    if((i%6===0)!==Boolean(group))continue;
    const k=i/n,amp=Math.sin(k*Math.PI)**.65;
    const a=amp*h*(.08+.22*(.5+.5*Math.sin(i*.39+time))+.12*(.5+.5*Math.cos(i*1.25-time*1.6)));
    const x=(i+.5)*w/n,y=h*(.5+.05*Math.sin(i*.2-time));
    ctx.moveTo(x,y-a);ctx.lineTo(x,y+a);
   }
   ctx.stroke();
  }
 }
 function beat(t){
  wFrame=0;
  if(!playing||!visible||document.hidden)return;
  if(t-previous>=(compact.matches?40:32)){time+=Math.min(t-previous,50)*.003;drawWave();previous=t}
  wFrame=requestAnimationFrame(beat);
 }
 function syncWave(){
  if(playing&&visible&&!document.hidden){
   if(!wFrame)wFrame=requestAnimationFrame(beat);
  }else if(wFrame){cancelAnimationFrame(wFrame);wFrame=0}
 }
 function setWave(on){
  if(playing===on)return;
  playing=on;
  pulse.textContent=on?'Ⅱ Пауза':'▶ Визуализатор';
  pulse.setAttribute('aria-pressed',String(on));
  syncWave();
 }
 pulse.onclick=()=>{running.get(wave)?.cancel();setWave(!playing)};
 new ResizeObserver(([entry])=>resizeWave(entry.contentRect)).observe(wave);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncWave()}).observe(wave);
 document.addEventListener('visibilitychange',syncWave);
 render();

 // Project wheel. Each print has two positions on a twelve-slot ring.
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
  document.body.classList.toggle('paused',stopped);
   pause.textContent=stopped?'▶':'Ⅱ';
   pause.setAttribute('aria-label',stopped?'Запустить анимацию':'Приостановить анимацию');
   schedule();
 }
 pause.onclick=()=>{stopped=!stopped;playback();requestPaint()};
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
   let dragFrame=0;ring.onpointermove=ev=>{
     if(ev.pointerId!==pointer)return;
     offset=ev.clientX-start;
     if(Math.abs(offset)>6){
       ring.setPointerCapture(pointer);
       ring.classList.add('dragging');
       if(!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;update(Math.max(-2,Math.min(2,-offset/unit)))});
     }
   };
   function finish(ev){
     if(ev.pointerId!==pointer)return;
     cancelAnimationFrame(dragFrame);pointer=null;ring.onpointermove=null;ring.classList.remove('dragging');
     moveBy(ev.type==='pointercancel'||Math.abs(offset)<unit*.16?0:-Math.sign(offset)*(Math.abs(offset)>unit*1.35?2:1));
   }
   ring.onpointerup=ring.onpointercancel=finish;
 };
 ring.onpointerenter=e=>{hovering=e.pointerType==='mouse';schedule()};
 ring.onpointerleave=()=>{hovering=false;schedule()};
 ring.onfocusin=schedule;ring.onfocusout=()=>requestAnimationFrame(schedule);
 document.addEventListener('visibilitychange',schedule);
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;ring.closest('.folio').classList.toggle('out-of-view',!inView);schedule()}).observe(ring);
 update();playback();

 // Описание проекта берём из разметки этой же страницы.
 const story=$('#case-view'),storyName=$('#case-name'),copy=$('#case-copy');
 wireDialog(story);
 const kinds={shop:'Интернет-магазин',app:'Веб-приложение',redesign:'Редизайн сайта',landing:'Лендинг'};
 let selected,previousIdea='';
 for(const trigger of all('.case-trigger')){
  trigger.onclick=()=>{
   const template=$('#story-'+trigger.dataset.story);
   const {title,url,number}=template.dataset;
   selected={title,kind:kinds[trigger.closest('.work').dataset.category]};
   $('#case-number').textContent='КЕЙС / '+number;
   storyName.textContent=title;
   copy.replaceChildren(template.content.cloneNode(true));
   $('#case-demo').href=url;
   story.showModal();
   storyName.focus({preventScroll:true});
   $('.case-body').scrollTop=0;
  };
 }
 $('#similar').onclick=()=>{
  const {kind,task}=form.elements;
  const idea='Хочу проект по примеру «'+selected.title+'».';
  if(!task.value.trim()||task.value===previousIdea){
   task.value=idea;previousIdea=idea;
  }else if(previousIdea&&task.value.startsWith(previousIdea)){
   task.value=idea+task.value.slice(previousIdea.length);previousIdea=idea;
  }
  kind.value=selected.kind;
  form.oninput();
  story.close();
  brief.showModal();
 };

 const fine=matchMedia('(hover:hover) and (pointer:fine) and (min-width:901px)');
 const entrances=new Map();
 function stopEntrance(el){entrances.get(el)?.cancel()}
 const reveal=new IntersectionObserver(entries=>{
  let order=0;
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const el=entry.target;
   reveal.unobserve(el);
   if(el.hidden||[...flips].some(a=>a.effect?.target===el))continue;
   if(stopped||!motion()||!el.animate||entry.boundingClientRect.top<0||el.matches(':focus-within'))continue;
   const delay=el.matches('.work')?Math.min(order++*70,140):Number(el.dataset.wait||0);
   const from=fine.matches?{opacity:0,transform:'translateY(20px)'}:{opacity:.16,transform:'translateY(10px)'};
   const a=el.animate([from,{opacity:1,transform:'none'}],
    {duration:fine.matches?520:330,delay,fill:'backwards',easing:'cubic-bezier(.2,.72,.24,1)'});
   entrances.set(el,a);
   a.oncancel=a.onfinish=()=>entrances.delete(el);
  }
 },{rootMargin:'0px 0px 24px 0px'});
 all('.sectionhead,.filters,.work,.desk h2,.tools button,.samples,.process h2,.roadmap li,.timing,.profile h2,.bio>*,.final h2,.final .contact,.channels,.base').forEach(el=>{
  if(el.matches('.tools button,.bio>*'))el.dataset.wait=[...el.parentElement.children].indexOf(el)*70;
  reveal.observe(el);
 });
 document.addEventListener('focusin',e=>entrances.forEach((a,node)=>{if(node.contains(e.target))a.cancel()}));

 // Один замер на изменение размеров. При прокрутке меняются только пройденные
 // этапы и активная ссылка. В старых браузерах здесь же двигаются две шкалы.
 const meter=$('.scroll-meter'),road=$('.roadmap'),rail=$('.track'),fill=$('.track i');
 const steps=all('.roadmap li'),bar=$('header'),indicator=$('.nav-line');
 const sections=all('#nav a').map(a=>({a,el:$(a.hash)}));
 const nativeProgress=CSS.supports('animation-timeline','scroll(root block)');
 const nativeView=CSS.supports('animation-timeline','view(block 72% 28%)');
 let frame=0,dirty=true,limit=1,points=[],activeSection=-2,pinned=false,reached=-1,lastFill=-1;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function paintScroll(){
  frame=0;
  const y=scrollY;
  if(dirty){
   dirty=false;
   const vh=document.documentElement.clientHeight;
   limit=Math.max(1,document.documentElement.scrollHeight-vh);
   const center=steps[0].firstElementChild.offsetHeight/2;
   const offsets=steps.map(step=>step.offsetTop+center);
   const start=road.getBoundingClientRect().top+y-vh*.72;
   points=offsets.map(v=>v+start);
   for(const s of sections){
    s.trigger=s.el.getBoundingClientRect().top+y-Math.min(vh*.34,300);
    s.marker=s.a.offsetLeft+s.a.offsetWidth/2-12.5;
   }
   rail.style.top=offsets[0]+'px';
   rail.style.height=(offsets.at(-1)-offsets[0])+'px';
   activeSection=-2;
  }
  if(!nativeProgress)meter.style.transform='scaleX('+clamp(y/limit)+')';
  if(!nativeView){
   const progress=motion()?clamp((y-points[0])/(points.at(-1)-points[0])):1;
   if(progress!==lastFill){
    fill.style.transform='scaleY('+progress+')';
    lastFill=progress;
   }
  }
  const line=motion()?y:Infinity;
  let count=0;
  while(count<points.length&&line>=points[count])count++;
  if(count!==reached){
   steps.forEach((step,i)=>step.classList.toggle('reached',i<count));
   reached=count;
  }
  if(pinned!==(y>30)){
   pinned=y>30;
   bar.classList.toggle('pinned',pinned);
  }
  let index=sections.length-1;
  if(y<limit-3)while(index>=0&&y<sections[index].trigger)index--;
  if(index!==activeSection){
   activeSection=index;
   sections.forEach(({a,marker},i)=>{
    if(i===index){
     a.setAttribute('aria-current','location');
     indicator.style.transform='translateX('+marker+'px)';
    }else a.removeAttribute('aria-current');
   });
  }
 }
 function requestPaint(){if(!frame)frame=requestAnimationFrame(paintScroll)}
 function measure(){dirty=true;requestPaint()}
 const sizes=new ResizeObserver(measure);
 [document.body,items,road,$('.desk'),$('.samples')].forEach(el=>sizes.observe(el));
 addEventListener('resize',measure);
 addEventListener('scroll',requestPaint,{passive:true});
 document.fonts?.ready.then(measure);
 measure();




 let effects;
 function pointerEffects(){
  effects?.abort();
  all('.edge-light').forEach(x=>x.remove());
  if(!fine.matches||!motion())return;
  effects=new AbortController();
  const {signal}=effects;
  function follow(el,draw,clear){
   let id=0,x=0,y=0;
   function reset(){cancelAnimationFrame(id);id=0;clear()}
   el.addEventListener('pointermove',ev=>{
    if(ev.pointerType!=='mouse')return;
    x=ev.clientX;y=ev.clientY;
    if(!id)id=requestAnimationFrame(()=>{
     id=0;
     const r=el.getBoundingClientRect();
     draw(x-r.left,y-r.top,r);
    });
   },{passive:true,signal});
   el.addEventListener('pointerleave',reset,{signal});
   el.addEventListener('pointercancel',reset,{signal});
   signal.addEventListener('abort',reset,{once:true});
  }
  for(const el of all('.poster')){
   const edge=document.createElement('span'),spot=document.createElement('i');
   edge.className='edge-light';edge.setAttribute('aria-hidden','true');edge.append(spot);el.append(edge);
   follow(el,(x,y)=>spot.style.transform='translate3d('+(x-200)+'px,'+(y-200)+'px,0)',()=>{});
  }
  for(const el of all('.contact,.go>*,.case-actions>*,#request .primary,#tg-direct,#plan')){
   follow(el,(x,y,r)=>{el.style.transform='translate3d('+((x/r.width-.5)*9)+'px,'+((y/r.height-.5)*6)+'px,0)'},()=>el.style.removeProperty('transform'));
  }
 }
 fine.addEventListener('change',pointerEffects);
 reduced.addEventListener('change',()=>{
  if(!motion()){entrances.forEach(a=>a.cancel());flips.forEach(a=>a.cancel())}
  pointerEffects();measure();
 });
 pointerEffects();

 // Короткие анимации не запускают постоянный цикл отрисовки.
 const running=new Map();
 function play(el,keyframes,duration=650,easing='cubic-bezier(.2,.75,.24,1)'){
  running.get(el)?.cancel();
  if(!motion()||stopped||!el.animate)return;
  const a=el.animate(keyframes,{duration,easing});
  running.set(el,a);
  a.onfinish=a.oncancel=()=>{if(running.get(el)===a)running.delete(el)};
 }
 function sweep(el){
  play(el,[{opacity:0,transform:'translateX(-82%)'},{opacity:.9,offset:.45},{opacity:0,transform:'translateX(86%)'}],1250,'ease-in-out');
 }
 function sway(){
  play($('.dead .sign'),[{rotate:'-12deg'},{rotate:'10deg'},{rotate:'-5deg'},{rotate:'2deg'},{rotate:'0deg'}],1350,'ease-in-out');
 }
 function takeOff(){
  const plane=$('.fuselage');
  if(!motion()||stopped){
   // При выключенной анимации остаётся переключение ракурса.
   plane.classList.toggle('climb');
   $('#flight').lastChild.nodeValue=plane.classList.contains('climb')?'Снизиться':'Взлететь';
   return;
  }
  play(plane,[
   {transform:'translate(-30px,-8px) scale(.98)'},
   {transform:'translate(-42px,-3px) scale(.99)',offset:.13},
   {transform:'translate(466px,-174px) scale(.85)',offset:.48,opacity:1},
   {transform:'translate(466px,-174px) scale(.85)',offset:.49,opacity:0},
   {transform:'translate(-655px,110px) scale(.7)',offset:.51,opacity:0},
   {transform:'translate(-475px,65px) scale(.8)',offset:.58,opacity:.5},
   {transform:'translate(-30px,-8px) scale(.98)',opacity:1}
  ],2350,'cubic-bezier(.35,0,.22,1)');
 }
 $('#flight').onclick=takeOff;
 $('#light-mode').onclick=e=>{
  const active=$('.dead').classList.toggle('is-day');
  e.currentTarget.setAttribute('aria-pressed',String(active));
  e.currentTarget.lastElementChild.textContent=active?'Включить вечер':'Включить день';
  sway();
 };
 let shot=0;
 const photos=all('.details-shot');
 $('#camera').onclick=e=>{
  shot=(shot+1)%(photos.length+1);
  photos.forEach((p,i)=>p.classList.toggle('active',i===shot-1));
  e.currentTarget.lastElementChild.textContent='Кадр '+(shot+1)+' / 3';
  sweep($('.glint'));
 };
 $('#path-switch').onclick=e=>{
  const routed=$('.system').classList.toggle('en-route');
  e.currentTarget.setAttribute('aria-pressed',String(routed));
  e.currentTarget.lastElementChild.textContent=routed?'Скрыть маршрут':'Показать маршрут';
  $('.journey').setAttribute('aria-hidden',String(!routed));
  e.currentTarget.setAttribute('aria-label',routed?'Москва — Владивосток. Скрыть маршрут':'Показать маршрут ТК Система');
 };
 for(const s of all('.spark')){
  for(let i=0;i<4;i++)s.append(document.createElement('i'));
 }
 const h2s=all('main h2');
 const lamp=$('.lamp');
 function swing(){
  play(lamp,[{rotate:'-12deg'},{rotate:'9deg'},{rotate:'-5deg'},{rotate:'2deg'},{rotate:'0deg'}],1800,'ease-in-out');
 }
 $('#design').addEventListener('click',()=>{
  swing();
  play($('.landing-demo b'),[{transform:'translateY(10px)',opacity:.2},{transform:'none',opacity:1}],440);
 });
 function bounceKey(plus){
  const key=$(plus?'.keyboard .enter':'.keyboard .esc');
  play(key,[{transform:'none'},{transform:'translateY(6px)'},{transform:'none'}],310);
  play($('#price'),[{transform:'translateY(6px)',opacity:.45},{transform:'none',opacity:1}],330);
 }
 $('#hours').addEventListener('input',e=>{
  $('.parcel').style.setProperty('--size',.6+Number(e.target.value)/60);
 });
 // Короткие заставки играют один раз. Визуализатор до нажатия
 // двигается как готовый слой, без постоянной перерисовки canvas.
 const sceneObserver=new IntersectionObserver(entries=>{
  for(const {target:t,intersectionRatio:ratio} of entries){
   if(ratio<.12||stopped||!motion())continue;
   if(t.matches('.poster')&&layout==='list')continue;
   if(!t.matches('.mini'))sceneObserver.unobserve(t);
   if(t.matches('h2')){t.classList.add('rolling');continue}
   if(compact.matches&&t.matches('.volt .poster,.garage .poster'))continue;
   if(t.matches('.dead .poster'))sway();
   if(t.matches('.volt .poster'))sweep($('.scanline'));
   if(t.matches('.garage .poster'))sweep($('.glint'));
   if(t.matches('.music .poster')&&!playing)play(wave,[
    {transform:'scaleY(.68)'},{transform:'scaleY(1)'},{transform:'scaleY(.8)'},{transform:'scaleY(1)'}
   ],1050,'ease-in-out');
   if(t.matches('.perelet .poster'))play($('.fuselage'),[
    {transform:'translate(-194px,56px) scale(.81)',opacity:.12},
    {transform:'translate(-30px,-8px) scale(.98)',opacity:1}
   ],1450);
   if(t.matches('.landing-demo'))swing();
   if(t.matches('.shop-demo'))play($('.keyboard'),[{translate:'30% 12%',rotate:'10deg'},{translate:'0% 0%',rotate:'0deg'}],820);
   if(t.matches('.calc'))play($('.parcel'),[{translate:'0 -65%'},{translate:'0 0'},{translate:'0 -9%'},{translate:'0 0'}],690);
   if(t.matches('.spindle'))play($('.tape-unit'),[{opacity:.25,transform:'translate(-10%,36px) rotate(-12deg)'},{opacity:1,transform:'none'}],940);
   if(t.matches('.rewind')){
    play($('.tail'),[{transform:'translateX(80%)',opacity:.05},{transform:'none',opacity:1}],1000);
    play($('.label-wheel'),[{transform:'translateX(65%) rotate(130deg) scale(.5)'},{transform:'translateX(0) rotate(0) scale(1)'}],1160);
   }
  }
 },{rootMargin:'0px 0px -8% 0px',threshold:.12});
 for(const el of [...h2s,...all('.poster,.mini,.spindle,.rewind')])sceneObserver.observe(el);
 $('.volt .poster').addEventListener('pointerenter',()=>{if(fine.matches&&layout==='cards'&&!running.has($('.scanline')))sweep($('.scanline'))});
 $('.garage .poster').addEventListener('pointerenter',()=>{if(fine.matches&&layout==='cards'&&!running.has($('.glint')))sweep($('.glint'))});
 pause.addEventListener('click',()=>{
  if(stopped){
   running.forEach(a=>a.cancel());
   setWave(false);
  }
 });
 reduced.addEventListener('change',()=>{
  if(!motion())running.forEach(a=>a.cancel());
 });

 // Ориентировочные календарные даты зависят от дня открытия страницы.
 const choices=all('[data-days]'),delivery=$('#delivery');
 const dateLabel=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short'});
 let chosen=0;
 function chooseKind(index,animate=true){
  chosen=index;
  const choice=choices[index];
  press(choices,choice);
  const today=new Date();
  const [from,to]=choice.dataset.days.split(',').map(days=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+Number(days)));
  const strip=d=>dateLabel.format(d).replace(/\.$/,'');
  delivery.value=to?(from.getMonth()===to.getMonth()?from.getDate():strip(from))+'–'+strip(to):'с '+strip(from);
  delivery.setAttribute('aria-label',choice.firstElementChild.textContent+' — '+delivery.value);
  if(animate)play(delivery,[{opacity:.12,transform:'translateY(8px) rotateX(-35deg)'},{opacity:1,transform:'none'}],420);
 }
 choices.forEach((button,i)=>button.onclick=()=>chooseKind(i));
 chooseKind(0,false);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)chooseKind(chosen,false)});
 $('#estimate-link').onclick=()=>{
  chooseKind(tools.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
  const wide=matchMedia('(min-width:881px)').matches;
  $(wide?'#process h2':'.timing').scrollIntoView({behavior:motion()?'smooth':'auto',block:wide?'start':'center'});
  choices[chosen].focus({preventScroll:true});
 };
 $('#plan').onclick=()=>{
  if(form.elements.task.value===previousIdea)form.elements.task.value='';
  form.elements.kind.value=choices[chosen].firstElementChild.textContent;
  form.oninput();brief.showModal();
 };

 // Визитка с двумя доступными с клавиатуры сторонами.
 const front=$('.tape-face'),back=$('.tape-back'),unit=$('.tape-unit'),turn=$('#turn-over');
 function flipTape(){
  const away=unit.classList.toggle('turned');
  turn.setAttribute('aria-expanded',String(away));
  turn.lastElementChild.textContent=away?'Вернуть кассету':'Перевернуть кассету';
  back.inert=!away;
  if(document.activeElement===front)turn.focus({preventScroll:true});
  front.inert=away;
 }
 front.onclick=turn.onclick=flipTape;
 let tip;
 const mail=$('#copy-mail'),feedback=mail.querySelector('span');
 mail.onclick=async()=>{
  const link=mail.previousElementSibling;
  clearTimeout(tip);
  try{
   await navigator.clipboard.writeText(link.textContent);
   feedback.textContent='Почта скопирована';
  }catch{
   const range=document.createRange(),selection=getSelection();
   range.selectNodeContents(link);selection.removeAllRanges();selection.addRange(range);
   feedback.textContent='Адрес выделен для копирования';
  }
  play(feedback,[{opacity:.15,transform:'translateY(7px)'},{opacity:1,transform:'none'}],300);
  tip=setTimeout(()=>feedback.textContent='',2200);
 };
}
