/*
 * Orthographic cutaway. Coordinates run along the pass (x), across the
 * machine (y) and up from the concrete (z). Heights are exaggerated for
 * legibility. All moving parts derive from one seekable, reversible clock.
 */
(()=>{
  'use strict'
  const canvas=document.querySelector('#laying')
  const c=canvas.getContext('2d')
  const region=document.querySelector('.technology')
  const steps=[...region.querySelectorAll('[data-stage]')]
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  if(!c||!window.finish){
    region.classList.add('simple-scene')
    return
  }
  const {cos,sin,PI,abs,min,max,sqrt}=Math
  const W=780,D=536,depth=77
  const ax=.860,ay=.305,bx=-.510,by=.515,cz=.802
  const clamp=(x,a=0,b=1)=>min(b,max(a,x))
  const range=(x,a,b)=>clamp((x-a)/(b-a))
  const ease=t=>t*t*(3-2*t)
  const ramp=(v,a,b)=>ease(range(v,a,b))
  const proj=(x,y,z=0)=>[381+x*ax+y*bx,158+x*ay+y*by-z*cz]
  function xyz(points){return points.map(p=>proj(...p))}
  function path(points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))}
  function poly(pts,color,border,width=1){
    path(xyz(pts));c.closePath();c.fillStyle=color;c.fill()
    if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
  }
  function rod(points,width,color){
    path(xyz(points));c.lineWidth=width;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.stroke()
  }
  function bar(a,b,width=10){
    rod([a,b],width+2,'#101518')
    rod([a,b],width,'#313d41')
    rod([a.map((q,i)=>i===2?q+width*.31:q),b.map((q,i)=>i===2?q+width*.31:q)],width*.19,'#809091')
  }
  function gradient(x1,y1,x2,y2,stops){
    const g=c.createLinearGradient(x1,y1,x2,y2)
    stops.forEach(([n,clr])=>g.addColorStop(n,clr));return g
  }
  function random(seed){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  }
  const baseRGB=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
  const tint=(rgb,f,add=0)=>'rgb('+rgb.map(n=>clamp(Math.round(n*f+add),0,255)).join(',')+')'
  let color,concrete,rough,pressed,primer
  // Generate seamless-looking grain once, never per frame. Different scales
  // distinguish pores in concrete from the facets of the rubber granulate.
  function makeSurface(type,rgb){
    const size=400, tile=document.createElement('canvas')
    tile.width=size;tile.height=size
    const t=tile.getContext('2d')
    const r=random(type===2?6:9)
    const im=t.createImageData(size,size)
    const data=im.data
    if(type===0){
      let n=0
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const q=sin(x*.11+cos(y*.23))+sin(y*.18+sin(x*.10))+cos(x*.05+y*.04)
        const v=(r()+r()+r()-1.5)*30+q*2.6
        data[n++]=rgb[0]+v;data[n++]=rgb[1]+v;data[n++]=rgb[2]+v;data[n++]=255
      }
      t.putImageData(im,0,0)
      for(let i=0;i<1750;i++){
        const x=r()*size,y=r()*size,diam=.35+Math.pow(r(),8)*2.7
        t.fillStyle='rgba(240,238,224,.78)';t.fillRect(x,y+diam*.35,diam,diam*.8)
        t.fillStyle='rgba(55,49,38,'+(.08+r()*.4)+')'
        t.beginPath();t.ellipse(x,y,diam*.88,diam*.64,r()*3,0,2*PI);t.fill()
      }
    }else{
      // Each irregular grain gets a lit ridge and a dark edge.
      const unit=type===1?5:3.5
      const point=(x,y)=>[x*unit+(r()-.5)*unit*.72,y*unit+(r()-.5)*unit*.72]
      const row=y=>Array.from({length:Math.ceil(size/unit)+5},(_,i)=>point(i-2,y))
      let prev=row(-1)
      for(let y=0;y<size/unit+2;y++){
        const curr=row(y)
        for(let i=0;i<curr.length-1;i++){
          const a=prev[i],b=prev[i+1],d=curr[i],e=curr[i+1]
          const v=type===1?.34+r()*.95:.66+r()*.61
          const shine=r()*16-5
          t.fillStyle=t.strokeStyle=tint(rgb,v,shine)
          t.lineWidth=1;t.beginPath();t.moveTo(...a);t.lineTo(...b);t.lineTo(...e);t.lineTo(...d);t.closePath();t.fill();t.stroke()
          t.beginPath();t.moveTo(...a);t.lineTo(...b);t.lineTo(...e)
          t.strokeStyle=tint(rgb,v*.4);t.lineWidth=type===1?1.07:.52;t.stroke()
          t.beginPath();t.moveTo(...a);t.lineTo(...d);t.lineTo(...e)
          t.strokeStyle='rgba(255,255,240,'+r()*(type===1?.44:.28)+')';t.lineWidth=.85;t.stroke()
        }
        prev=curr
      }
    }
    return c.createPattern(tile,'repeat')
  }
  function changePigment(finish){
    color=baseRGB(finish.hex)
    rough=makeSurface(1,color)
    pressed=makeSurface(2,color)
  }
  function top(x0,x1,z,mat,shade){
    const p=proj(0,0,z)
    c.save();c.transform(ax,ay,bx,by,...p)
    c.fillStyle=mat;c.fillRect(x0,0,x1-x0,D)
    if(shade){c.fillStyle=shade;c.fillRect(x0,0,x1-x0,D)}
    c.restore()
  }
  function face(x,y,len,z,height,dx,dy,mat,level){
    if(len<.01||height<.01)return
    c.save();c.transform(dx,dy,0,cz,...proj(x,y,z))
    c.fillStyle=mat;c.fillRect(0,0,len,height)
    c.fillStyle=gradient(0,0,0,height,[[0,'rgba(0,10,10,'+level+')'],[1,'rgba(0,4,8,'+(level+.16)+')']])
    c.fillRect(0,0,len,height)
    c.restore()
  }
  function slab(x0,x1,z,height,mat,shade){
    if(x1<=x0)return
    face(x0,D,x1-x0,z,height,ax,ay,mat,.23)
    face(x1,0,D,z,height,bx,by,mat,.41)
    top(x0,x1,z,mat,shade)
    rod([[x0,D,z],[x1,D,z]],1.5,'#ffffff62')
    rod([[x1,0,z],[x1,D,z]],1,'#ffffff55')
  }
  function floorShadow(lift){
    c.save()
    const pts=xyz([[0,0,-depth],[W,0,-depth],[W,D,-depth],[0,D,-depth]])
    for(const [blur,x,y,alpha] of [[42,-15,32,.21],[15,0,6,.11],[5,0,0,.15]]){
      c.shadowBlur=blur+lift;c.shadowColor='rgba(24,36,26,'+alpha+')';c.shadowOffsetY=y+lift*.4;c.shadowOffsetX=x
      path(pts);c.closePath();c.fillStyle='#acb3a7';c.fill()
    }
    c.restore()
  }
  function contact(x,z,half,alpha){
    const a=clamp(x-half,0,W),b=clamp(x+half,0,W)
    if(b<=a)return
    c.save();c.transform(ax,ay,bx,by,...proj(0,0,z))
    c.fillStyle=gradient(x-half,0,x+half,0,[[0,'rgba(0,10,5,0)'],[.53,'rgba(0,10,5,'+alpha+')'],[1,'rgba(0,10,5,0)']])
    c.fillRect(a,0,b-a,D);c.restore()
  }
  const metal=[[0,'#252d2c'],[.07,'#737e7c'],[.20,'#d7dddb'],[.26,'#8a9494'],[.40,'#353d3b'],[.53,'#657377'],[.72,'#f5fcff'],[.77,'#ffffff'],[.82,'#bac3c0'],[1,'#46514f']]
  const graphite=[[0,'#0c1012'],[.53,'#242b2c'],[.85,'#525d60'],[1,'#252e2c']]
  const foam=[[0,'#716e62'],[.38,'#d0c9ae'],[.75,'#fffdf1'],[1,'#cbc3ab']]
  // Cylinders project onto two tangent screen lines and elliptical endcaps.
  function drum(x,y,z,length,r,mat,rotation=0){
    c.save()
    const a=Math.hypot(bx,by),b=sqrt(1-a*a),len=length*a
    c.translate(...proj(x,y,z));c.rotate(Math.atan2(by,bx))
    function cap(cx,radius,clr){
      c.beginPath();c.ellipse(cx,0,radius*b,radius,0,0,2*PI);c.fillStyle=clr;c.fill()
    }
    const g=gradient(0,-r,0,r,mat)
    cap(0,r,g);c.fillStyle=g;c.fillRect(-.2,-r,len+.2,2*r)
    if(mat===metal){
      for(let i=0;i<r*2;i++){
        c.fillStyle=i%2?'#161e2110':'#fff2';c.fillRect(0,i-r,len,.5)
      }
      for(let i=0;i<3;i++){
        c.fillStyle='#fff7';c.fillRect(i*3,-r,1,2*r)
        c.fillStyle='#0c211e3d';c.fillRect(len-i*3,-r,1,2*r)
      }
    }
    cap(len,r,'#182326')
    cap(len,r*.955,gradient(len-r*b,0,len+r*b,0,mat===graphite?graphite:metal))
    cap(len,r*.80,mat===foam?'#d6cdb6':'#202929')
    if(mat!==graphite)cap(len,r*.71,gradient(len-r*b,0,len+r*b,0,mat))
    for(let i=0;i<6;i++){
      const t=rotation+i*PI/3;c.beginPath();c.ellipse(len+r*b*.53*cos(t),r*.53*sin(t),r*.052,r*.067,0,0,2*PI)
      c.fillStyle=mat===graphite?'#7f8b8d':'#243033';c.fill()
    }
    cap(len,r*.25,'#141b1b');cap(len,r*.15,'#95a2a2');c.restore()
  }
  function prime(x,lift){
    const z=23+lift
    contact(x,4,64,.4)
    drum(x,0,z,D,21,foam,x/21)
    rod([[x,5,z],[x,-20,z],[x-64,-20,z+24],[x-64,268,z+24],[x-129,268,z+73]],8,'#66777b')
    rod([[x-92,268,z+45],[x-158,268,z+98]],21,'#171f20')
    rod([[x-101,268,z+53],[x-146,268,z+89]],22,'#b1da42')
    rod([[x-158,268,z+98],[x-245,268,z+190]],12,'#414f51')
    rod([[x-158,268,z+102],[x-245,268,z+194]],3,'#aeb9b7')
  }
  function hotRoller(x,lift){
    const z=66+lift
    contact(x,30,128,.44)
    contact(x,30,40,.65)
    bar([x,0,z],[x+93,0,z+12],14)
    drum(x,6,z,D-12,43,metal,-x/43)
    // Front yoke, triangulated braces, cross tie and heater controller.
    bar([x,D+6,z],[x+83,D+6,z+12],15)
    bar([x+83,0,z+12],[x+83,D+6,z+12],16)
    for(const y of [0,D])bar([x+83,y,z+12],[x+240,D*.5,z+122],14)
    bar([x+157,D*.245,z+64],[x+157,D*.755,z+64],9)
    // The hinged pole tilts upright at the far edge of the pass.
    const angle=.62+.935*ramp(x,400,W)
    const gripX=x+234+250*cos(angle),gripZ=z+118+250*sin(angle)
    bar([x+232,D*.5,z+117],[gripX,D*.5,gripZ],15)
    bar([gripX,D*.5-68,gripZ],[gripX,D*.5+68,gripZ],21)
    for(const y of [D*.5-68,D*.5+17])drum(gripX,y,gripZ,51,11,graphite)
    const q=83
    poly([[x+q-18,218,z+36],[x+q+18,218,z+36],[x+q+18,311,z+36],[x+q-18,311,z+36]],'#eceee7','#778586')
    poly([[x+q+18,218,z+36],[x+q+18,311,z+36],[x+q+18,311,z+8],[x+q+18,218,z+8]],'#b5c3c1','#63706c')
    poly([[x+q-18,311,z+36],[x+q+18,311,z+36],[x+q+18,311,z+8],[x+q-18,311,z+8]],'#89948e')
    poly([[x+73,280,z+37],[x+93,280,z+37],[x+93,300,z+37],[x+73,300,z+37]],'#e44c18','#36271f',2)
    drum(x,D+2,z,11,11,graphite)
  }
  function paver(x,lift){
    const z=lift
    const lo=x-15,hi=x+145,back=15,front=D-15
    contact(x+48,3,152,.46)
    const handle=y=>{
      bar([x+28,y,z+65],[x-95,y,z+176],11)
      bar([x-95,y,z+176],[x-116,y,z+192],16)
    }
    handle(16)
    bar([x-116,16,z+192],[x-116,D-16,z+192],13)
    bar([x,0,z+41],[x,D,z+41],10)
    drum(x+89,0,z+32,30,30,graphite)
    poly([[lo,back,z+160],[hi,back,z+160],[hi-30,back,z+39],[x+5,back,z+39]],'#21292c')
    poly([[lo,back,z+160],[lo,front,z+160],[x+6,front,z+38],[x+6,back,z+38]],'#0c1414')
    poly([[lo+8,back+5,z+131],[hi-7,back+5,z+131],[hi-7,front-3,z+131],[lo+8,front-3,z+131]],tint(color,.72))
    const rng=random(646)
    for(let i=0;i<1250;i++){
      const dx=rng()*142,dy=rng()*(D-39),h=131+rng()*6+16*sin(dx/142*PI)*sin(dy/500*PI)
      c.fillStyle=tint(color,rng()*.83+.47)
      c.fillRect(...proj(lo+8+dx,back+6+dy,z+h),4,3.5)
    }
    const g=gradient(...proj(hi,0,z+160),...proj(hi,D,z+50),graphite)
    poly([[hi,back,z+160],[hi,front,z+160],[hi-28,front,z+31],[hi-28,back,z+31]],g,'#111b1b',3)
    poly([[lo,front,z+160],[hi,front,z+160],[hi-28,front,z+31],[x+3,front,z+31]],'#191e21','#040908',2)
    for(const i of [lo,hi])bar([i,0,z+160],[i,D,z+160],7)
    bar([lo,front,z+160],[hi,front,z+160],6)
    handle(D-12)
    drum(x+28,front,z+65,15,11,metal)
    for(let i=0;i<4;i++)drum(hi-18-i*33,front,z+139,4,4,metal)
    drum(x+89,D-33,z+32,36,30,graphite,x/30)
    drum(x+89,D+3,z+32,6,13,metal)
  }
  // Dust is pushed to the near edge by a stiff deck brush. Seeking backwards
  // returns each particle to the same place, including mid-bounce.
  function clean(x,opacity,lift){
    const r=random(192)
    c.save()
    c.globalAlpha=opacity
    contact(x,0,63,.26)
    for(let i=0;i<690;i++){
      const start=r()*W,y=r()*D,spread=r(),s=.8+spread*3.5
      const bounce=clamp((start-x)*.034)
      const px=min(start,x-23-spread*58*bounce)
      if(px<1)continue
      const elevation=bounce*(6+8*sin((x+start)*.1)+r()*4)
      c.fillStyle=i%2?'#635f5199':'#463c2a70'
      c.fillRect(...proj(px,y,elevation),s*1.6,s)
    }
    const z=lift
    poly([[x+16,0,z+26],[x+16,D,z+26],[x+25,D,z],[x+25,0,z]],'#33332b')
    for(let i=0;i<214;i++){
      const y=D*i/214
      rod([[x+16,y,z+25],[x+22+r()*5,y,z+r()*3]],1.6,i%3?'#656355':'#9a936c')
    }
    poly([[x-17,0,z+43],[x+17,0,z+43],[x+17,D,z+43],[x-17,D,z+43]],'#efb364')
    poly([[x+17,0,z+43],[x+17,D,z+43],[x+17,D,z+24],[x+17,0,z+24]],'#9b6531')
    poly([[x-17,D,z+43],[x+17,D,z+43],[x+17,D,z+24],[x-17,D,z+24]],'#895726')
    poly([[x-16,D,z+24],[x+17,D,z+24],[x+25,D,z],[x-8,D,z]],'#33352e')
    bar([x,268,z+43],[x+246,268,z+301],14)
    rod([[x+198,268,z+252],[x+246,268,z+301]],18,'#273130')
    rod([[x+211,268,z+265],[x+226,268,z+280]],19,'#b1da42')
    c.restore()
  }
  function crumbs(x,t){
    const r=random(35)
    for(let i=0;i<385;i++){
      const u=(r()+t*2.7)%1,size=2+r()*4,delta=(20+r()*56)
      const dx=x-u*delta,y=r()*D
      const height=39+u*(1-u)*(32+r()*55)
      if(dx<0)continue
      c.fillStyle=tint(color,.52+r()*.81,4)
      const [px,py]=proj(dx,y,height)
      c.fillRect(px,py,size,size*.9)
      c.fillStyle='#ffffff38';c.fillRect(px,py,size,1.3)
    }
  }
  // Painted arcs are clipped to the finished upper plane. Diameters and
  // angles come from the same projection as the physical terrain.
  function markings(t){
    c.save()
    c.transform(ax,ay,bx,by,...proj(0,0,24))
    c.beginPath();c.rect(0,0,W,D);c.clip()
    c.lineWidth=22;c.strokeStyle='#fffffaf0';c.lineCap='butt'
    for(let i=0;i<2;i++){
      const p=ramp(t,14.16+i*.24,15.47+i*.24)
      if(p===0)continue
      c.beginPath()
      c.arc(857,626,488+i*157,PI+.02,PI+.02+1.445*p)
      c.stroke()
    }
    c.restore()
  }
  const soft=[[0,'#ffffff23'],[.58,'#f6ffe910'],[1,'#1e321710']]
  const finished=[[0,'#c0f3df36'],[.36,'#f5fff503'],[1,'#052a1313']]
  function draw(t){
    c.clearRect(0,0,1160,810)
    c.save()
    // Give the spreader's handle headroom as it enters from the back corner.
    const room=ramp(t,4.7,5.88)*(1-ramp(t,6.54,8.08))
    c.translate(580,421+22*room);c.scale(.962,.962);c.translate(-580,-405)
    floorShadow(0)
    slab(0,W,0,depth,concrete,gradient(0,0,W,D,soft))
    if(t<2.6){
      const a=ramp(t,0,.32)*(1-ramp(t,2.2,2.6))
      clean(W*(1-ramp(t,.24,2.29)),a,54*(1-a))
    }
    if(t>=2.6){
      const x=W*ramp(t,2.9,5.58)
      const sheen=gradient(x-214,0,x,0,[[0,'#fff8c310'],[.7,'#fffcdd59'],[1,'#a882460a']])
      slab(0,x,4,4,primer,sheen)
      if(t<5.9){
        const a=ramp(t,2.6,2.94)*(1-ramp(t,5.56,5.9))
        c.save();c.globalAlpha=a;prime(x,(1-a)*44);c.restore()
      }
    }
    if(t>=5.9){
      const spread=W*ramp(t,6.3,10.08)
      const roll=W*(1-ramp(t,10.84,13.95))
      slab(0,min(spread,roll),38,34,rough,gradient(0,0,W,D,soft))
      if(t<10.5){
        const a=ramp(t,5.9,6.29)*(1-ramp(t,10.06,10.5))
        c.save();c.globalAlpha=a
        crumbs(spread,t)
        paver(spread,(1-a)*30)
        c.restore()
      }else{
        slab(roll,W,24,20,pressed,gradient(0,0,W,D,finished))
        if(t<14.32){
          const a=ramp(t,10.5,10.88)*(1-ramp(t,13.93,14.32))
          c.save();c.globalAlpha=a;hotRoller(roll,(1-a)*72);c.restore()
        }
        if(t>14.16)markings(t)
      }
    }
    c.restore()
  }

  const scrub=region.querySelector('#scrub'),play=region.querySelector('#playback')
  const timing=region.querySelector('#timing'),model=region.querySelector('.model')
  const modal=document.querySelector('dialog')
  const total=16,ends=[2.6,5.9,10.5,16.1]
  let time=reduce.matches?total:0,playing=!reduce.matches,stage=-1,prev=-1
  let frame=0,last=0,visible=false,ready=false,painted=-1
  let pending=0
  // Precompute textures during idle time, before the machine reaches the slab.
  function warmTextures(){
    clearTimeout(pending)
    pending=setTimeout(()=>{
      if(!visible||painted===window.finish.index)return
      changePigment(window.finish)
      painted=window.finish.index
    },100)
  }
  const captions=steps.map(s=>s.nextElementSibling)
  captions.forEach((p,i)=>{p.dataset.title=steps[i].lastChild.textContent})
  function fit(){
    // Measure intrinsic text, not the height of a currently open description.
    const height=Math.max(...captions.map(p=>{
      const copy=p.cloneNode(true)
      copy.style.cssText='height:auto;opacity:0;transition:none;position:absolute;pointer-events:none;width:'+p.clientWidth+'px'
      p.after(copy)
      const h=copy.scrollHeight
      copy.remove()
      return h
    }))
    region.style.setProperty('--text-height',(height+17)+'px')
  }
  function display(){
    if(!ready)return
    if(painted!==window.finish.index&&time>=5.9){
      changePigment(window.finish)
      painted=window.finish.index
    }
    draw(time)
    const step=ends.findIndex(end=>time<end)
    if(step!==stage){
      stage=step
      steps.forEach((s,i)=>s.setAttribute('aria-pressed',i===stage))
    }
    const tenth=Math.floor(time*10)
    if(tenth!==prev){
      prev=tenth
      scrub.value=tenth
      scrub.style.setProperty('--progress',(tenth/1.6)+'%')
      scrub.setAttribute('aria-valuetext',captions[stage].dataset.title+', '+Math.floor(time)+' с из 16')
      timing.textContent='0:'+String(Math.floor(time)).padStart(2,'0')+' / 0:16'
    }
  }
  function tick(now){
    frame=0
    if(last)time=min(total,time+min(80,now-last)*.001)
    last=now
    display()
    if(time>=total){playing=false;sync()}
    else frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame);frame=last=0
    const [icon,label]=playing?['pause','Приостановить укладку']:time>=total?['replay','Повторить укладку']:['play','Продолжить укладку']
    play.querySelector('use').setAttribute('href','#'+icon)
    play.setAttribute('aria-label',label)
    if(playing&&visible&&!document.hidden&&!modal?.open)frame=requestAnimationFrame(tick)
  }
  function seek(t,run=false){
    time=clamp(t,0,total)
    playing=run
    display();sync()
  }
  function prepare(){
    if(ready)return
    concrete=makeSurface(0,[193,191,183])
    primer=makeSurface(0,[140,128,101])
    ready=true
    region.classList.add('js-scene')
    region.querySelector('.playbar').hidden=false
    fit()
    display();sync()
  }
  steps.forEach((s,i)=>s.addEventListener('click',()=>{prepare();seek([1.24,4.31,8.38,12.47][i])}))
  scrub.addEventListener('input',()=>seek(Number(scrub.value)*.1))
  play.addEventListener('click',()=>seek(time>=total?0:time,!playing))
  document.querySelector('.watch').addEventListener('click',()=>seek(0,true))
  document.querySelector('.sample-link').addEventListener('click',()=>seek(total))
  document.addEventListener('pigment',()=>{
    if(visible&&time<6.3&&region.contains(document.activeElement))seek(8.25,playing)
    else if(visible){display();warmTextures()}
  })
  document.addEventListener('visibilitychange',sync)
  if(modal)new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['open']})
  reduce.addEventListener('change',()=>{if(reduce.matches)seek(total)})
  window.addEventListener('resize',()=>{if(ready)fit()})
  document.fonts.ready.then(()=>{if(ready)fit()})
  // Settle the layout before the model becomes visible.
  prepare()
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting&&e.intersectionRatio>=.40
    if(visible){display();warmTextures()}
    sync()
  },{threshold:[0,.4]}).observe(model)
})()
