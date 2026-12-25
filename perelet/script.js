'use strict';
const $ = s => document.querySelector(s);
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const money = n => n.toLocaleString('ru-RU')+' ₽';
const pad = n => String(n).padStart(2,'0');
const iso = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pretty = s => new Date(s+'T12:00').toLocaleDateString('ru',{day:'numeric',month:'long',weekday:'short'}).split(', ').reverse().join(', ');
const hours = n => Math.floor(n/60)+' ч '+pad(n%60)+' мин';
const time = n => pad(Math.floor((n+1440)%1440/60))+':'+pad(n%60);
const plural = (n,a,b,c) => n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c;
const passengers = () => qty+' '+plural(qty,'пассажир','пассажира','пассажиров');
const cities = ['Москва','Санкт-Петербург','Сочи','Казань','Калининград','Екатеринбург','Минеральные Воды','Новосибирск'];
const codes = ['MOW','LED','AER','KZN','KGD','SVX','MRV','OVB','SVO','DME','VKO'];
const airportNames = {SVO:'Шереметьево', DME:'Домодедово', VKO:'Внуково'};
const city = i => i>=8?0:i;
const nameOf = i => cities[city(i)];
const zones = [3,3,3,3,2,5,3,7];
const airlines = ['Аэрофлот','S7 Airlines','Победа','Уральские авиалинии','Smartavia'];
const classes = ['Эконом','Комфорт','Бизнес'];
const pairs = [[0,2],[0,1],[1,4],[0,3]];
let a=0,b=2,qty=1,level=0,order=0,flights=[],limit,maximum;
const date=$('#date'), today=new Date();
date.min=iso(today);
today.setDate(today.getDate()+2);
date.value=iso(today);
let departure=date.value;
date.onchange=()=>$('#day').textContent=date.value?pretty(date.value):'Выберите дату';
date.onchange();
date.onclick=()=>{date.min=iso(new Date());if(date.showPicker)date.showPicker()};
$('#copyright').textContent='© '+new Date().getFullYear()+' Перелёт';
for(let i=0;i<36;i++){
 const curve=document.createElementNS('http://www.w3.org/2000/svg','use');
 curve.setAttribute('href','#contour');
 curve.setAttribute('transform','translate('+i*5+' '+(i*7-70)+')');
 $('#contours').append(curve);
}
const fields=[$('#from'),$('#to')];
function closeMenus(){
 document.querySelectorAll('.pop').forEach(p=>p.hidden=true);
}
document.addEventListener('click',e=>{if(!e.composedPath().some(el=>el.classList?.contains('field')))closeMenus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenus();document.body.classList.remove('opened')}});
function setCity(k,i){
 const input=fields[k];
 input.value=nameOf(i);
 input.classList.toggle('long',nameOf(i).length>12);
 input.dataset.id=i;
 input.nextElementSibling.textContent=codes[i];
 fields.forEach(el=>el.setCustomValidity(''));
}
fields.forEach((input,k)=>{
 const menu=input.parentElement.lastElementChild;
 input.parentElement.onclick=e=>{if(e.target===input.parentElement||e.target.tagName==='SPAN'){input.focus();suggest()}};
 function suggest(){
  closeMenus();
  const q=input.dataset.id!==''?'':input.value.trim().toLowerCase();
  menu.innerHTML=codes.map((code,i)=>[i,code]).filter(([i,code])=>
   (nameOf(i)+' '+code+' '+(airportNames[code]||'')).toLowerCase().includes(q)
  ).map(([i,code])=>`<button type="button" data-id="${i}">${airportNames[code]||nameOf(i)} <small>${code}</small></button>`).join('')||'<p>Город не найден</p>';
  menu.scrollTop=0;menu.hidden=false;
 }
 input.onfocus=()=>{input.select();suggest()};
 input.onclick=()=>{if(input.dataset.id!=='')input.select();suggest()};
 input.oninput=()=>{fields.forEach(el=>el.setCustomValidity(''));input.dataset.id='';input.nextElementSibling.textContent='';input.setCustomValidity('');suggest()};
 menu.onclick=e=>{const btn=e.target.closest('button');if(btn){setCity(k,+btn.dataset.id);closeMenus()}};
 input.onkeydown=e=>{
  if(e.key==='ArrowDown'){e.preventDefault();suggest();menu.querySelector('button')?.focus()}
  if(e.key==='Enter'&&!menu.hidden&&input.dataset.id===''){e.preventDefault();menu.querySelector('button')?.click()}
 };
 input.parentElement.onfocusout=e=>{if(!input.parentElement.contains(e.relatedTarget))menu.hidden=true};
});
$('#reverse').onclick=()=>{
 const [x,y]=fields.map(el=>el.dataset.id);
 if(x!==''&&y!==''){setCity(0,+y);setCity(1,+x)}
};
$('#search').onsubmit=e=>{
 e.preventDefault();
 const ids=fields.map(el=>el.dataset.id===''?codes.findIndex((c,i)=>[c,nameOf(i),airportNames[c]].some(v=>v?.toLowerCase()===el.value.trim().toLowerCase())):+el.dataset.id);
 const bad=ids.indexOf(-1);
 if(bad>=0||city(ids[0])===city(ids[1])){
  const el=fields[bad>=0?bad:1];
  el.setCustomValidity(bad>=0?'Выберите город из списка':'Выберите другой город');el.reportValidity();return;
 }
 search(...ids,true);
};
function people(){
 $('#people').innerHTML='Пассажиры и класс<b>'+passengers()+', '+classes[level].toLowerCase()+'</b>';
 $('#options').innerHTML=`<div class="row">Пассажиры<button type="button" aria-label="Убрать пассажира" ${qty===1?'disabled':''}>−</button>${qty}<button type="button" aria-label="Добавить пассажира" ${qty===4?'disabled':''}>+</button></div>`+
 classes.map((v,i)=>`<button type="button" class="${level===i?'active':''}">${v}</button>`).join('');
 $('#options').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
  const ratio=limit/maximum;
  if(i<2)qty+=i?1:-1;else level=i-2;
  people();prices(ratio);render();
 });
}
$('#people').onclick=()=>{const open=$('#options').hidden;closeMenus();$('#options').hidden=!open};
people();
// Typical direct flight times in minutes, indexed by city pair.
const durations=[[],[95],[220,265],[95,140,210],[155,110,245,200],[145,175,245,90,245],[205,245,65,185,235,215],[245,265,305,190,340,130,285]];
const duration=(x,y)=>durations[Math.max(x,y)][Math.min(x,y)];
function generate(){
 const x=city(a),y=city(b),base=duration(x,y);
 const seed=(x*17+y*13+Math.floor(Date.parse(departure)/86400000))%31;
 const hubs=[0,3,5,1].filter(h=>h!==x&&h!==y).sort((u,v)=>duration(x,u)+duration(u,y)-duration(x,v)-duration(v,y));
 const start=[435,550,800,1120,340,1245,620,985,155,705,1330,880,70,480,1180,945,320,1380];
 return start.map((t,i)=>{
  const carrier=[2,1,0,4,3,0,1,2,4,3,0,1,2,3,4,0,1,2][i];
  const airport=j=>codes[j||[8,9,10,9,8][carrier]];
  const hub=i%3===2&&i>2?hubs[i%2]:null;
  const wait=hub===null?0:60+((seed+i*3)%20)*5;
  const length=wait?duration(x,hub)+duration(hub,y)+wait:base+[10,0,-10,5,15,0][i%6];
  const leave=t+((seed+i)%7)*5;
  const land=leave+length+60*(zones[y]-zones[x]);
  const bag=i%4===1||i%4===2;
  const fare= Math.round((1450+base*14+seed*23+i*215+(wait?750:0)+[0,60,350,55][i%4])/10)*10;
  return {i,carrier,from:airport(a),to:airport(b),hub,wait,length,leave,land,bag,fare};
 });
}
const price=(f,t=+f.bag)=>qty*(Math.round(f.fare*[1,1.45,2.4][level]/10)*10+[0,950,2200][t]);
function search(x,y,scroll=false){
 a=x;b=y;closeMenus();setCity(0,a);setCity(1,b);
 if(date.checkValidity())departure=date.value;
 else{date.value=departure;date.onchange()}
 $('#popular').innerHTML=pairs.map(([u,v],i)=>`<button class="${a===u&&b===v?'active':''}" data-pair="${i}">${cities[u]} → ${cities[v]}</button>`).join('');
 $('#route').innerHTML='<span>'+nameOf(a)+'</span><i>→</i><span>'+nameOf(b)+'</span>';
 const letters=(nameOf(a)+nameOf(b)).length;
 $('#route').className=letters>25?'wide extra':letters>19?'wide':letters>13?'medium':'';
 flights=generate();reset();
 if(scroll)$('#results').scrollIntoView({behavior:'smooth',block:'start'});
}
$('#popular').onclick=e=>{if(e.target.dataset.pair)search(...pairs[e.target.dataset.pair])};
const controls=$('#controls');
function checks(key,labels){
 return labels.map((label,i)=>`<label><input type="checkbox" name="${key}" value="${i}">${label}</label>`).join('');
}
function reset(){
 controls.innerHTML='<section><h3>Пересадки</h3>'+checks('stops',['Без пересадок<small></small>','1 пересадка<small></small>'])+
 '</section><section><h3>Багаж</h3>'+checks('bag',['Только с багажом'])+
 '</section><section><h3>Максимальная цена</h3><output></output><input type="range" min="0" aria-label="Максимальная цена"><div class="row"><small>0 ₽</small><small id="max"></small></div></section><section><h3>Время вылета</h3>'+
 checks('period',['Утро<small>06–12</small>','День<small>12–18</small>','Вечер<small>18–00</small>','Ночь<small>00–06</small>'])+
 '</section><section><h3>Авиакомпании</h3>'+checks('carrier',airlines)+'</section><button class="reset">Сбросить фильтры</button>';
 prices(1);render();
}
function prices(ratio){
 maximum=Math.ceil(Math.max(...flights.map(f=>price(f)))/500)*500;
 limit=Math.round(maximum*ratio);
 const slider=$('[type=range]');
 slider.max=maximum;slider.value=limit;
 $('#max').textContent=money(maximum);
 document.querySelectorAll('[name=stops]').forEach((el,i)=>el.nextElementSibling.textContent='от '+money(Math.min(...flights.filter(f=>+!!f.wait===i).map(f=>price(f)))));
}
controls.oninput=()=>{limit=+$('[type=range]').value;render()};
document.addEventListener('click',e=>{if(e.target.closest('.reset'))reset()});
$('#filters').onclick=()=>document.body.classList.add('opened');
$('#show').onclick=$('#shade').onclick=()=>document.body.classList.remove('opened');
function render(){
 const checked=[...controls.querySelectorAll(':checked')];
 const match=(name,v)=>!checked.some(el=>el.name===name)||checked.some(el=>el.name===name&&+el.value===v);
 $('output').textContent='до '+money(limit);
 $('[type=range]').style.setProperty('--pos',limit/maximum*100+'%');
 $('#filters').innerHTML=icon('filter')+'Фильтры ('+(checked.length+Number(limit<maximum))+')';
 const visible=flights.filter(f=>price(f)<=limit&&match('bag',f.bag?0:1)&&match('stops',+!!f.wait)&&match('period',(Math.floor(f.leave/360)+3)%4)&&match('carrier',f.carrier));
 const n=visible.length;
 $('#count').textContent='Найдено '+n+' '+plural(n,'рейс','рейса','рейсов');
 $('#show').textContent='Показать рейсы ('+n+')';
 const ranks=[f=>price(f),f=>f.length,f=>price(f)/qty+f.length*85+(f.bag?0:700)];
 const sorted=ranks.map(fn=>visible.slice().sort((x,y)=>fn(x)-fn(y)));
 $('#sort').innerHTML=['Самые дешёвые','Самые быстрые','Оптимальные'].map((s,i)=>{
  const f=sorted[i][0];
  return `<button aria-pressed="${order===i}" data-sort="${i}">${icon(['tag','clock','star'][i])}<span>${s}<small>${f?money(price(f))+'<span class="sep"> · </span><span class="duration">'+hours(f.length)+'</span>':'—'}</small></span></button>`;
 }).join('');
 $('#list').innerHTML=n?sorted[order].map(card).join(''):'<article class="empty"><h3>Подходящих рейсов не найдено</h3><button class="reset">Сбросить фильтры</button></article>';
}
$('#sort').onclick=e=>{
 const button=e.target.closest('button[data-sort]');
 if(!button)return;
 order=+button.dataset.sort;
 render();
};
function card(f){
 const day=Math.floor(f.land/1440);
 return `<article><div class="details"><div class="row"><strong><svg class="air" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="${['#403289','#52806c','#7445ef','#a23874','#542689'][f.carrier]}"/><text x="18" y="23" text-anchor="middle" fill="white">${['SU','S7','DP','U6','5N'][f.carrier]}</text></svg>${airlines[f.carrier]}<em class="number">${["SU","S7","DP","U6","5N"][f.carrier]} ${101+f.i*47+city(a)*16+city(b)*4}</em></strong>
 <small class="badge ${f.bag?'included':''}">${icon('bag')}${f.bag?'Багаж 23 кг':'Ручная кладь'}</small></div>
 <div class="trip"><div>${time(f.leave)}<small>${nameOf(a)} <em>${f.from}</em></small></div>
 <div class="line">${hours(f.length)}<div><span aria-hidden="true">→</span></div>${f.wait?'1 пересадка<br>'+cities[f.hub]+', '+hours(f.wait):'Прямой'}</div>
 <div>${time(f.land)}${day?'<sup>'+(day>0?'+':'')+day+'</sup>':''}<small>${nameOf(b)} <em>${f.to}</em></small></div></div></div>
 <div class="buy"><b>${money(price(f))}</b><small>за ${qty} ${qty===1?'пассажира':'пассажиров'}</small><button class="primary" data-flight="${f.i}">Выбрать</button></div></article>`;
}
search(a,b);
const modal=$('dialog');
function openDialog(title,html){
 $('#content').innerHTML='<h2 id="title">'+title+'</h2>'+html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
}};
$('#how').onclick=()=>openDialog('Как это работает','<p>Укажите маршрут, дату, количество пассажиров и класс. Нажмите «Найти билеты».</p><p>Сравните рейсы по цене и длительности. Время указано местное, цена — за всех пассажиров.</p><p>Выберите тариф и заполните контактные данные для брони.</p>');
$('#help').onclick=()=>openDialog('Помощь','<p>В «Лайт» входит ручная кладь. В «Оптимум» и «Максимум» включён багаж до 23 кг на пассажира.</p><p>Остались вопросы? Позвоните в поддержку.</p><a class="tel" href="tel:+74956401820">+7 (495) 640-18-20</a>');
$('#list').onclick=e=>{
 if(!e.target.dataset.flight)return;
 const f=flights[+e.target.dataset.flight];
 const summary=`<p>${nameOf(a)} (${f.from}) → ${nameOf(b)} (${f.to})<br>${pretty(departure)} · ${time(f.leave)} — ${time(f.land)} ${f.land>=1440?'(+1)':''}<br>${airlines[f.carrier]} · ${passengers()} · ${classes[level]}</p>`;
 let tariff=+f.bag;
 openDialog('Оформление брони',summary+`<h3>Выберите тариф</h3><div id="fares">${['Лайт','Оптимум','Максимум'].map((t,i)=>`<button><b>${t}</b><small>${['Только ручная кладь','Ручная кладь и багаж 23 кг','Багаж 23 кг, выбор места и возврат'][i]}</small>${money(price(f,i))}</button>`).join('')}</div>
 <form id="book" novalidate><h3>Контактные данные</h3>
 <label>Имя и фамилия<input autocomplete="name" maxlength="90" placeholder="Иван Петров" required><small></small></label>
 <label>Телефон<input type="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required><small></small></label>
 <label>Email<input type="email" autocomplete="email" placeholder="mail@example.ru" required><small></small></label>
 <button class="primary"></button></form>`);
 const buttons=[...document.querySelectorAll('#fares button')];
 function choose(i){
  tariff=i;buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i));
  $('#book button').textContent='Забронировать за '+money(price(f,i));
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>choose(i));choose(tariff);
 const [full,tel,email]=$('#book').querySelectorAll('input');
 const mask='+7 (___) ___-__-__';
 function format(digits,pos){
  let j=0;
  tel.value=mask.replace(/_/g,()=>digits[j++]||'_');
  let caret=0;
  for(let i=0;i<mask.length;i++)if(mask[i]==='_'&&caret++===pos){tel.setSelectionRange(i,i);return}
  tel.setSelectionRange(18,18);
 }
 tel.onfocus=()=>{if(!tel.value)format('',0)};
 tel.onblur=()=>{if(tel.value===mask)tel.value=''};
 tel.onbeforeinput=ev=>{
  if(!ev.inputType.startsWith('delete'))return;
  ev.preventDefault();
  const digits=tel.value.slice(3).replace(/\D/g,'');
  const index=p=>tel.value.slice(3,p).replace(/\D/g,'').length;
  let l=index(tel.selectionStart),r=index(tel.selectionEnd);
  if(l===r){if(ev.inputType.endsWith('Backward'))l=Math.max(0,l-1);else r++}
  format(digits.slice(0,l)+digits.slice(r),l);
 };
 tel.oninput=()=>{
  const value=tel.value;
  let d=value.replace(/\D/g,''),pos=value.slice(0,tel.selectionStart).replace(/\D/g,'').length;
  if(value.startsWith('+7')||d.length===11&&/^[78]/.test(d)){d=d.slice(1);pos--}
  if(d.length===11&&/^[78]/.test(d)){d=d.slice(1);pos--}
  format(d.slice(0,10),Math.max(0,Math.min(pos,d.length)));
 };
 $('#book').oninput=e=>{e.target.nextElementSibling.textContent=''};
 $('#book').onsubmit=ev=>{
  ev.preventDefault();
  const errors=[
   [/^\p{L}+(?:[-’']\p{L}+)*(?: +\p{L}+(?:[-’']\p{L}+)*)+$/u.test(full.value.trim()),full,'Введите имя и фамилию буквами'],
   [/^\+7 \([3489]\d{2}\) \d{3}-\d{2}-\d{2}$/.test(tel.value),tel,'Введите полный российский номер'],
   [email.validity.valid&&/^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(email.value),email,'Проверьте адрес почты']
  ].filter(([ok])=>!ok);
  if(errors.length){errors.forEach(([,el,msg])=>el.nextElementSibling.textContent=msg);errors[0][1].focus();return}
  openDialog('Бронь оформлена',summary+'<p>Код брони</p><h2 class="code">PR-'+Math.floor(10000+Math.random()*90000)+'</h2><p>Сохраните код. Приятного полёта!</p><button class="primary">Закрыть</button>');
  $('#content button').onclick=()=>modal.close();
 };
};



