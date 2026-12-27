// Two low-poly canvas high-tops. Coordinates are in the same units as the sign rig.
// A small local depth buffer keeps the shoes available in WebViews without WebGL.
function makeHighTops(target){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true});
 const mobile=matchMedia("(max-width:900px), (pointer:coarse)").matches,W=canvas.width=mobile?210:420,H=canvas.height=mobile?300:600,frame=ctx.createImageData(W,H);
 const pixels=new Uint32Array(frame.data.buffer),depth=new Float32Array(W*H);
 target.append(canvas);
 const {sin,cos,hypot,PI,pow,abs,min,max}=Math,tau=2*PI;
 const ink=0x211f20,cloth=0x373436,leather=0x28282b,rubber=0xd6c6ab,trim=0xeee2ca,lace=0xffefd4,sole=0x73543c;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
 const unit=a=>{const n=hypot(...a)||1;return a.map(v=>v/n)};
 const mesh=[],verts=[];
 let place;
 function point(p){verts.push(place(p));return verts.length-1}
 function tri(a,b,c,material){
  const n=unit(cross(sub(verts[b],verts[a]),sub(verts[c],verts[a])));
  mesh.push([a,b,c,material,...n]);
 }
 function bridge(first,next,color){
  for(let i=0;i<first.length;i++){
   const j=(i+1)%first.length,m=typeof color==='function'?color(i):color;
   tri(first[i],first[j],next[j],m);tri(next[j],next[i],first[i],m);
  }
 }
 function thread(a,b,r,color,n=6){
  const dir=unit(sub(b,a)),u=unit(cross(dir,abs(dir[2])<.9?[0,0,1]:[0,1,0])),v=cross(dir,u);
  const end=p=>Array.from({length:n},(_,i)=>point(p.map((x,j)=>x+r*(u[j]*cos(i*tau/n)+v[j]*sin(i*tau/n)))));
  bridge(end(a),end(b),color);
 }
 function line(path,r,c){for(let i=1;i<path.length;i++)thread(path[i-1],path[i],r,c)}
 function disk([x,y,z],r,color,side=1,n=18){
  const center=point([x,y,z]),ring=Array.from({length:n},(_,i)=>point([x+r*cos(tau*i/n),y+side*r*sin(tau*i/n),z]));
  ring.forEach((v,i)=>tri(center,v,ring[(i+1)%n],color));
 }
 const power=t=>Math.sign(t)*pow(abs(t),.71);
 function sneaker(cx,cy,cz,turn,dip,roll,side){
  const transform=([x,y,z])=>{
   const y1=y*cos(roll)-z*sin(roll),z1=z*cos(roll)+y*sin(roll);
   const x1=x*cos(dip)-y1*sin(dip),yy=y1*cos(dip)+x*sin(dip);
   return [cx+x1*cos(turn)+z1*sin(turn),cy+yy,cz+z1*cos(turn)-x1*sin(turn)];
  };
  place=transform;
  let previous;
  function layer(y,lo,hi,width,color,curve=0){
   const ring=Array.from({length:36},(_,i)=>{
    const a=i*tau/36,t=power(cos(a)),x=(hi+lo)/2+(hi-lo)*t/2;
    return point([x,y-curve*pow(max(0,-t),4),width*power(sin(a))*(1-.09*t)]);
   });
   if(previous)bridge(previous,ring,color);
   previous=ring;
  }
  // Outsole, foxing, dark pinstripe, canvas panels, padded rim and recessed opening.
  layer(28,-6,-6,0,sole);
  layer(28,-54,45,17.4,sole,5);
  layer(26.6,-55,46,18.3,0x44332a,5);
  layer(25,-56,46.6,18.8,0x9b8669,5);
  layer(21,-56,46.6,18.9,rubber,5);
  layer(19.2,-56,46.6,18.95,ink,5);
  layer(16.6,-56,46.6,18.9,trim,5);
  layer(15,-55.4,46,18.5,0xb6a48b,5);
  layer(14.5,-54.4,45,17.3,0x181821,5);
  const cap=i=>i>=13&&i<=22?rubber:i%5===0?0x302d2c:cloth;
  layer(8,-53,45,17.25,cap,3);
  layer(3,-49,44,16.9,cap,1);
  layer(.1,-38,43,16.45,cap);
  layer(-3,-25,43,16,leather);
  layer(-9,-12,43,15.7,cloth);
  layer(-18,-1,42,15.25,cloth);
  layer(-29,4,42,15.3,leather);
  layer(-34,4,41,15.8,cloth);
  layer(-35.6,4,41,15.1,rubber);
  layer(-35.6,6,39,12.8,0x76685a);
  layer(-30,7,38,12.5,0x161416);
  layer(-17,20,20,0,0x09090b);
  for(let i=-40;i<37;i+=5)thread([i,28.15,-15],[i+3,28.15,15],.9,0x382a23,4);
  for(const s of [-1,1]){
   const seam=[[37,13,13],[37,-3,13],[35,-17,13],[35,-32,13],[17,-32,15.9],[8,-30,12.7],[3,-17,12],[-4,-9,12.2],[-16,1,15],[-29,6,15.7],[-34,14,15.4]];
   line(seam.map(([x,y,z])=>[x,y,z*s]),.56,0xc0ad95);
   line([[-30,14,16*s],[-23,8,16.5*s],[-8,2,16.5*s],[11,2,16.1*s],[16,8,16*s],[30,12,15*s]],.48,0xbcae9c);
   // Contrasting embroidered badge.
   disk([22,-16,15.8*s],10.6,0x171719,s);
   disk([22,-16,16*s],9.2,0xeeb51a,s);
   for(const ex of [19,25])for(const dir of [-1,1])thread([ex-dir,-20,16.5*s],[ex+dir,-17,16.5*s],.67,ink,4);
   line([[16,-15,16.5*s],[19,-11,16.5*s],[24,-10.7,16.5*s],[28,-15,16.5*s]],.8,ink);
  }
  const holes=[[-30,0],[-22,-3.3],[-15,-6.7],[-8.3,-10.6],[-2.8,-16.3],[.6,-23.3],[2.5,-30.4]];
  const eye=(i,s)=>[holes[i][0]+2,holes[i][1]+.5,10*s];
  for(let i=0;i<holes.length;i++){
   for(const s of [-1,1]){
    const a=eye(i,s);
    disk([a[0]+2,a[1]+1.6,s*12],2.42,0xaa9b88,s,9);
    disk([a[0]+2,a[1]+1.6,s*12.2],1.37,ink,s,9);
    if(i>0){
     const b=eye(i-1,-s),mid=[(a[0]+b[0])/2-3.8,(a[1]+b[1])/2-2.6+s*.6,0];
     line([a,mid,b],1.25,lace);
    }
   }
  }
  thread(eye(0,1),eye(0,-1),1.6,lace);
  place=p=>p;
  for(const s of [-1,1]){
   const end=transform(eye(6,s));
   line([[0,1,0],[end[0]*.45+side*2,end[1]*.45,end[2]*.46+s*2],end],1.42,s===1?trim:rubber);
  }
 }
 sneaker(-22,152,-23,.56,-.44,-.13,-1);
 sneaker(23,216,21,1.02,-.35,.07,1);
 const pos=new Float32Array(verts.length*3);
 // Barycentric scan conversion: the nearest leather, sole or lace wins.
 function draw(a,b,c,colour,nx,ny,nz,si,co,day){
  a*=3;b*=3;c*=3;
  const x=pos[a],y=pos[a+1],z=pos[a+2],x1=pos[b],y1=pos[b+1],x2=pos[c],y2=pos[c+1];
  const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,det=dx*ey-dy*ex;
  if(abs(det)<.01)return;
  const x0=max(0,Math.floor(min(x,x1,x2))),x3=min(W-1,Math.ceil(max(x,x1,x2))),y0=max(0,Math.floor(min(y,y1,y2))),y3=min(H-1,Math.ceil(max(y,y1,y2)));
  const u=ey/det,v=-ex/det,l=-dy/det,m=dx/det,z1=pos[b+2]-z,z2=pos[c+2]-z;
  const side=det<0?-1:1,normalX=(nx*co+nz*si)*side,normalZ=(nz*co-nx*si)*side;
  const key=max(0,-.46*normalX-.76*ny*side+.47*normalZ);
  const rim=pow(max(0,1-abs(normalZ)),3);
  const lum=(day?.55:.33)+key*.71,gloss=rim*36+pow(key,12)*18;
  const r=(colour>>16)*lum+gloss,g=((colour>>8)&255)*lum+gloss,bv=(colour&255)*lum+gloss*1.14;
  for(let j=y0;j<=y3;j++){
   let f=(x0-x)*u+(j-y)*v,h=(x0-x)*l+(j-y)*m;
   for(let i=x0,k=j*W+x0;i<=x3;i++,k++,f+=u,h+=l){
    if(f<-.003||h<-.003||f+h>1.003)continue;
    const d=z+z1*f+z2*h;if(d<=depth[k])continue;
    depth[k]=d;
    const grain=((i*173+j*69+i*j*23)&15)-7;
    pixels[k]=0xff000000|(min(255,max(0,bv+grain))<<16)|(min(255,max(0,g+grain))<<8)|min(255,max(0,r+grain));
   }
  }
 }
 let prev=Infinity,wasDay;
 return (yaw,day)=>{
  if(Math.abs(yaw-prev)<(mobile?1.6:.55)&&day===wasDay)return;
  prev=yaw;wasDay=day;
  const si=sin(yaw*PI/180),co=cos(yaw*PI/180);
  let k=0;
  for(const [x,y,z] of verts){
   const d=z*co-x*si,scale=(W/210)*1160/(1160-d);
   pos[k++]=W/2+(x*co+z*si)*scale;
   pos[k++]=y*scale;
   pos[k++]=d;
  }
  depth.fill(-Infinity);pixels.fill(0);
  for(const t of mesh)draw(t[0],t[1],t[2],t[3],t[4],t[5],t[6],si,co,day);
  ctx.putImageData(frame,0,0);
 };
}
