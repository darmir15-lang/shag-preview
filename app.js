const $=selector=>document.querySelector(selector)
const all=selector=>[...document.querySelectorAll(selector)]
const photoVersions={12:'c6d3a632',14:'5b53e06b',24:'96326638',32:'9e8a3207',208:'ef01e5af',210:'147d4fbe',212:'0d1081df',214:'8695d650'}
const pic=id=>'img/'+id+'.webp'+(photoVersions[id]?'?v='+photoVersions[id]:'')
const dialog=$('dialog')
function show(content,light=false){
 dialog.classList.toggle('light',light)
 $('article').innerHTML=content
 dialog.setAttribute('aria-label',light?'Фотографии объектов':$('article h3').textContent)
 dialog.showModal()
 dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function menu(open){
 $('nav').classList.toggle('show',open)
 $('.menu').setAttribute('aria-expanded',open)
 $('.menu').setAttribute('aria-label',open?'Закрыть меню':'Меню')
}
$('.menu').onclick=e=>{
 const open=!$('nav').classList.contains('show')
 menu(open)
 if(open&&e.detail===0)$('nav a').focus({preventScroll:true})
}
matchMedia('(max-width:980px)').addEventListener('change',()=>menu(false))
$('nav').onclick=()=>menu(false)
document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)})
$('header').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('header').contains(e.relatedTarget))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('nav').classList.contains('show')){menu(false);$('.menu').focus()}
 if(dialog.open&&dialog.classList.contains('light')){
  if(e.key==='ArrowRight')step(1)
  if(e.key==='ArrowLeft')step(-1)
 }
})
function links(list){
 return list.map(([title,url])=>'<a href="'+url+'">'+title+'<span>↗</span></a>').join('')
}
function contact(message){
 const q=encodeURIComponent(message).replace(/'/g,'%27')
 return links([['Подготовить письмо','mailto:alex1541639@yandex.ru?subject=Запрос%20стоимости&body='+q],['Позвонить +7 (8452) 460-109','tel:+78452460109']])
}
// One contact menu for the floating button, header and rental request.
function setupContactMenu(){
 const dock=$('.reach'),panel=$('#reach-panel'),toggle=$('.reach-toggle')
 const triggers=[toggle,...all('[data-contact]')]
 const mail=$('.channel.mail'),inbox=mail.getAttribute('href')
 const title=$('#reach-title')
 let opener=null
 function closeMenu(restore=false){
  if(panel.hidden)return
  panel.hidden=true
  triggers.forEach(btn=>btn.setAttribute('aria-expanded','false'))
  toggle.setAttribute('aria-label','Связаться')
  if(restore)opener?.focus({preventScroll:true})
  opener=null
 }
 function openMenu(btn,keyboard){
  const rental=Boolean(btn.closest('#rent'))
  opener=btn
  title.textContent=rental?'Аренда оборудования':'Связаться с нами'
  const subject=encodeURIComponent('Аренда оборудования')
  const message=encodeURIComponent('Здравствуйте! Интересует аренда оборудования. Подскажите условия и стоимость.')
  mail.href=rental?inbox+'?subject='+subject+'&body='+message:inbox
  panel.hidden=false
  triggers.forEach(b=>b.setAttribute('aria-expanded','true'))
  toggle.setAttribute('aria-label','Закрыть меню связи')
  if(keyboard)panel.querySelector('a').focus({preventScroll:true})
 }
 triggers.forEach(btn=>{
  btn.setAttribute('aria-controls',panel.id)
  btn.setAttribute('aria-expanded','false')
  btn.addEventListener('click',e=>{
   if(!panel.hidden&&(btn===toggle||btn===opener))closeMenu(true)
   else openMenu(btn,e.detail===0)
  })
 })
 dock.addEventListener('click',e=>{if(e.target===dock)closeMenu(true)})
 const outside=e=>{
  if(!panel.hidden&&!dock.contains(e.target)&&!e.target.closest('[data-contact]'))closeMenu()
 }
 document.addEventListener('pointerdown',outside)
 document.addEventListener('focusin',outside)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!panel.hidden){e.preventDefault();closeMenu(true)}
 })
 window.addEventListener('pagehide',()=>closeMenu())
 dock.hidden=false
}
setupContactMenu()
function calc(){
 show('<h3>Стоимость покрытия</h3><p>Саратов и область · от 1 500 ₽/м²</p><form><small>Расчёт выполняется в браузере. <a style="text-decoration:underline" href="privacy/index.html" target="_blank" rel="noopener">Обработка данных</a></small><label>Площадь, м²<input inputmode="decimal" name="area" type="number" min="0.01" max="1000000" step="0.01" required placeholder="Например, 100"></label><label>Город и тип объекта без точного адреса<input name="site" maxlength="150" placeholder="Саратов, детская площадка"></label><label>Основание<select name="base"><option>Асфальт или бетон</option><option>Брусчатка или плитка</option><option>Грунт</option><option>Другое</option></select></label><output aria-live="polite"></output><p>Расчёт предварительный. Подготовку основания, толщину и цвет учтём при составлении сметы. Замер в Саратове бесплатный, в области цена зависит от расстояния.</p><button class="cta">Подготовить запрос ↗</button><div class="links"></div></form>')
 const f=$('form'),amount=f.elements.area
 if(window.finish)f.querySelector('output').insertAdjacentHTML('beforebegin','<div class="chosen">Выбранный цвет — '+window.finish.name.toLowerCase()+'</div>')
 f.oninput=()=>{
  $('output').textContent=amount.validity.valid?'от '+(amount.valueAsNumber*1500).toLocaleString('ru-RU')+' ₽':amount.value?'Проверьте площадь':''
  $('form .links').innerHTML=''
  $('form button').hidden=false
 }
 f.onsubmit=e=>{
  e.preventDefault()
  $('form .links').innerHTML='<p>Проверьте черновик и отправьте его в почтовом приложении.</p>'+contact('Здравствуйте! Прошу рассчитать стоимость покрытия. Площадь '+amount.value+' м². Цвет — '+(window.finish?.name||'уточню')+'. Объект — '+(f.elements.site.value.trim()||'уточню при разговоре')+'. Основание — '+f.elements.base.value+'.')
  $('form button').hidden=true
  $('form .links a').focus()
  $('form .links').scrollIntoView({block:'nearest'})
 }
}
all('[data-calc]').forEach(button=>button.onclick=calc)
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const galleryFocus={12:'88% center',32:'18% top'}
const categories=['Спортивные площадки','Детские площадки','Дворы и бассейны','Кровли','Палубы и причалы','Входные группы','Технические помещения']
const starts=[12,33,49,64,70,82,96,105]
let group=[],pos=0,limit=4
function step(dir){
 pos=(pos+dir+group.length)%group.length
 const shot=$('.light img')
 shot.alt=captions[group[pos]]||'Покрытие на объекте'
 shot.src=pic(group[pos])
 $('.light p').textContent=captions[group[pos]]||''
 $('.light b').textContent=(pos+1)+' / '+group.length
}
function gallery(append=false){
 const grid=$('#gallery')
 const count=append?grid.children.length:0
 if(!append)grid.replaceChildren()
 const more=$('#more')
 const focusNew=append&&document.activeElement===more
 group.slice(count,limit).forEach((id,k)=>{
   const i=k+count
   const button=document.createElement('button')
   button.setAttribute('aria-label','Открыть фото '+(i+1)+(captions[id]?' — '+captions[id]:''))
   button.style.setProperty('--delay',k*.05+'s')
   button.innerHTML='<img loading="lazy" width="900" height="660" src="'+pic(id)+'" alt="">'+
     (captions[id]?'<small>'+captions[id]+'</small>':'')+'<span class="round">'+icon('arrow')+'</span>'
   if(galleryFocus[id])button.querySelector('img').style.objectPosition=galleryFocus[id]
   button.onclick=()=>{
     pos=i
     show('<img alt="Объект компании"><p></p><div class="controls"><button aria-label="Назад">'+icon('forward')+'</button><b aria-live="polite"></b><button aria-label="Вперёд">'+icon('forward')+'</button></div>',true)
     all('.light .controls button').forEach((btn,k)=>btn.onclick=()=>step(k?1:-1))
     step(0)
   }
   grid.append(button)
 })
 if(focusNew)grid.children[count]?.focus({preventScroll:true})
 more.hidden=limit>=group.length
}
$('#filters').innerHTML=categories.map(t=>'<button>'+t+'</button>').join('')
all('#filters button').forEach((b,i)=>b.onclick=()=>{
 all('#filters button').forEach(a=>{a.classList.toggle('active',a===b);a.setAttribute('aria-pressed',a===b)})
 group=photos.filter(n=>n>=starts[i]&&n<starts[i+1])
 const first=[[24,12,14,32],[38,43,35,41],[53,54,50,58]][i]||[]
 group=[...first,...group.filter(n=>!first.includes(n))]
 limit=4
 gallery()
})
$('#filters button').click()
$('#more').onclick=()=>{limit+=4;gallery(true)}

const features=[
 ['Электрический каток','Вал 600 мм · 220 В'],
 ['Тележка для укладки','Рейка 800 мм · до 25 кг'],
 ['Смеситель на 80 кг','380 В · 3 кВт'],
 ['Смеситель на 40 кг','220 В · 2,2 кВт']
]
products.forEach(([name,price,id,desc],i)=>{
 const btn=document.createElement('button')
 btn.className='product'
 btn.innerHTML='<span class="item-photo"><img width="240" height="160" loading="lazy" alt="" src="'+pic(id)+'"></span><strong>'+features[i][0]+'</strong><small>'+features[i][1]+'</small><b>'+price+'</b><span class="round">'+icon('arrow')+'</span>'
 btn.onclick=()=>show('<img src="'+pic(id)+'" alt=""><h3>'+name+'</h3><b>Ориентир — '+price+'</b><div class="links">'+contact('Здравствуйте! Интересует '+name+'. Уточните, пожалуйста, стоимость и сроки поставки.')+'</div><p>'+desc+'</p>')
 $('#goods').append(btn)
})
$('#questions').innerHTML=[
 ['Какое основание подойдёт?','Ровная твёрдая поверхность из бетона, асфальта, плитки, металла, дерева, OSB, фанеры или кровельного материала. В отдельных случаях подойдёт мелкий щебень.'],
 ['Сколько времени займут работы?','За день укладываем до 350 м². Срок зависит от сложности и погоды. Работаем также в выходные и праздники.'],
 ['Когда можно пользоваться площадкой?','Для пешеходов — через 24 часа после укладки, для легковых автомобилей — через 48 часов.'],
 ['Какая гарантия на покрытие?','От 24 месяцев на работы и материалы по договору. Увеличение срока обсуждаем индивидуально. Повреждённые участки можно ремонтировать локально.'],
 ['Какой нужен аванс?','Для частных лиц и компаний — 30–50%, по госконтрактам — 0–30%. Возможна беспроцентная рассрочка на 3–6 месяцев на индивидуальных условиях.'],
 ['Сколько стоит замер?','В Саратове замер бесплатный. По области стоимость зависит от расстояния.']
].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')
$('#docs').innerHTML=links(['Инструкция по эксплуатации','Разрезы оснований'].map((t,i)=>[t,'https://disk.yandex.ru/i/'+['wfS-kIlW8gvmZA','iY0RqjfzTPE3rQ'][i]]))
$('#videos').innerHTML=links(['Тележка для укладки','Миксер 220 В','Миксер 380 В под нагрузкой 140 кг','Нагрев электрического вала','Миксер 110 кг, 380 В'].map((t,i)=>[t,'https://youtu.be/'+['1yuL-XfSDJM','cGyvxtKILCs','OUA_OBLw0wI','1Tx5GWrw6FM','Mr2rSt_IyAs'][i]]))
$('#cities').textContent='География продаж — Москва, Нижний Новгород, Таганрог, Улан-Удэ, Краснодар, Тверь, Сочи, Челябинск, Пермь, Иркутск, Белгород, Петропавловск-Камчатский, Ульяновск, Самара, Крым, Евпатория, Киров, Чебоксары, Курск, Омск, Стерлитамак, Набережные Челны, Обнинск, Липецк, Екатеринбург, Новосибирск, Владивосток, Благовещенск, Оренбург и Астана.'
function openSection(){
 const target=document.getElementById(location.hash.slice(1))
 if(!target)return
 if(target.tagName==='DETAILS')target.open=true
 if(target.id==='services')$('#cover').scrollIntoView()
}
window.addEventListener('hashchange',openSection)
openSection()
if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}))
