const $=s=>document.querySelector(s), modal=$('dialog'), form=$('#request'), fields=form.elements
let products=[],cart={},token=crypto.randomUUID()
const money=n=>n/100+' ₽'
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');observer.unobserve(e.target)}}))
document.querySelectorAll('.pair article').forEach(el=>observer.observe(el))
function step(p){const n=cart[p.id]||0;return n?'<div class="step"><button aria-label="Уменьшить — '+p.name+'" data-minus="'+p.id+'">−</button>'+n+'<button aria-label="Увеличить — '+p.name+'" data-plus="'+p.id+'">+</button></div>':'<button data-plus="'+p.id+'">В заявку ＋</button>'}
function update(){let total=0,count=0,html='';for(const p of products){const n=cart[p.id];if(!n)continue;total+=p.price*n;count+=n;html+='<div class="row"><div>'+p.name+'<br>'+money(p.price*n)+'</div>'+step(p)+'</div>'}$('#num').textContent=count;$('#bag').setAttribute('aria-label','Моя заявка, количество изделий '+count);$('#lines').innerHTML=count?html+'<strong>Итого за изделия ≈ '+money(total)+'</strong>':'<p>Пока ничего не выбрано.</p><a class="primary" href="#menu">Перейти в меню</a>';form.hidden=!count}
document.addEventListener('click',e=>{const b=e.target.closest('[data-minus],[data-plus]');if(!b)return;const id=Number(b.dataset.plus??b.dataset.minus),d=b.hasAttribute('data-plus')?1:-1;cart[id]=Math.min(20,Math.max(0,(cart[id]||0)+d));const slot=$('#slot'+id);if(slot)slot.innerHTML=step(products.find(product=>product.id===id));update()})
$('#bag').onclick=()=>{update();modal.showModal()};$('#close').onclick=()=>modal.close();$('#lines').onclick=e=>{if(e.target.closest('a'))modal.close()}
function syncDelivery() {
 const delivery = fields.method.value === 'Доставка'
 fields.address.required = delivery
 fields.address.disabled = !delivery
 $('#destination').hidden = !delivery
}
$('#order-online').addEventListener('click', event => {
 if (!Object.values(cart).some(count => count > 0)) return
 event.preventDefault()
 update()
 modal.showModal()
})
const preorder = $('#preorder-dialog')
if (preorder) {
 const kind = $('#preorder-kind')
 const flavor = $('#preorder-flavor')
 const weight = $('#preorder-weight')
 const when = $('#preorder-when')
 const options = {
  pie: {
   label: 'Начинка',
   flavors: ['Яблоко с клюквой', 'Ягодная', 'Яблоко — уточнить', 'Клюква с корицей — уточнить', 'Другая начинка — уточнить'],
   weights: ['500 г', '1 кг']
  },
  cake: {
   label: 'Вид торта',
   flavors: ['Медовик', 'Сметанный', 'Прага', 'Панчо', 'Красный бархат — уточнить'],
   weights: ['Около 1 кг', 'Другой вес — уточнить']
  }
 }
 const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Moscow'
 })
 function updatePreorderSummary() {
  const request = [kind.selectedOptions[0].text, flavor.value, weight.value]
  if (when.value) request.push(dateFormat.format(new Date(when.value + ':00+03:00')) + ' МСК')
  const estimate = kind.value === 'pie' && flavor.selectedIndex === 0
   ? ' По телефону называли ' + (weight.selectedIndex === 0 ? '400 ₽' : '850 ₽') + '. Уточните актуальную цену.'
   : ''
  $('#preorder-summary').textContent = request.join(' · ') + '.' + estimate
 }
 function updatePreorderOptions() {
  const group = options[kind.value]
  $('#preorder-flavor-label').textContent = group.label
  flavor.replaceChildren(...group.flavors.map(name => new Option(name)))
  weight.replaceChildren(...group.weights.map(size => new Option(size)))
  updatePreorderSummary()
 }
 kind.addEventListener('change', updatePreorderOptions)
 flavor.addEventListener('change', updatePreorderSummary)
 weight.addEventListener('change', updatePreorderSummary)
 when.addEventListener('input', updatePreorderSummary)
 $('#order-for-date').addEventListener('click', event => {
  event.preventDefault()
  preorder.showModal()
  kind.focus()
 })
 updatePreorderOptions()
} else {
 $('#order-for-date').addEventListener('click', event => {
  if (!Object.values(cart).some(count => count > 0)) {
   filter(0)
   return
  }
  event.preventDefault()
  update()
  modal.showModal()
  fields.when.focus()
 })
}
fields.method.onchange = syncDelivery
window.addEventListener('pageshow', syncDelivery)
syncDelivery()
form.onsubmit=e=>{e.preventDefault();const items=products.filter(p=>cart[p.id]).map(p=>({name:p.name,count:cart[p.id],price:p.price}));const record={id:Date.now(),items,total:items.reduce((s,p)=>s+p.price*p.count,0),method:fields.method.value,...(fields.method.value==='Доставка'?{address:fields.address.value}:{}),when:fields.when.value,phone:fields.phone.value,comment:fields.comment.value,saved:new Date().toISOString()};const old=JSON.parse(localStorage.getItem('vkus-demo-requests')||'[]');old.push(record);localStorage.setItem('vkus-demo-requests',JSON.stringify(old));cart={};form.reset();fields.method.onchange();update();products.forEach(p=>{const el=$('#slot'+p.id);if(el)el.innerHTML=step(p)});$('#lines').innerHTML='<h3>Демо-заявка сохранена в вашем браузере</h3><p>Пекарня её не получит. Это макет формы для показа. Данные не покидают устройство.</p>';if(!modal.open)modal.showModal()}
function filter(category) {
 document.querySelectorAll('#filters button').forEach((button, index) => {
  button.setAttribute('aria-pressed', index === category)
 })
 const visible = products.filter(product => !category || (category === 4 ? product.pie : product.category === category))
 $('#grid').innerHTML = visible.map((product, index) => `
  <article style="--delay:${index % 3 * 70}ms">
   <div class="photo"><img src="${product.photo}" alt="${product.name}" loading="lazy"></div>
   <h3>${product.name}</h3>
   ${product.weight ? '<p class="product-weight">'+product.weight+'</p>' : ''}
   <div class="row"><strong>${money(product.price)}</strong><div id="slot${product.id}">${step(product)}</div></div>
  </article>
 `).join('')
 document.querySelectorAll('#grid article').forEach(article => observer.observe(article))
}

products = [
  {
    "id": 0,
    "name": "Пшеничный хлеб",
    "price": 4000,
    "category": 1,
    "photo": "https://avatars.mds.yandex.net/get-sprav-products/2757887/2a00000170824a7b20ca6c46970bb81b64b5/M_height",
    "active": true
  },
  {
    "id": 6,
    "name": "Деревенский на опаре",
    "price": 4500,
    "category": 1,
    "photo": "https://avatars.mds.yandex.net/get-sprav-products/2760763/2a0000017082485272eef7a74c25333908bc/M_height",
    "active": true
  },
  {
    "id": 7,
    "name": "Батон нарезной",
    "price": 4500,
    "category": 1,
    "photo": "https://avatars.mds.yandex.net/get-sprav-products/2808945/2a000001707c780d1b22c2f4854e405359fb/M_height",
    "active": true
  },
  {
    "id": 1,
    "name": "Круассан с вишней",
    "price": 7000,
    "category": 2,
    "photo": "https://avatars.mds.yandex.net/get-sprav-products/2791887/2a000001708268b75768a390bef821bea637/M_height",
    "active": true
  },
  {
    "id": 2,
    "name": "Большие постные пироги",
    "pie": true,
    "price": 19000,
    "category": 3,
    "photo": "https://avatars.mds.yandex.net/get-sprav-products/2733259/2a00000170f6c07616eb79cb78c3fbbca806/M_height",
    "active": true,
    "weight": "от 500 г"
  },
  {
    "id": 3,
    "name": "Бородинский хлеб",
    "price": 5500,
    "category": 1,
    "photo": "https://avatars.mds.yandex.net/get-sprav-products/2757887/2a0000017082495c632c8e4294c52814b423/M_height",
    "active": true
  },
  {
    "id": 4,
    "name": "Сочень",
    "price": 6000,
    "category": 2,
    "photo": "https://avatars.mds.yandex.net/get-sprav-products/2760763/2a00000170826738daa3f7e9c187479fbb90/M_height",
    "active": true
  },
  {
    "id": 5,
    "name": "Элеш с курицей",
    "price": 8000,
    "category": 3,
    "photo": "https://avatars.mds.yandex.net/get-sprav-products/2808945/2a00000170826a2870e9ba54d832c26f4cac/M_height",
    "active": true
  }
]
;['Всё','Хлеб','Выпечка','Сытное','Пироги'].forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>filter(i);$('#filters').append(b)});filter(0);update()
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

