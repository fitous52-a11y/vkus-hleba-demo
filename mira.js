(() => {
 const button = document.createElement('button')
 button.className = 'primary mira-launch'
 button.type = 'button'
 const avatar = document.createElement('img')
 avatar.className = 'mira-avatar'
 avatar.src = 'assets/mira-avatar-cafe.jpg'
 avatar.alt = ''
 avatar.width = 44
 avatar.height = 44
 button.append(avatar, document.createTextNode('Консультант'))
 button.setAttribute('aria-haspopup', 'dialog')

 const dialog = document.createElement('dialog')
 dialog.id = 'mira-dialog'
 dialog.setAttribute('aria-labelledby', 'mira-title')
 dialog.innerHTML = `
  <div class="mira-heading">
   <div class="mira-identity">
    <img class="mira-avatar" src="assets/mira-avatar-cafe.jpg" alt="" width="44" height="44">
    <h2 id="mira-title">Мира</h2>
   </div>
   <button type="button" class="dialog-close" aria-label="Закрыть чат">×</button>
  </div>
  <div class="mira-thread" role="log" aria-label="Переписка" aria-live="polite"></div>
  <div class="mira-suggestions" aria-label="Примеры вопросов">
   <button type="button">Какие есть пироги?</button>
   <button type="button">Сколько стоит бородинский?</button>
  </div>
  <form>
   <label for="mira-input">Ваш вопрос</label>
   <input id="mira-input" placeholder="Например, сколько стоит медовик?" maxlength="2000" required>
   <button type="submit" class="primary">Отправить</button>
  </form>
 `
 document.body.append(dialog)
 const narrowScreen = window.matchMedia('(max-width: 760px)')
 function positionLauncher() {
  if (narrowScreen.matches) document.querySelector('.intro').append(button)
  else document.body.insertBefore(button, dialog)
 }
 positionLauncher()
 narrowScreen.addEventListener('change', positionLauncher)
 const thread = dialog.querySelector('.mira-thread')
 const form = dialog.querySelector('form')
 const input = dialog.querySelector('#mira-input')
 const send = form.querySelector('button')
 const history = []
 const dev = ['localhost', '127.0.0.1'].includes(location.hostname)
 const endpoint = document.querySelector('meta[name="mira-api"]')?.content || (dev ? './api/chat' : null)
 const local = globalThis.createMiraCatalog(globalThis.bakeryCatalog)
 let pending = false

 function append(text, type) {
  const message = document.createElement('p')
  message.className = 'mira-message mira-' + type
  message.textContent = text
  thread.append(message)
  thread.scrollTop = thread.scrollHeight
  return message
 }

 function addWrittenContact(message) {
  const link = document.createElement('a')
  link.className = 'mira-contact'
  link.href = 'sms:+79200506230?body=' + encodeURIComponent('Здравствуйте! Вопрос к пекарне «Вкус хлеба». ' + message)
  link.textContent = 'Написать SMS в пекарню'
  thread.append(link)
 }

 function cardFor(product) {
  const card = document.createElement('article')
  card.className = 'mira-card'
  if (typeof product.photo === 'string' && product.photo.startsWith('https://avatars.mds.yandex.net/')) {
   const img = document.createElement('img')
   img.src = product.photo
   img.alt = ''
   img.loading = 'lazy'
   card.append(img)
  }
  const details = document.createElement('div')
  const title = document.createElement('strong')
  title.textContent = product.name
  const price = document.createElement('p')
  price.textContent = product.detail
  const action = document.createElement('button')
  action.type = 'button'
  action.textContent = product.action === 'preorder' ? 'Выбрать к дате' : 'В меню'
  action.addEventListener('click', () => {
   dialog.close()
   if (product.action === 'preorder') {
    document.querySelector('#order-for-date').click()
    const category = document.querySelector('#preorder-kind')
    if (category && ['pie', 'cake'].includes(product.kind)) {
     category.value = product.kind
     category.dispatchEvent(new Event('change'))
     const flavor = document.querySelector('#preorder-flavor')
     if ([...flavor.options].some(option => option.value === product.target)) {
      flavor.value = product.target
      flavor.dispatchEvent(new Event('change'))
     }
    }
    return
   }
   window.vkusBread?.showCatalog()
   const item = document.getElementById('product-' + product.target)
   ;(item || document.querySelector('#menu')).scrollIntoView()
  })
  details.append(title, price, action)
  card.append(details)
  return card
 }

 append('Здравствуйте! Я Мира, ассистент пекарни «Вкус хлеба». Подскажу, что есть в меню и какую выпечку можно заказать к дате.', 'reply')
 button.addEventListener('click', () => { dialog.showModal(); input.focus() })
 dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close())
 dialog.querySelectorAll('.mira-suggestions button').forEach(example => {
  example.addEventListener('click', () => {
   input.value = example.textContent
   input.focus()
  })
 })

 form.addEventListener('submit', async event => {
  event.preventDefault()
  const message = input.value.trim()
  if (pending || !message) return
  pending = true
  send.disabled = true
  input.value = ''
  append(message, 'visitor')
  const wait = append('Мира готовит ответ…', 'reply')
  try {
   let data
   if (endpoint) {
    const response = await fetch(endpoint, {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ message, history: history.slice(-10) }),
     signal: AbortSignal.timeout(32000)
    })
    if (!response.ok) throw Error('Chat unavailable')
    data = await response.json()
   } else {
    data = local.respond(message, history)
   }
   if (typeof data.reply !== 'string') throw Error('Missing reply')
   wait.remove()
   const reply = append(data.reply, 'reply')
   history.push({ role: 'user', content: message }, { role: 'assistant', content: data.reply })
   if (history.length > 10) history.splice(0, history.length - 10)
   for (const product of (data.cards || []).slice(0, 3)) thread.append(cardFor(product))
   if (data.needsHelp) addWrittenContact(message)
   thread.scrollTop = reply.offsetTop
  } catch {
   wait.textContent = 'Чат сейчас недоступен. Можно повторить вопрос или написать в пекарню.'
   addWrittenContact(message)
   input.value = message
  } finally {
   pending = false
   send.disabled = false
   if (dialog.open) input.focus()
  }
 })
})()
