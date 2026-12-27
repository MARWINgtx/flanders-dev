const shop=(()=>{
'use strict';
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const names={all:'Все',hoodies:'Худи',tees:'Футболки',pants:'Джинсы',shoes:'Кроссовки',caps:'Аксессуары'};
const items=[
 ['Худи Blackletter','hoodies',6490,'Выстиранный чёрный хлопок, плотный футер и потёртый принт. Свободный крой со спущенным плечом.'],
 ['Футболка No Signal','tees',3290,'Молочная футболка из плотного хлопка. Широкая посадка и крупная печать на спине.'],
 ['Джинсы Rail Yard','pants',7890,'Графитовый деним, усиленные колени и контрастная строчка. Свободная прямая штанина.'],
 ['Зип-худи Service','hoodies',7190,'Тяжёлый трикотаж оттенка хаки. Металлическая молния, нашивки и два кармана.'],
 ['Футболка Night Shift','tees',3490,'Мягкий чёрный хлопок и винтажная графика ночных гонок. Квадратный силуэт.'],
 ['Кепка Corner','caps',2690,'Чёрный вываренный твил, объёмная вышивка и регулируемый ремешок.'],
 ['Кеды High Wire','shoes',5690,'Высокие кеды из чёрной парусины. Резиновый мыс, контрастная шнуровка и вышитый смайл на щиколотке.'],
 ['Кроссовки Bone','shoes',7590,'Молочная кожа и песочная замша. Широкая колодка, мягкий язычок и цепкая подошва из натурального каучука.'],
 ['Кроссовки Tunnel','shoes',8990,'Графитовая сетка, светоотражающие вставки и рельефная подошва. Лёгкая пара для долгих прогулок по городу.'],
 ['Кроссовки Brick','shoes',6990,'Низкий силуэт из бордовой замши. Плоские хлопковые шнурки, светлая строчка и гибкая резиновая подошва.'],
 ['Худи Red Hook','hoodies',6890,'Вываренный бордовый хлопок, плотная резинка по низу и карман-кенгуру. Мягкая изнанка с начёсом.'],
 ['Джинсы Foundry','pants',8190,'Чёрный рабочий деним с двойным слоем ткани на коленях. Широкие штанины и петля сбоку.'],
 ['Футболка Brooklyn','tees',3490,'Пыльно-синий хлопок с эффектом выцветшей ткани. На груди городской силуэт и Бруклинский мост.'],
 ['Джинсы East River','pants',7690,'Светлый деним прямого широкого кроя с потёртостями. На поясе съёмная цепочка с ключом.'],
 ['Сумка Crosstown','caps',4190,'Сумка через плечо из плотного канваса. Регулируемый ремень, наружные карманы на молнии и жёлтая нашивка.'],
 ['Шапка Beacon','caps',1990,'Горчичная шапка крупной вязки с широким отворотом. Эластичная посадка и тканая нашивка DEAD END.']
];
const sizes=i=>items[i][1]==='shoes'?['37','38','39','40','41','42','43','44','45']:items[i][1]==='pants'?['28','30','32','34','36']:items[i][1]==='caps'?['One size']:['S','M','L','XL'];
const money=x=>x.toLocaleString('ru-RU')+' ₽';
const arrow='<svg><use href="#arrow"/></svg>';
function save(k,v){try{localStorage.setItem('deadend1:'+k,JSON.stringify(v))}catch{}}
function read(k,d){try{return JSON.parse(localStorage.getItem('deadend1:'+k))??d}catch{return d}}
let cart=read('cart',[]).filter(o=>items[o.i]&&sizes(o.i).includes(o.s)&&Number.isInteger(o.n)&&o.n>0);
let bonus=read('bonus',false),toastTime=0;
function notify(msg){clearTimeout(toastTime);q('#toast').textContent=msg;q('#toast').classList.add('show');toastTime=setTimeout(()=>q('#toast').classList.remove('show'),2750)}
let ctx,master,noise,sound=false;
function audio(){
 if(!ctx){
 ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);let buf=noise.getChannelData(0);
 for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
 const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=370;wind.buffer=noise;wind.loop=true;
 const level=ctx.createGain();level.gain.value=.29;
 wind.connect(filter).connect(level).connect(master);wind.start();
 const pass=ctx.createOscillator(),mod=ctx.createGain();pass.frequency.value=.11;mod.gain.value=155;pass.connect(mod).connect(filter.frequency);pass.start();
 }
 ctx.resume();sound=!sound;
 master.gain.setTargetAtTime(sound?.42:0,ctx.currentTime,.08);
 q('#sound').setAttribute('aria-pressed',sound);q('#sound span').textContent=sound?'Звук вкл':'Звук выкл';fx('click')
}
function fx(type){
 if(!sound)return;
 const t=ctx.currentTime,src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
 filter.type='bandpass';filter.frequency.value=type==='slap'?2300:890;filter.Q.value=type==='slap'?1:7;
 src.buffer=noise;src.connect(filter).connect(gain).connect(master);gain.gain.setValueAtTime(.9,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.25);src.start(t);src.stop(t+.26)
}
q('#sound').onclick=audio;
document.addEventListener('visibilitychange',()=>{if(ctx&&sound){if(document.hidden)ctx.suspend();else ctx.resume()}});
const header=q('header');
function menu(open){header.classList.toggle('open',open);q('#menu').setAttribute('aria-expanded',open)}
q('#menu').onclick=()=>menu(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function sticky(){header.classList.toggle('solid',scrollY>45)}
addEventListener('scroll',sticky,{passive:true});sticky();
const drawer=q('#drawer'),content=q('#content');
function panel(title,markup){
 q('.panel-top strong').textContent=title;drawer.setAttribute('aria-label',title);
 content.innerHTML=markup;
 if(!drawer.open)drawer.showModal();
 drawer.scrollTop=0;q('#dismiss').focus({preventScroll:true});
}
q('#dismiss').onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()};
q('#filters').innerHTML=Object.entries(names).map(([id,name])=>`<button data-cat="${id}">${name}</button>`).join('');
function filter(id){
 q('#rack').classList.toggle('sneakers',id==='shoes'||id==='pants');
 q('#rack').classList.toggle('all-items',id==='all');
 all('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===id));
 q('#rack').innerHTML=items.map(([name,cat,price],i)=>id==='all'||id===cat?`<button class="item" data-item="${i}" style="animation-delay:${id==='all'?i*32:0}ms"><div><img src="assets/item${i}.webp" alt=""><b aria-hidden="true">+</b></div><strong>${name}</strong><span>${money(price)}</span></button>`:'').join('')
}
filter('all');
function browse(id='all'){if(drawer.open)drawer.close();filter(id);q('#drop').scrollIntoView()}
function openAbout(){
 panel('О бренде',`<img class="about" src="assets/look0.webp" alt="Худи Blackletter"><h3>DEAD END / 001</h3><p>Первый дроп вырос из короткого маршрута по Бруклину. Заржавевшие знаки, теги на воротах и стикеры на перекрёстках перешли на плотный хлопок и выстиранный деним.</p><p>Поверни столб на главной, чтобы найти все категории. Кроссовки ищи на шнурках под указателем. Свою наклейку можно оставить прямо на знаке.</p><button class="yellow" data-shop>Смотреть дроп ${arrow}</button><small>Демо-магазин Flanders Dev. Одежда и цены вымышлены.</small>`)
}
function product(i){
 const [name,cat,price,desc]=items[i],sizeList=sizes(i);
 panel(names[cat],`<img src="assets/item${i}.webp" alt="${name}"><div class="row"><h3>${name}</h3><strong>${money(price)}</strong></div><p>${desc}</p><b>${cat==='shoes'?'Размер EU':'Размер'}</b><div id="sizes" class="${cat==='shoes'?'shoe-sizes':''}">${sizeList.map(s=>`<button aria-pressed="false">${s}</button>`).join('')}</div>
 ${cat==='caps'?'':`<details><summary>Как выбрать размер</summary><small>${cat==='shoes'?'Измерь стопу от пятки до самого длинного пальца. Длина стопы в см для каждого размера EU: 37 — 23,5 · 38 — 24 · 39 — 24,5 · 40 — 25,5 · 41 — 26 · 42 — 26,5 · 43 — 27,5 · 44 — 28 · 45 — 28,5. Если между размерами, выбирай больший.':cat==='pants'?'Обхват талии, см. 28 — 71, 30 — 76, 32 — 81, 34 — 86, 36 — 91.':'Обхват груди, см. S — 86–92, M — 93–99, L — 100–106, XL — 107–114. Свободная посадка уже учтена.'}</small></details>`}
 <button class="yellow" disabled id="add">Выбери размер ${arrow}</button>`);
 let selected;
 const add=q('#add');
 all('#sizes button').forEach(b=>b.onclick=()=>{
  selected=b.textContent;all('#sizes button').forEach(a=>a.setAttribute('aria-pressed',a===b));add.disabled=false;add.innerHTML='В корзину '+arrow;
 });
 if(sizeList.length===1)q('#sizes button').click();
 add.onclick=()=>{
  const existing=cart.find(x=>x.i===i&&x.s===selected);
  if(existing)existing.n++;else cart.push({i,s:selected,n:1});
  fx('slap');sync();bag()
 }
}
function sync(){q('#count').textContent=cart.reduce((n,x)=>n+x.n,0);save('cart',cart)}
sync();
const total=()=>cart.reduce((sum,o)=>sum+items[o.i][2]*o.n,0);
function bag(){
 if(!cart.length){panel('Корзина',`<h3>Пока пусто</h3><p>Загляни в первый дроп.</p><button class="yellow" data-shop>К вещам ${arrow}</button>`);return}
 panel('Корзина',cart.map(({i,s,n},j)=>`<div class="cartitem"><img src="assets/item${i}.webp" alt=""><div><b>${items[i][0]}</b>${s}<div class="qty"><button data-diff="-1" data-row="${j}" aria-label="Уменьшить">−</button>${n}<button data-row="${j}" data-diff="1" aria-label="Увеличить">+</button></div></div><strong>${money(items[i][2]*n)}<button data-remove="${j}">Убрать</button></strong></div>`).join('')+`${bonus?'<p>★ Секретный стикерпак в подарок</p>':''}<div class="row"><h3>Итого</h3><strong>${money(total())}</strong></div><button id="order" class="yellow">Оформить заказ ${arrow}</button><button class="text" data-shop>Продолжить покупки</button>`);
 q('#order').onclick=checkout;
}
function checkout(){
 panel('Оформление',`<h3>Тестовый заказ</h3><p>Для демонстрации. Можно указать вымышленные данные. Они не отправляются и не сохраняются. Оплаты нет.</p><form><label>Имя<input name="customer" required maxlength="45" autocomplete="off" placeholder="Александр" pattern=".*\\S.*"></label><label>Почта<input type="email" required name="email" placeholder="name@example.com" autocomplete="off"></label><label>Доставка<select><option>Пункт выдачи · 0 ₽</option><option>Курьер · 390 ₽</option></select></label><div class="row"><b>Итого</b><strong id="sum">${money(total())}</strong></div><button class="yellow">Подтвердить демо-заказ ${arrow}</button></form><button class="text" id="return">В корзину</button>`);
 q('#return').onclick=bag;
 q('select').onchange=e=>q('#sum').textContent=money(total()+390*e.target.selectedIndex);
 q('form').onsubmit=e=>{e.preventDefault();cart=[];sync();panel('Готово',`<h3>Демо-заказ оформлен</h3><p>Деньги не списаны. Доставка не производится.</p><button data-shop class="yellow">К дропу ${arrow}</button>`)}
}
q('#bagBtn').onclick=bag;
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 const d=b.dataset;
 if(d.cat)filter(d.cat);
 if(d.item!==undefined)product(+d.item);
 if(d.about!==undefined)openAbout();
 if(d.shop!==undefined||b.getAttribute('href')==='#drop'){e.preventDefault();browse()}
 if(d.diff||d.remove!==undefined){
 const j=+(d.row??d.remove);
 if(d.remove!==undefined||(cart[j].n+=+d.diff)<=0)cart.splice(j,1);
 sync();bag();
 }
});
function reward(){bonus=true;save('bonus',true);panel('Секрет найден',`<img style="width:110px;margin:auto;background:none" src="assets/smile.svg" alt=""><h3>Зелёный свет</h3><p>Ты открыл секретный стикерпак. Он появится в корзине при добавлении любой вещи.</p><button class="yellow" data-shop>В магазин ${arrow}</button>`)}
return {save,read,browse,openAbout,reward,notify,fx};
})();
