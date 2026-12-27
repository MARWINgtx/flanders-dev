(()=>{
'use strict';
const q=s=>document.querySelector(s), home=q('#home'), pole=q('#pole'),rig=q('.rig'), city=q('.city');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), rad=Math.PI/180;
function el(tag,cl,root){const e=document.createElement(tag);e.className=cl;root.appendChild(e);return e}
function texture(w,h,wear){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');let seed=1911;
 const rng=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 if(wear){
 ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='destination-out';
 for(let i=0;i<10000;i++){ctx.globalAlpha=rng()*.94;ctx.fillRect(rng()*w,rng()*h,rng()*1.8,rng()*1.5)}
 for(let i=0;i<125;i++){let x=rng()*w,y=rng()*h;ctx.globalAlpha=.73;
 for(let j=0;j<21;j++)ctx.fillRect(x+rng()*8,y+rng()*5,rng()*1.6,rng()*1.8)}
 }else{for(let i=0;i<w*h*.5;i++){ctx.fillStyle=rng()>.5?'#b9b19c':'#111';ctx.globalAlpha=rng()*.45;ctx.fillRect(rng()*w,rng()*h,1,1)}}
 document.documentElement.style.setProperty(wear?'--wear':'--grain','url('+c.toDataURL()+')');
}
texture(420,420,true);texture(148,148,false);
let angle=0,vel=0,goal=0,drag=null,wait=0,parX=0,parY=0,mx=0,my=0,scale=1,visible=true,busy=false;
const pieces=[],faces=[],labels={all:'Весь дроп',hoodies:'Худи',tees:'Футболки',pants:'Джинсы',caps:'Аксессуары',signal:'Светофор',stop:'Стоп',shoes:'Кроссовки',look:'Лукбук',about:'О бренде'};
// All geometry has fixed local coordinates. Only the common rotor changes azimuth.
const pillar=el('div','pillar',pole),segments=[],panels=[];
const radius=37, steps=24, step=360/steps, chord=2*radius*Math.tan(Math.PI/steps);
for(let i=0;i<steps;i++){
 const strip=el('div','tube',pillar), az=(i-4)*step;
 strip.dataset.angle=az;
 strip.style.cssText=`width:${chord+.7}px;left:${-(chord+.7)/2}px;transform:rotateY(${az}deg) translateZ(${radius}px);background-size:${chord*12}px 1168px;background-position:${-chord*(2+i%8)}px ${[432,117,775][Math.floor(i/8)]}px`;
 segments.push({shade:el('i','tube-shade',strip),az});
 for(const y of [-192,-32,54,143]){
  const band=el('i','clamp',strip);band.style.top=`${1600+y-9}px`;
 }
}
// The sides of each plate follow its actual perimeter, including the stop sign's bevels.
const outlines={
 diamond:[[50,1.3],[98.4,49],[98.4,51],[51,98.5],[49,98.5],[1.6,51],[1.6,49]],
 stop:[[31,1.5],[69,1.5],[98.2,29],[98.2,71],[69,98.5],[31,98.5],[1.8,71],[1.8,29]],
 signal:[[19,4.5],[85,4.5],[93,8],[93,92],[85,95.5],[19,95.5],[12,92],[12,8]],
 metal:[[3,1.9],[97,1.9],[99.3,9],[99.3,91],[97,98.1],[3,98.1],[.7,91],[.7,9]],
 block:[[0,0],[100,0],[100,100],[0,100]]
};
function rim(parent,type,w,h,depth,z=0){
 const poly=outlines[type];
 for(let i=0;i<poly.length;i++){
  const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],dx=(u-x)*w/100,dy=(v-y)*h/100;
  const edge=el('i','edge '+type,parent);
  edge.style.cssText=`left:${x}%;top:${y}%;width:${Math.hypot(dx,dy)+.75}px;height:${depth}px;transform:translateZ(${z-depth/2}px) rotateZ(${Math.atan2(dy,dx)}rad) rotateX(90deg);--lit:${.75+.3*dx/Math.hypot(dx,dy)}`;
 }
}
function mount(x,y,z,w,h,d){
 const bracket=el('div','bracket',pole);
 bracket.style.cssText=`width:${w}px;height:${h}px;transform:translate3d(${x-w/2}px,${y-h/2}px,${z}px)`;
 rim(bracket,'block',w,h,d);
 for(const dir of [-1,1])el('i','mountCap',bracket).style.transform=`translateZ(${dir*d/2}px)`;
}
// Short radial sockets run only between a collar and its plate.
mount(-18,-192,51,17,16,42);
mount(51,-192,-9,33,16,17);
mount(34,143,27,17,16,26);
for(const s of [-1,1]){
 mount(0,-32,s*49,22,17,26);
 mount(0,54,s*43,22,17,14);
}
function add(name,back,x,y,z,w,h,tilt,yaw,action,alt,metal=false,rope=false){
 const joint=el('div','joint',pole),hinge=el('div','hinge',joint),obj=el('div','attach',hinge);
 const pivot=rope?h/2:0,depth=rope?2:name==='signal'?66:metal?11:13;
 joint.style.transform=`translate3d(${x}px,${y-pivot}px,${z}px) rotateY(${yaw}deg)`;
 obj.style.cssText=`width:${w}px;height:${h}px;left:${-w/2}px;top:${pivot-h/2}px`;
 const part={joint,hinge,tilt,yaw,x,y,w,h,z,rope,offset:0,v:0,phase:pieces.length*.89};
 if(name==='tees'){
  const pin=el('div','bracket',obj);
  pin.style.cssText='left:85px;top:45px;width:11px;height:11px';
  rim(pin,'block',11,11,126,-63);
 }
 pieces.push(part);
 if(rope){
  const btn=el('button','face pair',obj);
  btn.dataset.id=action;btn.dataset.face=faces.length;btn.ariaLabel=labels[action];
  part.draw=makeHighTops(btn);
  // Both of the original sticker slots now refer to one continuous pair.
  const entry={btn,part,az:0};
  faces.push(entry,entry);
  return;
 }
 if(!metal&&!rope)rim(obj,name,w,h,depth);
 for(const side of [0,1]){
  const src=side?back:name,id=side?alt:action;
  // Direction blades have separate mounting points on the front and back of the pipe.
  let surface=obj;
  if(metal){
   surface=el('div','blade',obj);
   surface.style.transform=`translateZ(${side?-z*2:0}px) rotateY(${side?180-2*yaw:0}deg)`;
   rim(surface,'metal',w,h,depth);
   const inner=el('div','inner',surface);
   inner.style.transform=`rotateY(180deg) translateZ(${depth/2}px)`;
  }
  let btn=el('button','face'+(side?' reverse':'')+(metal?' metal':''),surface);
  btn.dataset.id=id;btn.dataset.face=faces.length;btn.ariaLabel=labels[id];btn.tabIndex=side?-1:0;btn.setAttribute('aria-hidden',String(!!side));
  btn.style.transform=`rotateY(${side&&!metal?180:0}deg) translateZ(${depth/2}px)`;
  btn.innerHTML=`<img draggable="false" alt="" src="assets/${src}.webp">`+(src==='signal'?'<span class="signal"><i></i><i></i><i></i></span>':'');
  if(metal){
   const bolt=el('i','rivets',btn);
   bolt.style.left=(50+(side?1:-1)*100*x/w)+'%';
  }
  if(!rope){
   const shine=el('i','glint',btn),shape=outlines[metal?'metal':name];
   shine.style.clipPath='polygon('+shape.map(([u,v])=>u+'% '+v+'%').join(',')+')';
   panels.push({shine,az:(side&&metal?-yaw:yaw)+side*180});
  }
  faces.push({btn,part,side,az:(side&&metal?-yaw:yaw)+side*180});
 }
}
add('diamond','diamond',-100,-185,60,254,253,-11,-9,'all','all');
add('signal','signal',101,-199,-9,106,288,5,-12,'signal','signal');
add('stop','stop',125,144,28,196,197,12,8,'stop','stop');
add('pair','pair',-145,207,12,210,300,4,0,'shoes','shoes',false,true);
add('hoodies','caps',96,-34,74,340,78,-8,-5,'hoodies','caps',true);
add('tees','pants',-81,53,60,307,74,7,5,'tees','pants',true);
pieces[5].hook=pieces[3];

const staticSlaps=[[0,1,76,71,41,13],[4,2,80,76,47,-11],[8,3,7,74,33,-7],[10,0,94,14,36,14],[1,4,43,76,47,-12],[5,5,21,24,51,11]];
const glyph=['','DE','NY','★','01','×'];
function decal(type,size=48,r=-8){
 return `<span class="decal" aria-hidden="true" style="--angle:${r}deg;width:${size}px;height:${size}px"><span class="art a${type}">${glyph[type]}</span></span>`;
}
function drawSticker([f,t,x,y,size,rot],user=false){
 const target=f<0?pillar:faces[f].btn;
 target.insertAdjacentHTML('beforeend',decal(t,size,rot));let s=target.lastChild;
 if(f<0){s.style.setProperty('--side',x+'deg');s.style.margin=(-size/2)+'px';s.dataset.angle=x}
 s.style.left=(f<0?50:x)+'%';s.style.top=y+'%';if(user)s.dataset.user='1';return s;
}
staticSlaps.forEach(a=>drawSticker(a));
let stamps=shop.read('stickers',[]).filter(s=>Array.isArray(s)&&s.length===6&&s.every(Number.isFinite)&&s[0]>=-1&&s[0]<faces.length).slice(-24);
function restore(){home.querySelectorAll('[data-user]').forEach(s=>s.remove());stamps.forEach(a=>drawSticker(a,true));q('#undo').disabled=!stamps.length;shop.save('stickers',stamps)}
restore();
const tray=q('#tray'),aim=q('#aim'),slap=q('#slap');
let selection=0;
function select(t){
 selection=t;aim.innerHTML=decal(t,40);
 q('#stickers').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===t));
}
['Смайлик','Логотип','Нью-Йорк','Звезда','Номер','Крест'].forEach((name,i)=>{
 const b=el('button','',q('#stickers'));b.ariaLabel=name;b.innerHTML=decal(i,37,0);b.onclick=()=>select(i);
});
select(0);
function edit(on){
 tray.hidden=!on;slap.classList.toggle('active',on);slap.setAttribute('aria-expanded',on);
 if(on){vel=0;goal=180*Math.round(angle/180);shop.fx('click')}
 aim.hidden=true;
}
slap.onclick=()=>edit(tray.hidden);
q('[data-exit]').onclick=()=>edit(false);
q('#undo').onclick=()=>{stamps.pop();restore();shop.fx('click')};
function place(e,btn){
 const strip=btn.closest('.tube');
 const f=strip||btn===pillar?-1:+btn.dataset.face;
 // Invert the projected surface at the point of contact, including tilt and perspective.
 const probe=el('i','probe',btn);
 function project(u,v){
  probe.style.cssText='position:absolute;width:0;height:0;left:'+u+'%;top:'+v+'%;pointer-events:none';
  return probe.getBoundingClientRect();
 }
 let x=50,y=50;
 for(let i=0;i<3;i++){
  const c=project(x,y),a=project(x+1,y),b=project(x,y+1);
  const ax=a.x-c.x,ay=a.y-c.y,bx=b.x-c.x,by=b.y-c.y,det=ax*by-bx*ay;
  if(Math.abs(det)<.001)break;
  const dx=e.clientX-c.x,dy=e.clientY-c.y;
  x=clamp(x+(dx*by-dy*bx)/det,8,92);
  y=clamp(y+(dy*ax-dx*ay)/det,f<0?1:10,f<0?99:90);
 }
 probe.remove();
 const azimuth=strip?Number(strip.dataset.angle)+(x-50)*step/100:-180*Math.round(angle/180)+(x-50)*.5;
 if(strip)btn=pillar;
 stamps.push([f,selection,f<0?azimuth:x,y,f<0?58:54,Math.round(Math.random()*42-21)]);
 stamps=stamps.slice(-24);restore();shop.fx('slap');
 const newest=btn.querySelectorAll('[data-user]');
 if(!reduced.matches)newest[newest.length-1].animate([{scale:1.55,opacity:.2},{scale:.92,opacity:1,offset:.75},{scale:1}],{duration:280});
 edit(false);shop.notify('Стикер на месте. Он останется в этом браузере.');
}
const time=q('#time'),block=q('.block');
function setDay(day){
 home.classList.remove('night');
 home.classList.toggle('day',day);
 document.body.classList.toggle('day-mode',day);
 time.title=time.ariaLabel=day?'Включить вечер':'Включить день';
 time.querySelector('span').textContent=day?'Вечер':'День';
 shop.save('time',day?'day':'evening');
}
setDay(shop.read('time','evening')==='day');
time.onclick=()=>{
 const next=!home.classList.contains('day');
 setDay(next);shop.fx('click');
 if(scrollY>home.clientHeight*.3)home.scrollIntoView();
 redraw();
};
// Reflections share the lamp's exposure curve and the photo's coordinate system.
let seed=71;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
for(let i=0;i<75;i++){
 const y=684+rand()*133,fade=Math.exp(-Math.pow((y-708)/20,2))+.76*Math.exp(-Math.pow((y-780)/16,2));
 const speck=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
 for(const [key,v] of Object.entries({cx:773+(rand()-.5)*36,cy:y,rx:1+rand()*9,ry:.2+rand()*.83,fill:'#ffe4a0',opacity:.1+.78*fade}))speck.setAttribute(key,v);
 q('#ripples').append(speck);
}
function size(){
 const w=home.clientWidth,h=home.clientHeight;
 const slim=w<=720||h>w*1.25;
 const bgW=city.clientWidth,bgH=city.clientHeight,zoom=Math.max(bgW/1672,bgH/941);
 block.style.width=1672*zoom+'px';block.style.height=941*zoom+'px';
 block.style.left=(bgW-1672*zoom)*(slim?.49:.5)+'px';
 block.style.top=(bgH-941*zoom)*(slim?.5:.56)+'px';
 scale=slim?(w<=720&&w/h<=.55?Math.min(w/810,h/1530):Math.min(h/1320,w/958)):Math.min(h/850,w/1270);
 rig.style.setProperty('--scale',scale);
}
size();new ResizeObserver(size).observe(home);
let raf=0,last=0,lastPaint=Infinity;
function redraw(){if(!raf&&visible)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;const dt=Math.min(.036,(now-last)/1000||.016);last=now;
 if(!drag){
 if(goal!==null){
 const gap=goal-angle;
 vel+=(gap*95-vel*17)*dt;angle+=vel*dt;
 if(Math.abs(gap)<.04&&Math.abs(vel)<.55){angle=goal;vel=0;goal=null}
 }else if(Math.abs(vel)>.3){
  angle+=vel*dt;vel*=Math.exp(-3.55*dt);
  if(Math.abs(vel)<49)goal=Math.round((angle+vel*.22)/180)*180;
 }
 }
 const oldX=parX,oldY=parY;
 parX+=(mx-parX)*dt*5;parY+=(my-parY)*dt*5;
 const eased=reduced.matches?0:1;
 const yaw=angle+parX*9*eased;
 const pitch=-4-parY*4*eased;
 pole.style.transform=`rotateX(${pitch}deg) rotateY(${yaw}deg)`;
 if(Math.abs(yaw-lastPaint)>.07){
 lastPaint=yaw;
 for(const {shade,az} of segments){
  const light=Math.cos(rad*(az+yaw+20));
  shade.style.opacity=Math.max(0,.52-.59*light).toFixed(2);
 }
 for(const {shine,az} of panels){
  const u=Math.sin(rad*(yaw+az));
  shine.style.setProperty('--shine',(45+u*100).toFixed(1)+'%');
 }
 }
 if(stamps.length)for(const d of pillar.querySelectorAll('.decal')){
  d.classList.toggle('hide-decal',Math.cos((yaw+Number(d.dataset.angle))*rad)<.06);
 }
 city.style.transform=`translate(${-parX*1.2*eased}%,${-parY*.9*eased}%)`;
 pieces.forEach(p=>{
 const pull=clamp(vel*(p.rope?.033:.008),-21,21);
 p.v+=((pull-p.offset)*(p.rope?37:80)-p.v*(p.rope?5.4:8))*dt;
 p.offset+=p.v*dt;
 const sway=eased*(Math.sin(now*.0018+p.phase)*(p.rope?2.8:.65)+p.offset);
 if(p.hook){
  const a=(p.tilt+sway)*rad;
  const x=-63*Math.cos(a)-13*Math.sin(a),y=-63*Math.sin(a)+13*Math.cos(a);
  p.hook.joint.style.transform=`translate3d(${p.x+x}px,${p.y+y-6}px,12px) rotateY(${p.hook.yaw}deg)`;
 }
 if(p.rope){
  p.hinge.style.transform=`rotateY(${-yaw}deg) rotateZ(${p.tilt+sway}deg)`;
  p.draw(yaw,home.classList.contains('day'));
 }else p.hinge.style.transform=`rotateZ(${p.tilt+sway}deg)`;
 });
 for(const {btn,az,part} of faces){
 if(part.rope)continue;
 const front=Math.cos(rad*(yaw+az))>0;
 if(btn.tabIndex!==(front?0:-1)){btn.tabIndex=front?0:-1;btn.setAttribute('aria-hidden',String(!front))}
 }
 if(!reduced.matches||goal!==null||drag||Math.abs(oldX-parX)+Math.abs(oldY-parY)>.001)redraw();
}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;redraw()}).observe(home);
reduced.onchange=redraw;redraw();
function turn(d){
 const target=180*(Math.round((goal??angle)/180)+d);
 if(reduced.matches){angle=target;vel=0}
 goal=target;redraw();shop.fx('click');
}
document.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>turn(+b.dataset.turn));
let lightHits=0;
function launch(id,part){
 if(busy)return;
 part.v=part.rope?190:54;shop.fx('click');
 if(id==='signal'){
  lightHits++;pole.classList.toggle('go',lightHits!==2);
  if(lightHits===3){lightHits=0;shop.notify('');q('#toast').classList.remove('show');shop.reward();return}
  shop.notify(lightHits===1?'Зелёный свет. Ещё два щелчка.':'Ещё один щелчок…');return;
 }
 if(id==='stop'){shop.openAbout();return}
 if(!reduced.matches){
  busy=true;rig.style.setProperty('--dx',-part.x*Math.cos(angle*rad)*.62+'px');rig.style.setProperty('--dy',-part.y*.68+'px');home.classList.add('zoom');
  setTimeout(()=>shop.browse(id),370);
  setTimeout(()=>{home.classList.remove('zoom');busy=false},1230);
 }else shop.browse(id)
}
q('#smiley').onclick=()=>{shop.fx('slap');if(home.classList.contains('day'))setDay(false);home.classList.toggle('night');q('#smiley').animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:480});shop.notify('Ищи секрет на светофоре. Три нажатия.')};
home.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag||busy||e.target.closest('.bottom,.intro,#tray'))return;
 const hit=e.target.closest('.face,.tube,.pillar');
 if(!hit&&e.pointerType==='touch')return;
 if(!tray.hidden&&!hit){edit(false);return}
 drag={x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,moved:false,id:e.pointerId,hit};
 if(hit)e.preventDefault();
 goal=null;vel=0;home.setPointerCapture(e.pointerId);redraw();
});
home.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'){
 mx=e.clientX/home.clientWidth-.5;my=e.clientY/home.clientHeight-.5;
 if(!tray.hidden){aim.hidden=!e.target.closest('.face,.tube,.pillar');aim.style.left=e.clientX+'px';aim.style.top=e.clientY+'px'}
 }
 if(!drag||drag.id!==e.pointerId)return;
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;
 if(!drag.moved)return;
 document.body.classList.add('dragging');
 const delta=(e.clientX-drag.last)*.48/Math.max(.54,scale);
 const speed=delta*1000/Math.max(8,e.timeStamp-drag.time);
 angle+=delta;vel=clamp(.65*vel+.35*speed,-960,960);
 drag.last=e.clientX;drag.time=e.timeStamp;redraw();
});
home.onpointerleave=()=>{mx=my=0;aim.hidden=true};
function release(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;drag=null;document.body.classList.remove('dragging');
 if(e.timeStamp-d.time>90||reduced.matches)vel=0;
 if(Math.abs(vel)<50)goal=Math.round(angle/180)*180;
 if(reduced.matches)angle=goal;
 if(e.type==='pointerup'&&!d.moved&&d.hit){
  if(!tray.hidden)place(e,d.hit);
  else if(d.hit.closest('.pillar'))edit(true);
  else launch(d.hit.dataset.id,faces[+d.hit.dataset.face].part);
 }
 redraw()
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])home.addEventListener(type,release);
pole.addEventListener('click',e=>{
 const hit=e.target.closest('.face');
 if(hit&&e.detail===0){if(!tray.hidden){const r=hit.getBoundingClientRect();place({clientX:r.left+r.width/2,clientY:r.top+r.height/2},hit)}else launch(hit.dataset.id,faces[+hit.dataset.face].part)}
});
document.addEventListener('keydown',e=>{
 if(!visible||q('dialog').open)return;
 if(e.key==='Escape')edit(false);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')turn(e.key==='ArrowRight'?1:-1);
});
})();
