const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const shapes={
 shield:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6',
 search:'M17 10.5a6.8 6.8 0 1 1-13.6 0 6.8 6.8 0 1 1 13.6 0M15.5 15.5 21 21',
 down:'m6 9 6 6 6-6', x:'m6 6 12 12M6 18 18 6', plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 heart:'M20.8 5.7a5.4 5.4 0 0 0-7.7 0L12 6.9l-1.1-1.2a5.45 5.45 0 0 0-7.7 7.7L12 22l8.8-8.6a5.45 5.45 0 0 0 0-7.7Z',
 cart:'M2 3h3l2.4 12h11.5l2.6-8H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 menu:'M3 6h18M3 12h18M3 18h18',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 pc:'M6 2.5h12a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1ZM9 6h6M9 10h2M15 17h.1',
 gpu:'M2 4v15M2 6h20v11H2M6 17v2h9v-2M11 11.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M19 11.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM8 2v3M12 2v3M16 2v3M8 19v3M12 19v3M16 19v3M2 8h3M2 12h3M2 16h3M19 8h3M19 12h3M19 16h3',
 ram:'M2 6h20v10H2zM5 16v2h6v-2m3 0v2h5v-2M6 10v2m4-2v2m4-2v2m4-2v2',
 ssd:'M3 13 5 5h14l2 8v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 13h18M7 16h.1m3 0h.1',
 psu:'M13 2 4 14h7l-1 8 10-13h-8z',
 sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 sort:'M8 20V4m-4 4 4-4 4 4m4-4v16m-4-4 4 4 4-4',
 wrench:'M21 5a6 6 0 0 1-7.5 7.5l-8 8a2 2 0 0 1-3-3l8-8A6 6 0 0 1 18 2l-4 4 3 3z',
 pulse:'M2 12h5l3-9 4 18 3-9h5',truck:'M2 17V5h13v12H9m6-9h4l3 5v4h-1M2 17h2m5 1a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M21 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 check:'m4 12 5 5L20 6',warn:'M12 8v5m0 4h.01M12 2 1 21h22z',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7'
};
const svg=n=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[n]}"/></svg>`;
$$('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
const money=n=>n.toLocaleString('ru-RU')+' ₽', get=id=>products.find(p=>p.id===id);
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const embedded=typeof catalogPhotos==='undefined'?{}:catalogPhotos;
function imageSource(img){
 const name=typeof img==='number'?img+'.jpg':String(img??'').trim();
 if(/^https?:\/\//i.test(name))return name;
 const path=name.replaceAll('\\','/');
 const explicit=/^(?:\/|\.{1,2}\/|img\/)/.test(path);
 const relative=path.replace(/^(?:\.\/)?img\//,'');
 if(Object.hasOwn(embedded,relative))return embedded[relative];
 // Кодируем только имена папок и файлов, оставляя разделители пути.
 const encoded=path.split('/').map(segment=>encodeURIComponent(segment).replace(/%25([0-9a-f]{2})/ig,'%$1')).join('/');
 return explicit?encoded:'img/'+encoded
}
function photo(p){
 const builtIn=typeof p.img==='number';
 const url=imageSource(p.img);
 const tone=p.background==='dark'||(builtIn&&p.background!=='light')?'dark':'light';
 return `<img class="productImg ${tone}" src="${escapeText(url)}" alt="${escapeText(p.name)}" loading="lazy">`
}
document.addEventListener('error',e=>{
 const img=e.target;
 if(!img.matches?.('.productImg')||img.classList.contains('missing'))return;
 img.className='productImg missing';
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg('pc').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#979ba3'))
},true);
const read=key=>{try{const v=JSON.parse(sessionStorage.getItem('volt-'+key));return Array.isArray(v)?v:[]}catch{return []}};
const write=(key,val)=>{try{sessionStorage.setItem('volt-'+key,JSON.stringify(val))}catch{}};
const tg=String(shop.telegram||'').trim().replace(/^@/,'');
const chat=/^[a-zA-Z][a-zA-Z0-9_]{3,31}$/.test(tg)?'https://t.me/'+tg:'';
const categories=[3,2,4,5,6];
const options=cat=>products.filter(p=>p.cat===cat);
const firstPC=options(1)[0];
const activeIn=(id,cat)=>get(id)?.cat===cat;
const cheapest=(cat,test)=>options(cat).filter(test).sort((a,b)=>a.price-b.price)[0];
const ddr=p=>String(p||'').toUpperCase().match(/DDR[3456]/g)||[];
const compatible=(cpu,ram)=>ddr(cpu.spec[2]).includes(ddr(ram.spec[0])[0]);
function watts(value){
 const text=String(value??'').replace(/(\d)[\s\u00a0\u202f]+(?=\d{3}(?!\d))/g,'$1');
 const match=text.match(/(\d+)\s*(?:вт|w)(?![а-яa-z])/i)||text.match(/(\d+)/);
 const n=Number(match?.[1]);
 return n>0&&Number.isSafeInteger(n)?n:NaN
}
const sufficient=(gpu,psu)=>watts(psu.spec[0])>=watts(gpu.spec[2]);
function boardName(cpu,ram){
 return 'плата '+cpu.spec[0]+(compatible(cpu,ram)?' под '+ram.spec[0]:'')
}
function alternatives(ids){
 const [cpu,gpu,ram,,psu]=ids.map(get);
 const next=ids.slice();
 if(cpu&&(!ram||!compatible(cpu,ram))){
  const replacement=cheapest(4,x=>compatible(cpu,x));
  if(!replacement)return null;
  next[2]=replacement.id
 }
 if(gpu&&(!psu||!sufficient(gpu,psu))){
  const replacement=cheapest(6,x=>sufficient(gpu,x));
  if(!replacement)return null;
  next[4]=replacement.id
 }
 return next
}
function restoreChoice(saved){
 const ids=categories.map((c,i)=>activeIn(saved[i],c)?saved[i]:options(c)[0]?.id||null);
 // Для уже выбранной памяти и мощности БП ищем совместимые заменители снятых с продажи моделей.
 const [,,ram,,psu]=ids.map(get);
 if(!activeIn(saved[0],3)&&ram)ids[0]=options(3).find(x=>compatible(x,ram))?.id||ids[0];
 if(!activeIn(saved[1],2)&&psu)ids[1]=options(2).find(x=>sufficient(x,psu))?.id||ids[1];
 if(ids.some((id,i)=>id!==saved[i]))return alternatives(ids)||ids;
 return ids
}
function assemble(ids){
 if(ids.length!==5||!categories.every((cat,i)=>activeIn(ids[i],cat)))return null;
 const parts=ids.map(get),[cpu,gpu,ram,,psu]=parts,issues=[];
 if(!compatible(cpu,ram))issues.push('Для '+cpu.name+' нужна память '+cpu.spec[2]+'.');
 if(!Number.isFinite(watts(gpu.spec[2])))issues.push('Для '+gpu.name+' не указана требуемая мощность БП.');
 else if(!Number.isFinite(watts(psu.spec[0])))issues.push('Не удалось определить мощность блока питания '+psu.name+'.');
 else if(!sufficient(gpu,psu))issues.push('Для '+gpu.name+' рекомендуем БП от '+watts(gpu.spec[2])+' Вт.');
 return {
  id:'custom:'+ids.map(encodeURIComponent).join('/'),componentIds:ids.slice(),cat:1,name:'Моя сборка VOLT',
  img:firstPC?.img??null,background:firstPC?.background,
  parts:parts.map(p=>p.name+' · '+p.spec.slice(0,p.cat===4?2:1).join(' ')),
  price:parts.reduce((s,p)=>s+p.price,shop.base),issues
 }
}
function restoreCart(lines){
 const result=[];
 for(const line of lines){
  if(!line||typeof line.id!=='string'||!Number.isSafeInteger(line.qty)||line.qty<=0)continue;
  const ids=Array.isArray(line.componentIds)?line.componentIds:line.id.startsWith('custom-')&&line.parts?line.id.slice(7).split('-'):null;
  const p=ids?assemble(ids):get(line.id);
  if(!p||p.issues?.length)continue;
  result.push({...p,qty:line.qty})
 }
 return result
}
let cat=0,brands=[],lo='',hi='',term='',limit=8;
let likes=[...new Set(read('likes').filter(id=>get(id)))],basket=restoreCart(read('cart')),choice=restoreChoice(read('pc'));

const panel=$('#panel'), query=$('#query'), results=$('#results');
const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'');
const match=(p,q)=>q.toLowerCase().trim().split(/\s+/).every(t=>normalize([p.name,p.brand,groups[p.cat],labels[p.cat],...p.spec,/GeForce/i.test(p.name)?'NVIDIA':''].join(' ')).includes(normalize(t)));
const keywords=['','системный блок компьютер сборка','видеокарта gpu','процессор cpu','озу ram','ссд накопитель','бп psu'];
const filterList=(c,bs,l,h,q)=>products.filter(p=>(!c||p.cat===c)&&(!bs.length||bs.includes(p.brand))&&p.price>=Number(l)&&(h===''||p.price<=Number(h))&&(match(p,q)||normalize(q)&&normalize(keywords[p.cat]).includes(normalize(q))));
function counters(){
 $('#qty').textContent=basket.reduce((n,item)=>n+item.qty,0);
 $('#likeDot').hidden=!likes.length;
 $$('[data-do="like"]').forEach(b=>{let yes=likes.includes(b.dataset.id);b.classList.toggle('liked',yes);b.setAttribute('aria-pressed',yes);b.setAttribute('aria-label',yes?'Убрать из избранного':'В избранное')});
 write('cart',basket.map(({id,qty,componentIds})=>({id,qty,componentIds})));write('likes',likes);
}
const fav=p=>`<button data-do="like" class="fav iconBtn" data-id="${p.id}" aria-label="В избранное">${svg('heart')}</button>`;
const addBtn=p=>`<button class="buy" data-do="add" data-id="${p.id}" aria-label="Добавить в корзину ${p.name}">${svg('cart')}</button>`;
function card(p){
 return `<article class="card">${p.badge?`<span class="badge ${p.badge==='Новинка'?'fresh':''}">${p.badge}</span>`:''}${fav(p)}
 <button class="preview" data-do="info" data-id="${p.id}"><div class="pic">${photo(p)}</div><span class="muted">${labels[p.cat]}</span><h3>${p.name}</h3><span class="meta">${p.spec.slice(0,p.cat===1?2:3).join(' · ')}</span></button>
 <div class="priceRow"><strong>${money(p.price)}</strong>${addBtn(p)}</div></article>`
}
function render(){
 let list=filterList(cat,brands,lo,hi,term);
 const order=$('#sort').value;
 if(order==='cheap'||order==='expensive')list.sort((a,b)=>(a.price-b.price)*(order==='cheap'?1:-1));
 if(order==='new')list.reverse().sort((a,b)=>Number(b.badge==='Новинка')-Number(a.badge==='Новинка'));
 $('#tabs').innerHTML=groups.map((n,i)=>`<button class="tab" data-do="tab" data-id="${i}" aria-pressed="${i===cat}">${svg(icons[i])}${n}</button>`).join('');
 $('#count').textContent=list.length;
 const cnt=brands.length+Number(!!(lo||hi))+Number(!!cat);
 $('#active').hidden=!cnt;$('#active').textContent=cnt;
 $('#chips').innerHTML=[term?'«'+escapeText(term)+'»':'',[lo?'от '+money(+lo):'',hi?'до '+money(+hi):''].filter(Boolean).join(' '),...brands].map((x,i)=>x?`<button data-do="chip" data-id="${i}">${x}${svg('x')}</button>`:'').join('');
 $('#grid').innerHTML=list.slice(0,limit).map(card).join('')||empty('Ничего не найдено','Измените запрос или уберите часть фильтров.','Сбросить всё','reset');
 $('#more').hidden=list.length<=limit;counters();
}
function empty(title,body,btn='К каталогу',act='category'){
 return `<div class="empty"><h3>${title}</h3><p>${body}</p><button class="btn" data-do="${act}" data-id="0">${btn}</button></div>`
}
function popup(title,body,cls=''){
 closePop();panel.className=cls;panel.innerHTML=`<div class="dialogHead"><h2 id="modalTitle">${title}</h2><button class="iconBtn" aria-label="Закрыть" data-do="close">${svg('x')}</button></div>${body}`;
 if(!panel.open)panel.showModal();panel.scrollTop=0;counters();
}
function detail(p){
 if(!p)return;
 popup(p.name,`<div class="detail"><div class="photo">${photo(p)}${fav(p)}</div><div><span class="muted">${labels[p.cat]} · ${p.brand}</span><dl>${p.spec.map((x,i)=>`<div><dt>${fields[p.cat][i]}</dt><dd>${x}</dd></div>`).join('')}<div><dt>Гарантия</dt><dd>${escapeText(p.warranty||'Уточните у менеджера')}</dd></div></dl><div class="priceRow"><strong>${money(p.price)}</strong><button class="btn primary" data-do="add" data-id="${p.id}">${svg('cart')}В корзину</button></div></div></div>`,'large')
}
function filters(){
 popup('Фильтры',`<form id="filters"><label>Категория<select name="cat">${groups.map((x,i)=>`<option value="${i}" ${cat===i?'selected':''}>${x}</option>`).join('')}</select></label>
 <fieldset><legend>Цена, ₽</legend><div class="pair"><input name="lo" type="number" min="0" placeholder="От" aria-label="Минимальная цена" value="${lo}"><input type="number" min="0" name="hi" placeholder="До" aria-label="Максимальная цена" value="${hi}"></div></fieldset>
 <fieldset><legend>Бренд</legend><div id="brands"></div></fieldset><div class="pair"><button data-do="uncheck" class="btn" type="button">Сбросить</button><button class="btn primary" id="apply"></button></div></form>`,'drawer');
 let f=$('#filters'),all=()=>new FormData(f).getAll('brand');
 function fill(selected){
  $('#brands').innerHTML=[...new Set(products.filter(p=>!+f.cat.value||p.cat===+f.cat.value).map(p=>p.brand))].sort().map(x=>`<label><input name="brand" type="checkbox" value="${x}" ${selected.includes(x)?'checked':''}>${x}</label>`).join('')
 }
 function calc(){
  let l=f.lo.value,h=f.hi.value;
  f.hi.setCustomValidity(h!==''&&+h<+l?'Верхняя граница меньше нижней':'');
  $('#apply').textContent='Показать ('+filterList(+f.cat.value,all(),l,h,term).length+')'
 }
 fill(brands);calc();f.oninput=e=>{if(e.target===f.cat)fill(all());calc()};
 f.querySelector('[data-do="uncheck"]').onclick=()=>{f.cat.value='0';f.lo.value=f.hi.value='';fill([]);calc()};
 f.onsubmit=e=>{e.preventDefault();cat=+f.cat.value;lo=f.lo.value;hi=f.hi.value;brands=all();panel.close();refresh()}
}
function currentBuild(){return assemble(choice)}
function partInfo(p){return p.cat===3?p.spec[2]:p.spec.slice(0,p.cat===4?2:1).join(' · ')}
function builder(){
 $('#parts').innerHTML=categories.map((c,i)=>{
  const p=get(choice[i]);
  if(!p)return `<div class="part unavailable">${svg(icons[c])}<span>${labels[c]}<b>Нет в наличии</b></span></div>`;
  const opts=options(c).map(x=>`<option value="${escapeText(x.id)}" ${x.id===p.id?'selected':''}>${escapeText(x.name)} · ${partInfo(x)} — ${money(x.price)}</option>`).join('');
  return `<label class="part">${photo(p)}<span>${labels[c]}<select aria-label="${labels[c]}" data-index="${i}">${opts}</select><small>${partInfo(p)} — ${money(p.price)}</small></span></label>`
 }).join('');
 estimate()
}
function estimate(){
 write('pc',choice);
 const b=currentBuild();
 if(!b){
  const missing=categories.filter((c,i)=>!choice[i]).map(c=>labels[c].toLowerCase()).join(', ');
  $('#estimate').innerHTML=`<h3>Сборка пока недоступна</h3><p>Нет в наличии — ${missing}. Остальные детали можно посмотреть в каталоге.</p><button class="btn" data-do="category" data-id="0">В каталог</button>`;
  return
 }
 const bad=b.issues.length,fixable=bad&&alternatives(choice);
 const status=bad?b.issues.join('<br>')+(fixable?'<button data-do="fix">Подобрать замену</button>':'<p>Подходящей замены нет в наличии. Выберите другой процессор или видеокарту.</p>'):'Тип памяти и мощность БП подходят';
 $('#estimate').innerHTML=`<h3>Ваша сборка</h3><div class="summary"><span>Комплектующие</span><strong>${money(b.price-shop.base)}</strong></div><div class="summary"><span>Основа и сборка</span><strong>${money(shop.base)}</strong></div><p class="note">Корпус, ${escapeText(boardName(get(choice[0]),get(choice[2])))}, охлаждение, сборка и тесты.</p>
 <div class="status ${bad?'warn':''}">${svg(bad?'warn':'check')}<div>${status}</div></div>
 <div class="priceRow">Итого<strong>${money(b.price)}</strong></div>
 <button class="btn primary" data-do="build" ${bad?'disabled':''}>${svg('cart')}В корзину</button><button class="btn" data-do="request" ${bad?'disabled':''}>Оставить заявку</button>`;
}
$('#parts').onchange=e=>{
 const sel=e.target,p=get(sel.value);if(!p)return;
 choice[sel.dataset.index]=p.id;
 sel.closest('label').querySelector('img').outerHTML=photo(p);
 sel.nextElementSibling.textContent=partInfo(p)+' — '+money(p.price);estimate()
};
function fix(){
 const ids=alternatives(choice);if(ids){choice=ids;builder()}
}
function add(p){
 if(!p||p.issues?.length)return;
 const found=basket.find(x=>x.id===p.id);
 if(found)found.qty++;else basket.push({...p,qty:1});
 counters();
 if(panel.open&&panel.classList.contains('saved')){
  $('#savedMessage').textContent=p.name+' добавлен в корзину';
  $('#savedSum').textContent='Корзина · '+money(total(basket));
  return
 }
 panel.close();notice('Добавлено в корзину',true)
}

let timer;
function notice(message,link=false){
 let t=$('#toast');t.hidden=false;t.innerHTML=svg('check')+message+(link?'<button data-do="cart">Открыть</button>':'');
 clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3200)
}
const total=items=>items.reduce((s,p)=>s+p.price*p.qty,0);
function row(p,cart=false){
 return `<div class="mini">${photo(p)}<div class="rowtext">${p.parts?p.name:`<button data-do="info" data-id="${p.id}">${p.name}</button>`}
 ${p.parts?`<details><summary>Состав ПК</summary>${p.parts.join('<br>')}<br>Основа и сборка</details>`:''}
 <strong>${money(p.price*(p.qty||1))}</strong>${cart?`<div class="stepper"><button data-do="less" data-id="${p.id}" aria-label="Уменьшить">${svg('minus')}</button>${p.qty}<button data-do="plus" data-id="${p.id}" aria-label="Увеличить">${svg('plus')}</button></div>`:''}</div>
 ${cart?`<button data-do="delete" data-id="${p.id}" class="iconBtn" aria-label="Удалить из корзины">${svg('trash')}</button>`:fav(p)+addBtn(p)}</div>`
}
// Сохраняем состав и цены на момент оформления независимо от последующих изменений каталога.
const draftKey='volt-last-order-v1';
function loadDraft(){
 try{
  const d=JSON.parse(sessionStorage.getItem(draftKey));
  if(!d||!Array.isArray(d.items)||!d.items.length)return null;
  if(![d.person,d.contact,d.delivery,d.comment].every(v=>typeof v==='string'))return null;
  if(!d.items.every(p=>p&&typeof p.name==='string'&&Number.isFinite(p.price)&&p.price>=0&&
     Number.isSafeInteger(p.qty)&&p.qty>0&&(!p.parts||Array.isArray(p.parts)&&p.parts.every(s=>typeof s==='string'))))return null;
  return d
 }catch{return null}
}
let lastDraft=loadDraft(),draftStored=!!lastDraft;
function saveDraft(draft){
 lastDraft=draft;
 try{
  sessionStorage.setItem(draftKey,JSON.stringify(draft));
  draftStored=true
 }catch{draftStored=false}
}
function forgetDraft(){
 try{sessionStorage.removeItem(draftKey)}catch{
  if(draftStored){$('#draftHint').textContent='Браузер заблокировал удаление. Очистите данные сайта в настройках браузера.';return}
 }
 lastDraft=null;draftStored=false;cart()
}
function cart(){
 $('#toast').hidden=true;
 const lines=basket.length?`<div class="rows">${basket.map(p=>row(p,true)).join('')}</div><div class="sticky"><div class="priceRow">Итого<strong>${money(total(basket))}</strong></div><button class="btn primary" data-do="checkout">Оформить заказ</button><button class="continue" data-do="close">Продолжить покупки</button></div>`:empty('Корзина пока пуста','Добавьте готовый ПК или комплектующие.');
 popup('Корзина',(lastDraft?'<button class="btn" data-do="draft">Последняя заявка</button>':'')+lines,'drawer')
}
function favorites(){
 const saved=likes.map(get).filter(Boolean);
 const actions=`<div class="sticky savedFoot"><p class="note" role="status" id="savedMessage"></p><button class="btn primary" data-do="cart" id="savedSum">Корзина · ${money(total(basket))}</button></div>`;
 popup('Избранное',saved.length?saved.map(p=>row(p)).join('')+actions:empty('Здесь пока пусто','Нажмите на сердце в карточке товара.'),'drawer saved')
}
function parseContact(value){
 const s=value.trim();
 if(/^\+?\d{10,15}$/.test(s.replace(/[\s()-]/g,'')))return s;
 if(/^@?[A-Za-z][A-Za-z0-9_]{4,31}$/.test(s))return '@'+s.replace(/^@/,'');
 return ''
}
function orderText(items,name,contact,delivery,comment){
 const lines=items.map(p=>p.name+' × '+p.qty+' — '+money(p.price*p.qty)+(p.parts?'\n'+p.parts.join('\n')+'\nКорпус, плата, охлаждение и сборка':''));
 const text=['Заявка VOLT',name+' · '+contact,delivery,...lines,'Итого без доставки — '+money(total(items))];
 if(comment.trim())text.push('Комментарий: '+comment.trim());
 return text.join('\n')
}
function showDraft(){
 if(!lastDraft)return;
 const {items,person,contact,delivery,comment}=lastDraft;
 const text=orderText(items,person,contact,delivery,comment);
 const telegram=chat?`<a class="btn primary" href="${chat}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener noreferrer">Открыть Telegram</a>`:'';
 const hint=draftStored?'Заявка с контактами сохранена в этой вкладке. Открыть её снова можно в корзине.':'Браузер не смог сохранить заявку. Скопируйте текст перед закрытием страницы.';
 popup('Заявка готова',`<p>${chat?'Проверьте заказ и нажмите «Отправить» в чате @'+tg+'.':'Это пример заявки. Заказ никуда не отправлен.'}</p>
 <textarea id="draft" readonly aria-label="Текст заявки">${escapeText(text)}</textarea>
 ${telegram}<button class="btn" data-do="editDraft">Изменить</button><button class="btn" id="copy">Скопировать заявку</button>
 <p class="note" id="draftHint">${hint}</p><button class="continue" data-do="forgetDraft">Удалить сохранённую заявку</button>`,'drawer');
 $('#copy').onclick=async e=>{
  const t=$('#draft'),button=e.currentTarget;
  try{await navigator.clipboard.writeText(text);button.textContent='Скопировано'}
  catch{t.select();button.textContent=document.execCommand('copy')?'Скопировано':'Выделено для копирования'}
 }
}
function checkout(items,custom,editing=null){
 if(!items.length)return;
 const amount=money(total(items));
 popup(editing?'Изменить заявку':custom?'Заявка на сборку':'Оформление заказа',`<form id="order"><p>Демо магазина. Используйте тестовые данные.</p><div class="orderItems">${items.map(p=>`<div class="summary"><span>${escapeText(p.name)} × ${p.qty}</span><strong>${money(p.price*p.qty)}</strong></div>`).join('')}</div>
 <div class="priceRow">Итого без доставки<strong>${amount}</strong></div>
 <label>Имя<input required name="person" maxlength="60" value="Гость"></label>
 <label>Телефон или Telegram<input required name="contact" maxlength="48" autocomplete="off" value="@demo_user"></label>
 <label>Получение<select name="delivery"><option>Самовывоз</option><option>Доставка по России</option></select></label>
 <label>Комментарий <span class="note">(необязательно)</span><textarea rows="3" name="comment" maxlength="600" placeholder="Город доставки, цвет корпуса или удобное время для звонка"></textarea></label>
 <p class="note">${editing?'Если вы уже отправили заказ, сообщите мастеру об изменениях.':'Заявка с контактами сохранится в этой вкладке. Удалить её можно в корзине.'}</p>
 <button class="btn primary">${editing?'Сохранить изменения':'Сформировать заявку'}</button>
 <button type="button" class="continue" data-do="${editing?'draft':custom?'close':'cart'}">${editing?'Отменить изменения':custom?'Вернуться к сборке':'Вернуться в корзину'}</button></form>`,'drawer');
 const f=$('#order');
 if(editing){
  for(const key of ['person','contact','delivery','comment'])f.elements.namedItem(key).value=editing[key]
 }
 f.oninput=e=>e.target.setCustomValidity('');
 f.onsubmit=e=>{
  e.preventDefault();
  const person=f.person.value.trim(),contact=parseContact(f.contact.value);
  if(!person){f.person.setCustomValidity('Введите имя');return f.reportValidity()}
  if(!contact){f.contact.setCustomValidity('Укажите телефон с кодом страны или ник Telegram с @ либо без него');return f.reportValidity()}
  const lines=items.map(({name,qty,price,parts})=>({name,qty,price,parts:parts?.slice()}));
  saveDraft({items:lines,custom:!!custom,person,contact,delivery:f.delivery.value,comment:f.comment.value});
  if(!custom&&!editing){basket=[];counters()}
  showDraft()
 }
}

function closePop(){
 results.hidden=true;$('#cats').hidden=true;document.querySelector('[data-do="cats"]').setAttribute('aria-expanded','false');
 $('#searchBox').classList.remove('opened')
}
function suggest(){
 let q=query.value.trim();$('.clear').hidden=!q;results.hidden=!q;
 if(!q)return;
 let ps=filterList(0,[],'','',q);
 results.innerHTML=ps.slice(0,4).map(p=>`<button type="button" data-do="info" data-id="${p.id}">${photo(p)}<span>${p.name}</span><strong>${money(p.price)}</strong></button>`).join('')+`<button type="button" class="showAll" data-do="find">${ps.length?'Все результаты ('+ps.length+')':'Ничего не найдено. Измените запрос'}</button>`
}
function refresh(){
 limit=8;render();closePop();query.value=term;$('.clear').hidden=!term;
 $('#catalog').scrollIntoView();const a=$('#tabs [aria-pressed=true]');$('#tabs').scrollLeft=a.offsetLeft-12
}
function reset(c=0,q=''){
 panel.close();cat=c;lo=hi='';brands=[];term=q;refresh()
}
function search(){query.blur();reset(0,query.value.trim())}
query.oninput=suggest;query.onfocus=suggest;$('#searchBox').onsubmit=e=>{e.preventDefault();search()};
$('#sort').onchange=()=>{limit=8;render()};
document.onkeydown=e=>{
 if(panel.open)return;
 if(e.key==='Escape'){query.blur();closePop()}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,textarea,select')){e.preventDefault();$('#searchBox').classList.add('opened');query.focus()}
};
panel.onclick=e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]'),act=b?.dataset.do,id=b?.dataset.id;
 if(!e.target.closest('#searchBox')&&act!=='cats')closePop();
 if(e.target.closest('a[href^="#"]'))panel.close();
 if(!b)return;
 switch(act){
 case 'search':$('#searchBox').classList.add('opened');query.focus();suggest();break;
 case 'clear':query.value='';if(term){term='';refresh()}else{suggest();closePop()}break;
 case 'find':search();break;
 case 'close':panel.close();break;
 case 'cats':{let hidden=$('#cats').hidden;closePop();$('#cats').hidden=!hidden;b.setAttribute('aria-expanded',hidden);break}
 case 'menu':popup('Меню','<div class="links"><a href="#catalog">Каталог</a><a href="#builder">Конфигуратор</a><a href="#about">О нас</a>' + (visibleReviews.length?'<a href="#reviews">Отзывы</a>':'') + '<a href="#contacts">Контакты</a></div>','drawer');break;
 case 'tab':cat=+id;brands=[];refresh();break;
 case 'category':reset(+id);break;
 case 'reset':reset();break;
 case 'more':limit+=8;render();break;
 case 'filters':filters();break;
 case 'chip':if(+id===0)term='';else if(+id===1)lo=hi='';else brands.splice(+id-2,1);refresh();break;
 case 'info':detail(get(id));break;
 case 'like':likes=likes.includes(id)?likes.filter(x=>x!==id):[...likes,id];counters();if(panel.open&&panel.classList.contains('saved'))favorites();break;
 case 'likes':favorites();break;
 case 'add':add(get(id));break;
 case 'cart':cart();break;
 case 'delete':case 'plus':case 'less':{
 let pos=panel.scrollTop,item=basket.find(p=>p.id===id);item.qty+=act==='plus'?1:-1;
 if(!item.qty||act==='delete')basket=basket.filter(p=>p!==item);
 cart();panel.scrollTop=pos;break}
 case 'fix':fix();break;
 case 'build':if(currentBuild()?.issues.length===0)add(currentBuild());break;
 case 'request':if(currentBuild()?.issues.length===0)checkout([{...currentBuild(),qty:1}],true);break;
 case 'draft':showDraft();break;
 case 'editDraft':if(lastDraft)checkout(lastDraft.items,lastDraft.custom,lastDraft);break;
 case 'forgetDraft':
  popup('Удалить заявку?',`<p>Контакты и текст этой заявки будут удалены из браузера. Товары в корзине останутся.</p>
  <button class="btn primary" data-do="confirmForget">Удалить</button><button class="btn" data-do="draft">Отмена</button><p class="note" id="draftHint"></p>`,'drawer');
  break;
 case 'confirmForget':forgetDraft();break;
 case 'checkout':checkout(basket,false);break;
 }
});
$('#mark').innerHTML=$('.logo').outerHTML;
if(firstPC){
 const spot=$('.spot');
 spot.dataset.id=firstPC.id;spot.hidden=false;
 spot.setAttribute('aria-label','Посмотреть '+firstPC.name);
 $('#spotName').innerHTML=escapeText(firstPC.name)+' <strong>'+money(firstPC.price)+'</strong>'
}else{
 $('.actions [data-id="1"]').hidden=true;
}
$('#cats').innerHTML=groups.map((n,i)=>`<button data-do="category" data-id="${i}">${svg(icons[i])}${n}</button>`).join('');
const visibleReviews=reviews.filter(([id])=>activeIn(id,1));
$('#reviews').hidden=!visibleReviews.length;
$('#examples').innerHTML=visibleReviews.map(([id,n,t])=>{
 const p=get(id);
 return `<article><button data-do="info" data-id="${p.id}">${photo(p)}<span>${escapeText(p.name)}<strong>${money(p.price)}</strong></span></button><blockquote>«${escapeText(t)}»</blockquote><div class="review">${escapeText(n)} <span aria-label="5 из 5">★★★★★</span></div></article>`
}).join('');
$('#contact').innerHTML='<a href="../volt-project.html">К описанию проекта VOLT</a>';
$('#address').textContent=shop.address;$('#hours').textContent=shop.hours;
render();builder();

