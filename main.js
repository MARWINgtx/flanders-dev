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
   ctx.strokeStyle=i%6===0?'#d8ff66':'#fff';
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

 // A trefoil sampled along its tangent frame. The two procedural modes
 // share the projected geometry, while the original chrome stays intact.
 const scene=$('.scene'),grab=$('.grab'),plate=$('.plate'),img=$('.plate img');
 const canvas=$('.scene canvas'),pen=canvas.getContext('2d');
 const tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 function knot(t){return [(2+cos(3*t))*cos(2*t),(2+cos(3*t))*sin(2*t),sin(3*t)]}
 const rings=Array.from({length:138},(_,i)=>{
  const t=tau*i/138,p=knot(t),q=knot(t+.001);
  let [x,y,z]=q.map((v,k)=>v-p[k]);
  const l=Math.hypot(x,y,z);
  x/=l;y/=l;z/=l;
  const r=Math.hypot(x,y),u=-y/r,v=x/r;
  return Array.from({length:20},(_,j)=>{
   const a=tau*j/20,c=.51*cos(a),s=.51*sin(a);
   return [p[0]+c*u-s*z*v,p[1]+c*v+s*z*u,p[2]+s*r];
  });
 });
 let angle=0,tilt=0,tx=0,ty=0,mode=0,raf=0,drag=null;
 function paint(){
  const w=canvas.width,h=canvas.height;
  if(!mode||!w||!h)return;
  pen.clearRect(0,0,w,h);
  const a=angle*.014+.38,b=tilt*.018+.6,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
  const points=rings.map(ring=>ring.map(([x,y,z])=>{
   const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*cb-Z*sb,D=y*sb+Z*cb;
   const f=h*.125*12/(12-D);
   return [w*.5+X*f,h*.5+Y*f,D];
  }));
  pen.lineWidth=Math.max(.85,w/1150);
  points.forEach((ring,i)=>{
   pen.strokeStyle='rgba(192,255,56,'+(.45+ring[0][2]*.115)+')';
   pen.beginPath();
   ring.forEach(([x,y,z],j)=>{
    if(mode===1){pen.lineTo(x,y);return}
    const size=w*(.0013+.002*(.5+.5*cos(i*.23+j*.5+a)))*(1+z*.18);
    pen.fillStyle=z>1?'#fff':z>-.5?'#c0ff38':'#536538';
    pen.fillRect(x-size/2,y-size/2,size,size);
   });
   if(mode===1){pen.closePath();pen.stroke()}
  });
 }
 function tick(){
  raf=0;
  const f=motion() ? .17 : 1;
  angle+=(tx-angle)*f;tilt+=(ty-tilt)*f;
  if(mode)paint();
  else img.style.transform='translate3d('+Math.sin(angle*.026)*2+'%,'+Math.sin(tilt*.02)*1+'%,0) rotate('+(Math.sin(angle*.026)*5)+'deg)';
  if(Math.abs(tx-angle)+Math.abs(ty-tilt)>.05)wake();
 }
 function wake(){if(!raf)raf=requestAnimationFrame(tick)}
 function selectMode(delta){
  mode=(mode+delta+3)%3;
  plate.hidden=!!mode;canvas.hidden=!mode;
  $('#mode').value=['01 / Хром','02 / Каркас','03 / Частицы'][mode];
  if(mode)fit(canvas);
  wake();
  if(motion())(mode?canvas:plate).animate([{opacity:0},{opacity:1}],{duration:230});
 }
 $('#prev').onclick=()=>selectMode(-1);
 $('#next').onclick=()=>selectMode(1);
 new ResizeObserver(()=>{if(mode){fit(canvas);wake()}}).observe(scene);
 canvas.hidden=true;
 grab.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  grab.setPointerCapture(e.pointerId);
  scene.classList.add('used');
  drag={x:e.clientX,y:e.clientY,a:tx,b:ty};
 };
 grab.onpointermove=e=>{
  if(!e.isPrimary)return;
  if(drag){
   tx=drag.a+(e.clientX-drag.x)*.58;
   ty=drag.b+(e.clientY-drag.y)*.5;
  }else if(e.pointerType==='mouse'&&motion()){
   tx=(e.offsetX/grab.clientWidth-.5)*68;ty=(e.offsetY/grab.clientHeight-.5)*50;
  }else return;
  wake();
 };
 grab.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)selectMode(1);
  drag=null;
 };
 grab.onlostpointercapture=grab.onpointercancel=()=>{drag=null};
 grab.onpointerleave=()=>{if(!drag&&!mode){tx=ty=0;wake()}};
 grab.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')tx+=e.key==='ArrowRight'?25:-25;
  else ty+=e.key==='ArrowUp'?-25:25;
  wake();
 };
 grab.onclick=e=>{if(!e.detail)selectMode(1)};
 reduced.onchange=()=>{if(!motion()){setWave(false);tx=ty=0;wake()}};
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   reveal.unobserve(entry.target);
   if(entry.boundingClientRect.top>0)appear(entry.target,0,20);
  }
 });
 all('.work,.desk h2,.bench,.studio .split>h2,.bio,.final h2').forEach(el=>reveal.observe(el));
}
