globalThis.createMiraCatalog = function createMiraCatalog(catalog) {
 const items = [
   ...catalog.products.filter(p => p.active).map(p => ({
     id: 'ready-' + p.id, name: p.name, category: p.category, photo: p.photo,
     action: 'catalog', target: p.id, price: p.price, weight: p.weight
   })),
   ...catalog.preorder.map(p => ({ ...p, action: 'preorder', target: p.flavor }))
 ]

 const money = cents => (cents / 100).toLocaleString('ru-RU') + ' ₽'

 function localSelection(message) {
   const value = message.toLowerCase().replaceAll('ё', 'е')
   const exact = [
     [/яблок.*клюкв|клюкв.*яблок/, 'apple-cranberry'], [/клюкв.*кориц/, 'cranberry-cinnamon'],
     [/бородин/, 'ready-3'], [/медов/, 'honey-cake'], [/сметан/, 'sour-cream-cake'],
     [/опар|деревен/, 'ready-6'], [/батон/, 'ready-7'], [/пшенич/, 'ready-0'],
     [/круассан/, 'ready-1'], [/постн/, 'ready-2'], [/сочен/, 'ready-4'], [/элеш/, 'ready-5'],
     [/праг/, 'prague'], [/панчо/, 'pancho'], [/бархат/, 'red-velvet']
   ]
   const found = exact.filter(([pattern]) => pattern.test(value)).map(([, id]) => items.find(p => p.id === id))
   if (found.length) return found.slice(0, 3)
   if (/торт/.test(value)) return items.filter(p => p.kind === 'cake').slice(0, 3)
   if (/пирог|к дат|праздник/.test(value)) return items.filter(p => p.kind === 'pie').slice(0, 3)
   if (/хлеб/.test(value)) return items.filter(p => p.category === 1).slice(0, 3)
   if (/ассортимент|в наличии|выпечк|что есть|меню/.test(value)) return items.filter(p => p.action === 'catalog').slice(0, 3)
   return []
 }

 function answer(message, selected, mode) {
   const value = message.toLowerCase()
   const uncertain = 'Наличие и окончательную цену уточните в пекарне.'
   const cards = selected.map(p => ({
     id: p.id, name: p.name, photo: p.photo || null, action: p.action, target: p.target,
     kind: p.kind,
     detail: p.sizes ? p.sizes.map(s => s.weight + ' — ' + money(s.price)).join(', ') + ' · ориентир по звонку'
       : p.price == null ? 'Цена по согласованию' : money(p.price) + ' · справочно'
   }))
   let reply
  let needsHelp = false
   if (/аллерг|состав|орех|глютен/.test(value)) {
     reply = 'В каталоге нет подтверждённых сведений о составе и аллергенах. Можно написать в пекарню и уточнить.'
   needsHelp = true
   } else if (cards.length) {
     const size = /полкило|500\s*г|0[,.]5\s*кг/.test(value) ? '500 г' : /1\s*кг|килограмм/.test(value) ? '1 кг' : null
     const details = selected.map((p, index) => {
       const match = p.sizes?.find(s => s.weight === size)
       return p.name + ' — ' + (match ? match.weight + ', ' + money(match.price) + ' ориентировочно' : cards[index].detail)
     })
     reply = details.join('\n') + '\n' + uncertain
   } else if (/достав|самовывоз|адрес|телефон|выходн/.test(value)) {
     reply = 'Пекарня находится на улице Октябрьской Революции, 43. Если нужно уточнить условия доставки или самовывоза, можно написать в пекарню.'
   needsHelp = true
   } else {
     reply = 'По этому вопросу у меня пока нет точного ответа. Можно написать в пекарню или спросить меня о хлебе, пирогах и тортах.'
   needsHelp = true
   }
   return { reply, cards, needsHelp, mode }
 }


 function respond(message, history = []) {
  const prior = history.findLast(entry => entry.role === 'user')?.content || ''
  const followUp = /^(а (если|за)|сколько за|полкило|1 кг)/i.test(message)
  return answer(message, localSelection(followUp ? prior + ' ' + message : message), 'local')
 }

 return { items, localSelection, answer, respond }
}
