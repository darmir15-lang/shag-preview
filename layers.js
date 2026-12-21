/* Cross sections from "Чертежи.pdf" (3 sheets). Actual dimensions are
   exclusively in the labels. The drawing heights exaggerate thin sheets. */
(()=>{
  'use strict'
  const panel=document.querySelector('#layers')
  const get=s=>panel.querySelector(s)
  const image=get('#stack'),ctx=image.getContext('2d')
  if(!ctx||!window.finish)return
  const body=get('.cut-body'),model=get('.cut-model'),wires=get('.cut-lines')
  const keys=get('.cut-key'),description=get('#cut-explain')
  const resume=get('#cut-play'),fold=get('#cut-fold')
  const choices=[...panel.querySelectorAll('[data-base]')]
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const small=matchMedia('(max-width:760px)')
  const overlay=document.querySelector('dialog')
  const soil={kind:'soil',name:'Уплотнённый грунт',mm:'—',h:68,
    note:'Нижний слой конструкции. В чертеже толщина уплотнённого грунта не указана.'}
  const under={kind:'cloth',name:'Геополотно',mm:'160 г/м²',h:10,
    note:'Отделяет грунт от песка. На чертеже для геополотна указана плотность на квадратный метр.'}
  const sand={kind:'sand',name:'Крупнозернистый песок',mm:'100 мм',h:76,
    note:'Песок образует ровную подушку под крупный щебень. Толщина слоя по чертежу — 10 см.'}
  const stone={kind:'stone',name:'Щебень 20–40 мм',mm:'100 мм',h:83,
    note:'Крупные камни образуют несущий слой. Размер камней — от 20 до 40 мм, толщина всего слоя — 100 мм.'}
  const fines={kind:'fine',name:'Щебень 5–20 мм',mm:'30 мм',h:38,
    note:'Мелкий щебень выравнивает поверхность крупной фракции. Размер камней — от 5 до 20 мм.'}
  const upper={...under,note:'Второе полотно отделяет мелкий щебень от резинового покрытия. Плотность материала — 160 г/м².'}
  const rubber={kind:'rubber',name:'Резиновое покрытие',mm:'12 мм',h:25,
    note:'На чертеже показан слой 12 мм. Верхним слоем может служить бесшовное покрытие или резиновая плитка.'}
  const asphalt={kind:'asphalt',name:'Асфальтобетон',mm:'50 мм',h:52,
    note:'На втором чертеже предусмотрено два варианта твёрдого основания. Здесь показан асфальтобетон толщиной 50 мм.'}
  const concrete={kind:'concrete',name:'Бетон В15',mm:'100 мм',h:84,
    note:'В этом варианте твёрдое основание делают из бетона класса В15. Его укладывают на щебень вместо асфальтобетона.'}
  const edgeSand={kind:'sand',name:'Песок',mm:'50 мм',h:54,
    note:'Песчаную подушку под бордюр укладывают на уплотнённый грунт. Её толщина на схеме — 5 см.'}
  const edgeStone={kind:'stone',name:'Щебень',mm:'50 мм',h:54,
    note:'Под бетонной опорой лежит слой щебня толщиной 50 мм. Размер камней на этом чертеже не указан.'}
  const bed={kind:'bed',name:'Бетон В15',mm:'—',h:136,
    note:'Фигурная опора из бетона класса В15 удерживает бортовой камень. Размеры опоры на схеме не указаны.'}
  const kerb={kind:'kerb',name:'Бортовой камень',mm:'—',h:176,
    note:'Камень образует край площадки. На схеме показано, как он входит в бетонную опору. Размеры камня не указаны.'}
  const base=[soil,under,sand,stone]
  const plans={
    gravel:{page:1,title:'Песчано-щебёночное основание',layers:[...base,fines,upper,rubber]},
    asphalt:{page:2,title:'Основание из асфальтобетона',layers:[...base,asphalt,rubber]},
    concrete:{page:2,title:'Бетонное основание',layers:[...base,concrete,rubber]},
    kerb:{page:3,title:'Установка бордюра',layers:[soil,edgeSand,edgeStone,bed,kerb]}
  }
  const {min,max,sin,cos,PI}=Math
  const clamp=x=>max(0,min(1,x))
  const smooth=t=>t*t*(3-2*t)
  const mix=(a,b,t)=>a+(b-a)*t
  const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function surface(w,h){
    const item=document.createElement('canvas')
    item.width=w;item.height=h
    return item.getContext('2d')
  }
  function path(g,points){
    g.beginPath();g.moveTo(...points[0])
    for(let i=1;i<points.length;i++)g.lineTo(...points[i])
    g.closePath()
  }
  function fill(g,points,color){
    path(g,points);g.fillStyle=color;g.fill()
  }
  function gradient(g,a,b,colors){
    const grad=g.createLinearGradient(...a,...b)
    colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s))
    return grad
  }
  // Shaded, cut aggregate. The same seeded texture wraps round the side
  // of each layer. Each piece has a different silhouette and fracture face.
  function gravel(g,kind,r){
    const isBig=kind==='stone',earth=kind==='soil'
    const d=isBig?23:earth?7:12
    const count=earth?780:Math.ceil(384*384/(d*d)*2.4)
    for(let i=0;i<count;i++){
      const x=r()*384,y=r()*384
      const radius=d*(.29+r()*.58)
      const h=radius*(.54+r()*.46),a=r()*PI
      const n=5+Math.floor(r()*4)
      const outline=[]
      for(let j=0;j<n;j++){
        const angle=(j+r()*.46)*2*PI/n,k=.70+r()*.36
        const dx=cos(angle)*radius*k,dy=sin(angle)*h*k
        outline.push([x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a)])
      }
      const warm=r()>.64
      const shade=earth?39+Math.floor(59*r()):64+Math.floor(107*r())
      function gray(delta){
        const q=shade+delta
        return earth?'rgb('+q+','+(q*.69)+','+(q*.47)+')':
          'rgb('+(q+(warm?10:-3))+','+q+','+(q+(warm?-10:5))+')'
      }
      fill(g,outline.map(([x,y])=>[x+1,y+2]),'#0c0e0f96')
      fill(g,outline,gray(-19))
      const ridge=outline.map(([u,v])=>[mix(x,u,.78)-radius*.08,mix(y,v,.78)-h*.13])
      fill(g,ridge,gray(6))
      fill(g,[outline[2],outline[3],outline[4],ridge[4],ridge[3],ridge[2]],gray(23))
      fill(g,[...ridge.slice(0,4),[x,y]],'#ffffff1f')
    }
  }
  const materialColors={
    soil:[78,52,38],sand:[214,176,116],cloth:[219,223,211],
    stone:[60,65,66],fine:[91,90,81],concrete:[176,180,173],
    bed:[143,148,147],kerb:[207,210,202],asphalt:[55,59,61]
  }
  const tiles=new Map()
  function tile(kind){
    if(tiles.has(kind))return tiles.get(kind)
    const g=surface(384,384),r=rnd(32+kind.length)
    const isRubber=kind==='rubber',rock=kind==='stone'||kind==='fine'||kind==='soil'
    const rgb=isRubber?[1,3,5].map(n=>parseInt(window.finish.hex.slice(n,n+2),16)):materialColors[kind]
    const data=g.createImageData(384,384),px=data.data
    const grit=kind==='cloth'?16:kind==='asphalt'||kind==='sand'?58:isRubber?83:34
    for(let j=0,y=0;y<384;y++){
      for(let x=0;x<384;x++){
        const noise=(r()+r()-1)*grit+5*sin((x+sin(y*.06)*13)*.115)+4*cos(y*.098+x*.03)
        for(let k=0;k<3;k++)px[j++]=rgb[k]+noise
        px[j++]=255
      }
    }
    g.putImageData(data,0,0)
    if(rock)gravel(g,kind,r)
    if(kind==='cloth'){
      g.lineWidth=1
      for(let u=-384;u<770;u+=4){
        g.strokeStyle='#4d625853';g.beginPath();g.moveTo(u,0);g.lineTo(u-192,384);g.stroke()
        g.strokeStyle='#ffffffbf';g.beginPath();g.moveTo(u,0);g.lineTo(u+192,384);g.stroke()
      }
    }else{
      const count=isRubber?11400:rock?5000:3500
      for(let i=0;i<count;i++){
        const x=r()*384,y=r()*384
        const w=(isRubber?3.4:1.95)*(.46+r()*.92)
        g.fillStyle='rgba(12,13,13,'+r()*(isRubber?.65:.32)+')'
        g.fillRect(x,y,w,w*.95)
        g.fillStyle='rgba(255,255,246,'+r()*(isRubber?.38:.47)+')'
        g.fillRect(x,y,w,.8)
      }
    }
    if(rock){
      // Restore fine grain across the large faces of freshly fractured rock.
      const raster=g.getImageData(0,0,384,384),pixels=raster.data
      for(let i=0;i<pixels.length;i+=4){
        const v=(r()+r()-1)*39
        for(let k=0;k<3;k++)pixels[i+k]+=v
      }
      g.putImageData(raster,0,0)
    }
    tiles.set(kind,g.canvas)
    return g.canvas
  }
  // Parallel projection. A layer is drawn once on a local transparent
  // surface. Only its vertical position, light and shadow change per frame.
  const W=1120,H=956,dx=568,dy=153,ex=-367,ey=180,origin=438
  const xyz=(x,y,z)=>[origin+dx*x+ex*y,x*dy+y*ey-z]
  const face=(g,points,tint,shade)=>{
    const pts=points.map(p=>xyz(...p))
    fill(g,pts,tint);fill(g,pts,shade)
    g.strokeStyle='#09141155';g.lineWidth=1;g.stroke()
  }
  const sheets=new Map()
  function paint(layer){
    const {h,kind}=layer
    const key=kind+'-'+h
    if(sheets.has(key))return sheets.get(key)
    const g=surface(W,dy+ey+h+12)
    g.translate(0,h+5)
    const material=g.createPattern(tile(kind),'repeat')
    const left=gradient(g,[0,-h],[0,dy+ey],['#ffffff09','#110c0b31','#140c0a4f'])
    const right=gradient(g,[0,dy-h],[0,dy+ey],['#0711164a','#07101379'])
    const arc=kind==='rubber'
    if(kind==='kerb'||kind==='bed'){
      const outline=kind==='bed'?
        [[.11,0],[.11,h*.5],[.315,h*.5],[.315,h*.25],[.50,h*.25],[.50,h],[.89,0]]:
        [[.321,0],[.321,h*.84],[.373,h],[.494,h],[.494,0]]
      for(let k=1;k<outline.length-1;k++){
        const [x1,z1]=outline[k],[x2,z2]=outline[k+1]
        const slope=z2-z1
        const shade=x1===x2?right:slope<0?'#05192644':slope>0?'#ffffff15':'#ffffff49'
        face(g,[[x1,0,z1],[x2,0,z2],[x2,1,z2],[x1,1,z1]],material,shade)
      }
      face(g,outline.map(([x,z])=>[x,1,z]),material,left)
    }else{
      face(g,[[0,1,0],[1,1,0],[1,1,h],[0,1,h]],material,left)
      face(g,[[1,0,h],[1,1,h],[1,1,0],[1,0,0]],material,right)
      g.save()
      g.transform(dx/625,dy/625,ex/478,ey/478,origin,-h)
      g.fillStyle=material;g.fillRect(0,0,625,478)
      if(arc){
        g.beginPath();g.rect(0,0,625,478);g.clip()
        g.strokeStyle='#fffef4e8';g.lineWidth=18
        for(const radius of [486,610]){
          g.beginPath();g.arc(758,540,radius,PI,1.5*PI);g.stroke()
        }
      }
      g.fillStyle=gradient(g,[40,0],[315,500],['#edfff12b','#00080008','#09351b0a'])
      g.fillRect(0,0,625,478)
      g.restore()
      path(g,[[0,0,h],[1,0,h],[1,1,h],[0,1,h]].map(p=>xyz(...p)))
      g.lineWidth=1.7;g.strokeStyle='#ffffff56';g.stroke()
      if(kind==='fine'||kind==='stone'||kind==='soil'){
        // Break the top edge into small facets at the two exposed faces.
        const r=rnd(138)
        for(let i=0;i<680;i++){
          const u=r(),size=(kind==='stone'?5:2.4)*r()+.5
          const p=xyz(i%2?u:1,i%2?1:u,h+r()*size)
          g.fillStyle=i%2?'#271b1047':'#07111139'
          g.fillRect(p[0],p[1],size,size*.8)
        }
      }
    }
    sheets.set(key,g.canvas)
    return g.canvas
  }
  let items=[],buttons=[],lines=[],targets=[],hits=[]
  let current='',selected=0,active=-1,hover=-1
  let clock=0,playing=false,rate=1,spread=1,goal=1,attention=0,focusGoal=0
  let frame=0,last=0,visible=false,ready=false,scaled=0
  const motionAllowed=()=>!document.hidden&&!overlay.open&&visible
  const finished=()=>clock>=items.length
  const svgNS='http://www.w3.org/2000/svg'
  function svg(tag){
    const element=document.createElementNS(svgNS,tag)
    wires.append(element)
    return element
  }
  function makeKey(){
    keys.replaceChildren()
    wires.replaceChildren()
    buttons=[];lines=[]
    // Construction proceeds from bottom to top, reading order is top to bottom.
    for(let i=items.length-1;i>=0;i--){
      const item=items[i],button=document.createElement('button')
      const title=document.createElement('span'),value=document.createElement('b')
      title.textContent=item.name;value.textContent=item.mm
      button.append(title,value)
      const note=item.mm==='—'?'размер на схеме не указан':item.kind==='cloth'?'плотность '+item.mm:'толщина '+item.mm
      const which=item.kind==='cloth'?(i===1?'Нижнее ':'Верхнее '):''
      button.setAttribute('aria-label',which+item.name+', '+note)
      button.setAttribute('aria-pressed','false')
      if(item.mm==='—')button.title='Размер на чертеже не указан'
      button.onclick=()=>pin(i)
      button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&finished())point(i)})
      button.addEventListener('pointerleave',()=>point(-1))
      button.addEventListener('keydown',e=>{
        if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
        e.preventDefault()
        const next=e.key==='End'?0:e.key==='Home'?items.length-1:(i+(e.key==='ArrowUp'?1:-1)+items.length)%items.length
        buttons[next].focus();pin(next)
      })
      keys.append(button);buttons[i]=button
      const dot=svg('circle'),wire=svg('path')
      lines[i]={wire,dot}
    }
  }
  function measure(){
    const scene=model.getBoundingClientRect(),bounds=body.getBoundingClientRect()
    scaled=scene.width/W
    targets=buttons.map(btn=>{
      const box=btn.getBoundingClientRect()
      return {x:box.x-bounds.x-(innerWidth<=900?12.5:17.5),y:box.y-bounds.y+box.height*.5,
        baseX:scene.x-bounds.x,baseY:scene.y-bounds.y}
    })
  }
  function label(i){
    if(i===active)return
    active=i
    buttons.forEach((btn,j)=>{
      btn.classList.toggle('lit',j===i)
      btn.classList.toggle('pending',!finished()&&j>i)
      btn.setAttribute('aria-pressed',j===i)
      if(j===i)btn.setAttribute('aria-describedby','cut-explain')
      else btn.removeAttribute('aria-describedby')
    })
    const item=items[i]
    get('.cut-value strong').textContent=item.name
    get('.cut-value b').textContent=item.mm
    description.textContent=item.note
  }
  function connect(i,x,y,alpha){
    if(small.matches)return
    const {wire,dot}=lines[i]
    const target=targets[i],x0=target.baseX+x*scaled,y0=target.baseY+y*scaled
    const x1=target.x,y1=target.y
    const elbow=max(x0+4,mix(x0,x1,.42))
    const clr=i===active?'#bafa56':'#d8eee1'
    wire.setAttribute('d','M'+x0+' '+y0+'H'+elbow+'L'+(x1-15)+' '+y1+'H'+x1)
    wire.setAttribute('stroke',clr)
    wire.setAttribute('opacity',alpha*(i===active?.95:.38))
    dot.setAttribute('cx',x0)
    dot.setAttribute('cy',y0)
    dot.setAttribute('r',i===active?4.5:3)
    dot.setAttribute('fill',clr)
    dot.setAttribute('stroke','#0d1c17')
    dot.setAttribute('opacity',alpha)
  }
  function diagram(){
    if(!ready||!items.length)return
    const n=items.length
    const idx=finished()?(hover===-1?selected:hover):min(n-1,Math.floor(clock))
    label(idx)
    ctx.clearRect(0,0,W,H)
    const sum=items.reduce((h,it)=>h+it.h,0)
    const seat=current==='kerb'?bed.h*.75:0
    const rest=sum-seat
    const gap=spread*(554-sum)/(n-1)
    const total=mix(rest,554,spread)
    let y=(H-dy-ey+total)*.5
    const sheet=(lo,hi)=>[[origin,lo],[origin+dx,lo+dy],[origin+dx,hi+dy],[origin+dx+ex,hi+dy+ey],[origin+ex,hi+ey],[origin+ex,lo+ey]]
    const rhombus=top=>[[origin,top],[origin+dx,top+dy],[origin+dx+ex,top+dy+ey],[origin+ex,top+ey]]
    ctx.save()
    ctx.shadowBlur=38;ctx.shadowColor='#000d';ctx.shadowOffsetY=11
    fill(ctx,rhombus(y+4),'#020906b0')
    ctx.restore()
    hits=[]
    for(let i=0;i<n;i++){
      const item=items[i],h=item.h
      const phase=i===0?1:clamp((clock-i)/.70)
      // Short acceleration and gentle braking as the component settles.
      const amount=smooth(phase)
      if(item.kind==='kerb')y+=seat*(1-spread)
      const separate=Math.sign(idx-i)*16*attention*spread
      const restTop=y-h+separate
      const bottom=y+separate-107*(1-amount),top=bottom-h
      const isKerb=item.kind==='kerb',isBed=item.kind==='bed'
      if(amount<1){
        const a=isKerb?.321:isBed?.11:0,b=isKerb?.494:isBed?.89:1
        ctx.save()
        const outline=[[a,0],[b,0],[b,1],[a,1]].map(([x,v])=>xyz(x,v,-restTop))
        path(ctx,outline)
        ctx.setLineDash([9,11]);ctx.strokeStyle='#d5ffe52b';ctx.lineWidth=1.6
        ctx.globalAlpha=1-amount;ctx.stroke()
        ctx.restore()
      }
      if(amount>0){
        ctx.save()
        ctx.globalAlpha=amount*(i===idx?1:1-.25*attention)
        if(i>0){
          ctx.shadowColor='rgba(0,5,3,'+(.75-.29*spread)+')'
          ctx.shadowOffsetY=7+spread*14;ctx.shadowOffsetX=spread*-5
          ctx.shadowBlur=10+spread*20
        }
        ctx.drawImage(paint(item),0,Math.round(top)-5)
        ctx.restore()
        if(i===idx&&attention>.01&&!isKerb&&!isBed){
          ctx.save();ctx.globalAlpha=attention*.86
          path(ctx,rhombus(top));ctx.lineWidth=2.5;ctx.strokeStyle='#c4ff75';ctx.stroke();ctx.restore()
        }
        let polygon=sheet(top,bottom)
        if(isKerb||isBed){
          const a=isKerb?.321:.11,b=isKerb?.494:.89
          polygon=[[a,0,h],[b,0,h],[b,0,0],[b,1,0],[a,1,0],[a,1,h]].map(([x,v,z])=>xyz(x,v,z-bottom))
        }
        const hit=new Path2D()
        hit.moveTo(...polygon[0])
        for(const pt of polygon.slice(1))hit.lineTo(...pt)
        hit.closePath();hits.push({i,hit})
      }
      const anchor=isKerb?xyz(.494,.09,h*.53-bottom):isBed?xyz(.75,.07,h*.23-bottom):xyz(1,.13,h*.5-bottom)
      connect(i,...anchor,amount)
      y-=h+gap
    }
  }
  function controls(){
    const icon=playing?'pause':finished()?'replay':'play'
    const title=playing?'Пауза':finished()?'Повторить':'Продолжить'
    resume.querySelector('use').setAttribute('href','#'+icon)
    resume.querySelector('b').textContent=title
    resume.setAttribute('aria-label',title+' — сборка по слоям')
    fold.querySelector('b').textContent=goal?'Собрать слои':'Раздвинуть слои'
  }
  function tick(now){
    frame=0
    if(!motionAllowed())return
    const dt=last?min(65,now-last)*.001:0
    last=now
    if(playing){
      clock=min(items.length,clock+dt*rate)
      if(finished()){playing=false;active=-1;controls()}
    }
    const follow=(v,target,speed)=>Math.abs(v-target)<.002?target:mix(v,target,1-Math.exp(-dt*speed))
    spread=follow(spread,goal,8)
    attention=follow(attention,focusGoal,14)
    diagram()
    if(playing||spread!==goal||attention!==focusGoal)frame=requestAnimationFrame(tick)
    else last=0
  }
  function run(){
    if(!ready)return
    if(media.matches){spread=goal;attention=focusGoal}
    if(!motionAllowed()){cancelAnimationFrame(frame);frame=0;last=0;return}
    if(!frame)frame=requestAnimationFrame(tick)
  }
  function prepare(){
    if(ready)return
    ready=true
    measure()
    diagram()
  }
  function choose(key,auto=false){
    if(key===current)return
    current=key
    const sheet=plans[key].page
    get('.cut-ref a').setAttribute('href','docs/osnovaniya.pdf#page='+sheet)
    get('.cut-ref a span').textContent='Чертёж №'+sheet+', PDF'
    items=plans[key].layers
    selected=items.length-1
    rate=auto?1:2.75
    playing=!media.matches
    clock=playing?0:items.length
    active=hover=-1;goal=spread=1;attention=focusGoal=0
    image.setAttribute('aria-label',plans[key].title+'. Материалы и размеры перечислены рядом.')
    choices.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.base===key))
    makeKey();label(playing?0:selected);controls()
    if(ready){measure();diagram();run()}
  }
  function point(i){
    if(!finished()||hover===i)return
    hover=i;focusGoal=i<0?0:1
    image.style.cursor=i<0?'':'pointer'
    run()
  }
  function pin(i){
    prepare()
    clock=items.length;playing=false;goal=1
    selected=i;active=-1;hover=-1;focusGoal=1
    label(i);controls()
    if(!visible)diagram()
    run()
  }
  function pick(e){
    const b=image.getBoundingClientRect()
    const x=(e.clientX-b.x)*W/b.width,y=(e.clientY-b.y)*H/b.height
    for(let k=hits.length-1;k>=0;k--)if(ctx.isPointInPath(hits[k].hit,x,y))return hits[k].i
    return -1
  }
  image.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')point(pick(e))})
  image.addEventListener('pointerleave',()=>point(-1))
  image.addEventListener('click',e=>{const i=pick(e);if(i>=0)pin(i)})
  choices.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.base)))
  resume.addEventListener('click',()=>{
    prepare()
    if(finished()){
      clock=0;active=hover=-1;attention=focusGoal=0
      selected=items.length-1;goal=spread=1
    }
    rate=1;playing=!playing
    controls();run()
  })
  fold.addEventListener('click',()=>{
    prepare()
    playing=false;clock=items.length;active=hover=-1;focusGoal=0
    goal=1-goal
    controls();run()
  })
  media.addEventListener('change',()=>{
    if(media.matches){playing=false;clock=items.length;active=-1;controls();run()}
  })
  document.addEventListener('pigment',()=>{
    tiles.delete('rubber');sheets.delete('rubber-'+rubber.h);run()
  })
  document.addEventListener('visibilitychange',run)
  new MutationObserver(run).observe(overlay,{attributes:true,attributeFilter:['open']})
  panel.hidden=false
  document.querySelector('.to-cut').hidden=false
  choose('gravel',true)
  const resize=new ResizeObserver(()=>{if(ready){measure();diagram()}})
  resize.observe(body)
  resize.observe(keys)
  document.fonts.ready.then(()=>{if(ready){measure();diagram()}})
  const preload=new IntersectionObserver(([e])=>{
    if(e.isIntersecting){prepare();preload.disconnect()}
  },{rootMargin:'600px'})
  preload.observe(model)
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting&&e.intersectionRatio>=.28
    if(visible){prepare();measure()}
    run()
  },{threshold:[0,.28]}).observe(model)
})()
