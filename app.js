const photos=['sourdough','croissant','apple-pie','rye','cinnamon-roll','cabbage-pie']
const $=s=>document.querySelector(s), modal=$('dialog'), form=$('#request'), fields=form.elements
let products=[],cart={},token=crypto.randomUUID()
const money=n=>n/100+' ₽'
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');observer.unobserve(e.target)}}))
document.querySelectorAll('.pair article').forEach(el=>observer.observe(el))
function step(p){const n=cart[p.id]||0;return n?'<div class="step"><button aria-label="Уменьшить — '+p.name+'" data-minus="'+p.id+'">−</button>'+n+'<button aria-label="Увеличить — '+p.name+'" data-plus="'+p.id+'">+</button></div>':'<button data-plus="'+p.id+'">В заявку ＋</button>'}
function update(){let total=0,count=0,html='';for(const p of products){const n=cart[p.id];if(!n)continue;total+=p.price*n;count+=n;html+='<div class="row"><div>'+p.name+'<br>'+money(p.price*n)+'</div>'+step(p)+'</div>'}$('#num').textContent=count;$('#bag').setAttribute('aria-label','Моя заявка, количество изделий '+count);$('#lines').innerHTML=count?html+'<strong>Итого за изделия ≈ '+money(total)+'</strong>':'<p>Пока ничего не выбрано.</p><a class="primary" href="#menu">Перейти в меню</a>';form.hidden=!count}
document.addEventListener('click',e=>{const b=e.target.closest('[data-minus],[data-plus]');if(!b)return;const id=Number(b.dataset.plus??b.dataset.minus),d=b.hasAttribute('data-plus')?1:-1;cart[id]=Math.min(20,Math.max(0,(cart[id]||0)+d));const slot=$('#slot'+id);if(slot)slot.innerHTML=step(products[id]);update()})
$('#bag').onclick=()=>{update();modal.showModal()};$('#close').onclick=()=>modal.close();$('#lines').onclick=e=>{if(e.target.closest('a'))modal.close()}
function syncDelivery() {
 const delivery = fields.method.value === 'Доставка'
 fields.address.required = delivery
 fields.address.disabled = !delivery
 $('#destination').hidden = !delivery
}
fields.method.onchange = syncDelivery
window.addEventListener('pageshow', syncDelivery)
syncDelivery()
form.onsubmit=e=>{e.preventDefault();const items=products.filter(p=>cart[p.id]).map(p=>({name:p.name,count:cart[p.id],price:p.price}));const record={id:Date.now(),items,total:items.reduce((s,p)=>s+p.price*p.count,0),method:fields.method.value,...(fields.method.value==='Доставка'?{address:fields.address.value}:{}),when:fields.when.value,phone:fields.phone.value,comment:fields.comment.value,saved:new Date().toISOString()};const old=JSON.parse(localStorage.getItem('vkus-demo-requests')||'[]');old.push(record);localStorage.setItem('vkus-demo-requests',JSON.stringify(old));cart={};form.reset();fields.method.onchange();update();products.forEach(p=>{const el=$('#slot'+p.id);if(el)el.innerHTML=step(p)});$('#lines').innerHTML='<h3>Демо-заявка сохранена в вашем браузере</h3><p>Пекарня её не получит. Это макет формы для показа. Данные не покидают устройство.</p>';if(!modal.open)modal.showModal()}
function filter(k){document.querySelectorAll('#filters button').forEach((el,i)=>el.setAttribute('aria-pressed',i===k));$('#grid').innerHTML=products.filter(p=>!k||p.id%3===k-1).map((p,i)=>'<article style="--delay:'+i%3*70+'ms"><div class="photo"><img src="assets/'+photos[p.id]+'.jpg?v=2" alt="'+p.name+'" loading="lazy"></div><h3>'+p.name+'</h3>'+p.g+' г · По заявке<details><summary>Состав и аллергены</summary>'+p.ingredients+'.<br>Аллергены — '+p.allergens+'.</details><div class="row"><strong>'+money(p.price)+'</strong><div id="slot'+p.id+'">'+step(p)+'</div></div></article>').join('');document.querySelectorAll('#grid article').forEach(el=>observer.observe(el))}
products=[['Пшеничный на закваске',450,185,'Мука пшеничная, вода, закваска, соль','глютен'],['Круассан сливочный',85,145,'Мука, молоко, сливочное масло, сахар, яйцо, дрожжи, соль','глютен, молоко, яйцо'],['Пирог с яблоками',800,690,'Мука, молоко, сливочное масло, яйцо, яблоки, корица','глютен, молоко, яйцо'],['Бородинский',400,155,'Ржаная и пшеничная мука, вода, солод, соль, закваска, кориандр','глютен'],['Булочка с корицей',120,130,'Мука, молоко, масло, яйцо, корица, сахарная пудра','глютен, молоко, яйцо'],['Пирожок с капустой',100,85,'Мука, молоко, яйцо, капуста, лук','глютен, молоко, яйцо']].map(([name,g,r,ingredients,allergens],id)=>({name,g,price:r*100,ingredients,allergens,id,active:true}))
;['Всё','Хлеб','Выпечка','Пироги'].forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>filter(i);$('#filters').append(b)});filter(0);update()
window.vkusBread={
 getProducts:()=>products.slice(),
 addItems(entries){
  if(!Array.isArray(entries)||!entries.length)return false
  const selected=entries.map(entry=>({product:products.find(p=>p.id===Number(entry.id)),count:Number(entry.count)}))
  if(selected.some(({product,count})=>!product?.active||!Number.isInteger(count)||count<1))return false
  selected.forEach(({product,count})=>{cart[product.id]=Math.min(20,(cart[product.id]||0)+count)})
  filter(0);update();modal.showModal();return true
 }
}

