(()=>{
const quizData={
 bread:{title:'Какой хлеб вам подойдёт?',questions:[['С чем вы чаще едите хлеб?',['С супом','Для бутербродов','Сам по себе']],['Какой мякиш вам нравится?',['Воздушный','Плотный','С хрустящей корочкой']],['Какой вкус ближе?',['Мягкий','Насыщенный','С лёгкой кислинкой']]]},
 storage:{title:'Как сохранить хлеб свежим?',questions:[['Что нужно сохранить?',['Буханку хлеба','Батон','Сдобную выпечку']],['Когда планируете съесть?',['Сегодня','Завтра','Через несколько дней']],['Изделие целое или уже нарезанное?',['Нарезанное','Целое']]]},
 taste:{title:'Ваш хлебный вкус',questions:[['Какую корочку выбираете?',['Тонкую','Хрустящую','Румяную и плотную']],['Какой мякиш нравится?',['Нежный','Упругий','Плотный']],['Какой вкус ближе?',['Сливочная мягкость','Зерновая насыщенность','Лёгкая кислинка закваски']]]},
 basket:{title:'Сколько хлеба взять домой?',questions:[['На сколько человек покупаете?',['1–2','3–4','5 и больше']],['На сколько дней хотите запастись?',['На один день','На пару дней','На несколько дней']],['Для чего в основном нужен хлеб?',['К завтраку','К основным блюдам','Для бутербродов']],['Добавить выпечку?',['Да','Нет']]]}
}
const quizDialog=document.querySelector('#quiz-dialog'),quizContent=document.querySelector('#quiz-content')
let currentQuiz='',currentStep=0,quizAnswers=[],products=[]
const escapeText=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
const productBy=(pattern,fallback=0)=>products.find(p=>pattern.test(p.name))||products[fallback]
function recommendation(){
 const a=quizAnswers
 if(currentQuiz==='bread')return a[0]===0?productBy(/ржан|бородин/i):a[1]===2||a[2]===2?productBy(/закваск/i):productBy(/пшенич/i)
 if(currentQuiz==='taste')return a[2]===0?productBy(/круассан/i):a[2]===1?productBy(/ржан|бородин|зерн/i):productBy(/закваск/i)
 if(currentQuiz==='storage')return productBy(a[0]===2?/круассан|пирог|булоч|пирож/i:/хлеб|батон/i)
 return productBy(/хлеб|батон/i)
}
function basketPlan(){
 const people=[2,4,5][quizAnswers[0]||0],days=[1,2,3][quizAnswers[1]||0]
 const bread=productBy(quizAnswers[2]===0?/пшенич|булоч|круассан/i:quizAnswers[2]===2?/хлеб|батон/i:/хлеб|ржан|бородин/i)
 const count=Math.max(1,Math.ceil(people*days/3)),items=bread?[{id:bread.id,count}]:[]
 const pastry=quizAnswers[3]===0&&products.find(p=>/круассан|пирог|булоч|пирож/i.test(p.name)&&p.id!==bread?.id)
 if(pastry)items.push({id:pastry.id,count:Math.max(1,Math.ceil(people/3))})
 const total=items.reduce((sum,item)=>sum+(products.find(p=>p.id===item.id)?.price||0)*item.count,0)
 return {people,days,bread,count,items,total}
}
function quizResult(){
 const a=quizAnswers,product=recommendation()
 if(currentQuiz==='storage'){
  if(a[1]===2)return 'Если хлеб понадобится через несколько дней, нарежьте его при необходимости, плотно упакуйте и заморозьте. Размораживайте нужное количество. Для ближайшего времени храните изделие в сухом чистом месте.'
  return a[2]===1?'Целый хлеб обычно дольше сохраняет мягкость. Держите его в чистой сухой хлебнице или подходящем пакете, следуя совету пекаря для конкретного изделия.':'Нарезанный хлеб удобно убрать в чистую сухую упаковку или хлебницу. Берите ломтики сухими руками и закрывайте упаковку после использования.'
 }
 if(currentQuiz==='basket'){
  const plan=basketPlan()
  return {text:`Для ${plan.people} ${plan.people===2?'человек':'человек'} примерно на ${plan.days} ${plan.days===1?'день':'дня'} можно начать с ${plan.count} ${plan.count===1?'буханки':'буханок'}${plan.bread?' «'+plan.bread.name+'»':''}.${plan.items.length>1?' Добавили к расчёту выпечку.':''} Ориентировочная сумма по демо-ценам — ${Math.round(plan.total/100)} ₽. Это рекомендация, количество можно поменять в заявке.`,product:plan.bread,items:plan.items}
 }
 if(!product)return 'Посмотрите актуальное меню и выберите изделие по своему вкусу.'
 if(currentQuiz==='taste')return {text:['Ваш профиль — нежный мякиш и мягкий вкус. Попробуйте сливочную выпечку.','Вам близки насыщенные зерновые вкусы. Посмотрите хлеб с плотным мякишем.','Ваш профиль — любитель выразительной корочки и заквасочного вкуса.'][a[2]],product}
 const text=a[0]===0?`К супу подойдёт хлеб с более плотным, выразительным вкусом. Попробуйте «${product.name}».`:a[2]===2?`Вам может понравиться выразительная корочка и лёгкая кислинка. Попробуйте «${product.name}».`:`Начните с «${product.name}» — он подходит к вашим предпочтениям.`
 return {text,product}
}
function showQuizStep(){
 const quiz=quizData[currentQuiz]
 if(currentStep>=quiz.questions.length){
  const result=quizResult(),detail=typeof result==='string'?result:result.text,product=typeof result==='string'?null:result.product
  const basketItems=typeof result==='string'?null:result.items
  quizContent.innerHTML=`<div class="eyebrow">Готово</div><h2 id="quiz-title">${escapeText(quiz.title)}</h2><p class="quiz-result">${escapeText(detail)}</p><div class="quiz-result-actions">${product?`<button class="primary" id="quiz-add">Добавить рекомендацию в заявку</button>`:'<a class="primary" href="#menu">Перейти в меню <span>↓</span></a>'}<button type="button" class="quiz-again" id="quiz-again">Пройти ещё раз</button></div>`
  const add=quizContent.querySelector('#quiz-add')
  if(add)add.onclick=()=>{quizDialog.close();window.vkusBread?.addItems(basketItems||[{id:product.id,count:1}])}
  quizContent.querySelector('#quiz-again').onclick=()=>{currentStep=0;quizAnswers=[];showQuizStep()}
  quizContent.querySelector('a')?.addEventListener('click',()=>quizDialog.close())
  return
 }
 const [question,answers]=quiz.questions[currentStep]
 quizContent.innerHTML=`<div class="eyebrow">Вопрос ${currentStep+1} из ${quiz.questions.length}</div><h2 id="quiz-title">${escapeText(quiz.title)}</h2><p class="quiz-question">${escapeText(question)}</p><div class="quiz-answers">${answers.map((answer,i)=>`<button type="button" data-answer="${i}">${escapeText(answer)}</button>`).join('')}</div><div class="quiz-progress" role="progressbar" aria-label="Прогресс квиза" aria-valuemin="0" aria-valuemax="${quiz.questions.length}" aria-valuenow="${currentStep+1}"><span style="width:${Math.round((currentStep+1)/quiz.questions.length*100)}%"></span></div>`
 quizContent.querySelectorAll('[data-answer]').forEach(button=>button.onclick=()=>{quizAnswers.push(Number(button.dataset.answer));currentStep++;showQuizStep()})
}
document.querySelectorAll('[data-quiz]').forEach(button=>button.addEventListener('click',()=>{currentQuiz=button.dataset.quiz;currentStep=0;quizAnswers=[];showQuizStep();quizDialog.showModal()}))
document.querySelector('#quiz-close').onclick=()=>quizDialog.close()
quizDialog.addEventListener('click',event=>{if(event.target===quizDialog)quizDialog.close()})
function setQuizProducts(items){
 products=items||[]
 const select=document.querySelector('#energy-product');select.replaceChildren()
 products.forEach(product=>{const option=document.createElement('option');option.value=product.id;option.textContent=product.name;select.append(option)})
}
document.addEventListener('bakery:products',event=>setQuizProducts(event.detail))
if(window.vkusBread)setQuizProducts(window.vkusBread.getProducts())
const kcalFor=product=>/круассан/i.test(product.name)?406:/пирог/i.test(product.name)?280:/бородин|ржан/i.test(product.name)?210:/булоч/i.test(product.name)?380:/пирож/i.test(product.name)?250:250
document.querySelector('#energy-form').addEventListener('submit',event=>{
 event.preventDefault()
 const product=products.find(item=>item.id===Number(document.querySelector('#energy-product').value)),grams=Number(document.querySelector('#energy-grams').value)
 document.querySelector('#energy-result').textContent=product&&grams>0?`В порции примерно ${Math.round(kcalFor(product)*grams/100)} ккал`:'Выберите изделие из меню.'
})
})();
