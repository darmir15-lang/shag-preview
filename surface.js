/* One material selection drives the cover, the demonstration and the enquiry. */
(()=>{
  const finishes=[
    ['Зелёный','#23914a',[0,1,0]],
    ['Терракотовый','#c8432a',[1.28,.10,.015]],
    ['Синий','#3572ce',[.005,.31,1.32]],
    ['Жёлтый','#e4b022',[1.34,.85,0]],
    ['Оранжевый','#f27a27',[1.55,.345,0]],
    ['Коричневый','#83432a',[.60,.16,.05]],
    ['Серый','#969b9c',[.75,.77,.8]],
    ['Чёрный','#353839',[.15,.17,.18]]
  ].map(([name,hex,mix],index)=>({name,hex,mix,index}))
  const hero=document.querySelector('.hero')
  const samples=[...document.querySelectorAll('.samples')]
  const rubber=document.querySelector('#rubber')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const layer=document.querySelector('#flecks')
  const ctx=layer.getContext('2d')
  const symbols=document.querySelector('.symbols')
  // Map green pigment to the selected pigment while keeping white lines neutral.
  for(const {index,mix} of finishes){
    const rows=mix.map((v,i)=>[(1-v)*(i===2?.25:.57),v,(1-v)*(i===2?.75:.43),0,0])
    if(index!==0)symbols.insertAdjacentHTML('beforeend','<filter id="pigment-'+index+'" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="'+rows.flat().join(' ')+' 0 0 0 1 0"/></filter>')
  }
  for(const sample of samples){
    for(const color of finishes){
      const b=document.createElement('button')
      b.title=color.name
      b.setAttribute('aria-label',color.name)
      b.style.setProperty('--sample',color.hex)
      b.addEventListener('click',()=>select(color.index))
      sample.append(b)
    }
    sample.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
      e.preventDefault()
      const i=(window.finish.index+(['ArrowRight','ArrowDown'].includes(e.key)?1:7))%8
      select(i)
      sample.children[i].focus()
    })
  }
  let reveal
  function select(i){
    if(window.finish?.index===i)return
    const was=window.finish
    window.finish=finishes[i]
    for(const sample of samples){
      Array.from(sample.children).forEach((b,n)=>{
        b.setAttribute('aria-pressed',n===i)
        b.tabIndex=n===i?0:-1
      })
    }
    document.querySelectorAll('.color-name').forEach(n=>n.textContent=finishes[i].name)
    // Reveal the new colour from the material's edge, preserving the texture.
    if(reveal)reveal.cancel()
    if(was&&shown&&!reduce.matches&&rubber.animate){
      const old=rubber.cloneNode()
      old.removeAttribute('id')
      old.className='old-color'
      old.style.transform=getComputedStyle(rubber).transform
      rubber.before(old)
      const center=mobile.matches?'30% 48%':'61% 65%'
      const circles=[0,112].map(r=>({clipPath:'circle('+r+'% at '+center+')'}))
      reveal=rubber.animate(circles,{duration:660,easing:'cubic-bezier(.22,.67,.18,1)'})
      reveal.oncancel=reveal.onfinish=()=>old.remove()
    }
    rubber.style.filter=i?'url(#pigment-'+i+')':'none'
    document.dispatchEvent(new CustomEvent('pigment',{detail:finishes[i]}))
    if(!reduce.matches&&shown)scatter(75,1.4)
  }
  // Small facets leave the leading edge under gravity, then fall out of view.
  let shown=false,frame=0,dust=[],w=0,h=0,last=-1
  const mobile=matchMedia('(max-width:760px)')
  function dimensions(){
    if(!ctx)return
    w=layer.clientWidth;h=layer.clientHeight
    const scale=Math.min(1.6,devicePixelRatio)
    layer.width=Math.round(w*scale);layer.height=Math.round(h*scale)
    ctx.setTransform(scale,0,0,scale,0,0)
  }
  function draw(now){
    frame=0
    ctx.clearRect(0,0,w,h)
    if(document.hidden||reduce.matches||!shown){dust=[];return}
    dust=dust.filter(p=>now<p.start+p.life)
    for(const p of dust){
      const t=(now-p.start)/p.life
      if(t<0)continue
      let x=p.x+p.dx*t,y=p.y+p.dy*t+h*.51*t*t
      const s=p.size*(1-.43*t)
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(p.spin*t+p.angle)
      ctx.scale(s*(.74+.26*Math.cos(t*p.spin)),s)
      ctx.globalAlpha=Math.min(1,t*10,(1-t)*3)*p.alpha
      ctx.fillStyle=window.finish.hex
      ctx.beginPath()
      ctx.moveTo(-.93,-.35);ctx.lineTo(-.1,-1);ctx.lineTo(.92,-.54);ctx.lineTo(.7,.61);ctx.lineTo(-.32,.85);ctx.lineTo(-.91,.58);ctx.fill()
      ctx.fillStyle='rgba(255,255,255,.49)'
      ctx.beginPath();ctx.moveTo(-.93,-.35);ctx.lineTo(-.1,-1);ctx.lineTo(.92,-.54);ctx.lineTo(0,-.18);ctx.fill()
      ctx.fillStyle='rgba(0,0,0,.48)'
      ctx.beginPath();ctx.moveTo(0,-.18);ctx.lineTo(.92,-.54);ctx.lineTo(.7,.61);ctx.lineTo(-.32,.85);ctx.fill()
      ctx.restore()
    }
    if(dust.length)frame=requestAnimationFrame(draw)
  }
  function scatter(count,duration,x,y){
    if(!ctx||reduce.matches||!shown||dust.length>140)return
    const u=Math.random, now=performance.now()
    for(let i=0;i<count;i++){
      const d=u()
      dust.push({
        x:x??(mobile.matches?.23+d*.40:.49+d*.26)*w,y:y??(.55-d*.39+u()*.22)*h,
        dx:(u()-.68)*w*.24,dy:-h*(.28+u()*.7),start:now+u()*duration*380,
        size:(1+Math.pow(u(),3)*7)*Math.min(1.2,w/860+.23),angle:6*u(),
        spin:(u()-.5)*16,life:duration*(500+u()*650),alpha:.3+u()*.62
      })
    }
    if(!frame)frame=requestAnimationFrame(draw)
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;dust=[]
    if(ctx)ctx.clearRect(0,0,w,h)
  }
  select(0)
  if(!ctx)return
  dimensions()
  new ResizeObserver(dimensions).observe(layer)
  let first=true
  new IntersectionObserver(([entry])=>{
    shown=entry.isIntersecting
    if(!shown)stop()
    else if(first){scatter(116,2.5);first=false}
  }).observe(layer)
  hero.addEventListener('pointermove',e=>{
    if(!shown||reduce.matches||mobile.matches||e.pointerType!=='mouse'||e.clientX<w*.5||e.timeStamp-last<32)return
    last=e.timeStamp
    const y=e.clientY-layer.getBoundingClientRect().top
    if(y>h*.23&&y<h*.8)scatter(2,.65,e.clientX,y)
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('pagehide',stop)
  reduce.addEventListener('change',()=>{stop();reveal?.cancel()})
})()
