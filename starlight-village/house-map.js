import {villagePainter} from './landscape.js?v=0.6.8'

const pitchX=1650,pitchY=1120,limit=50
const courtyards=[
  [304,304,9,.15],[817,284,8,.42],[1319,340,8,.15],
  [348,788,8,.4],[845,781,8,.09],[1322,785,9,.34]
]
const cap=(number,min,max)=>Math.max(min,Math.min(number,max))

export function villageLayout(households){
  const count=Math.max(1,Math.ceil(households.length/limit))
  const columns=Math.min(count,Math.ceil(Math.sqrt(count*1.25)))
  const rows=Math.ceil(count/columns)
  const width=columns*pitchX,height=rows*pitchY
  const blocks=[],links=[],homes=new Map()
  for(let index=0;index<count;index++){
    const from=index*limit
    const row=Math.floor(index/columns),column=index%columns
    const lastWidth=Math.min(columns,count-row*columns)
    const x=(column+(columns-lastWidth)/2)*pitchX,y=row*pitchY
    const block={index,x,y,anchor:{x:x+pitchX/2,y:y+pitchY*.49},homes:[],courts:[]}
    const occupied=Math.min(limit,households.length-from)
    let local=0,capacitySoFar=0
    for(const [cx,cy,capacity,phase] of courtyards){
      const variant=index+capacitySoFar
      const court={x:x+cx+Math.sin(variant*4.3)*44,y:y+cy+Math.cos(variant*3.7)*38,homes:[]}
      const lots=Math.floor((capacitySoFar+capacity)*occupied/limit)-Math.floor(capacitySoFar*occupied/limit)
      capacitySoFar+=capacity
      for(let lot=0;lot<lots;lot++,local++){
        const entry=households[from+local]
        const angle=lot/lots*Math.PI*2+phase+(index%6)*.16
        const radius=1+.04*Math.sin(lot*13+index)
        const home={...entry,x:court.x+172*Math.cos(angle)*radius,y:court.y+144*Math.sin(angle)*radius}
        court.homes.push(home)
        block.homes.push(home)
        homes.set(home.person.uid,home)
      }
      if(court.homes.length)block.courts.push(court)
    }
    blocks.push(block)
    if(column)links.push([blocks[index-1].anchor,block.anchor])
    if(row)links.push([blocks[index-columns].anchor,block.anchor])
  }
  return {width,height,blocks,links,homes,blockWidth:pitchX,blockHeight:pitchY}
}

export function cameraBounds(layout,viewport,scale){
  const left=Math.min(layout.width/2,viewport.width/scale/2)
  const top=Math.min(layout.height/2,viewport.height/scale/2)
  return {left,right:layout.width-left,top,bottom:layout.height-top}
}

export function mountHouseMap(root,households,{label,districtLabel,selection}){
  const layout=villageLayout(households)
  const viewport=root.querySelector('.houseMapViewport')
  const canvas=viewport.querySelector('canvas'),layer=viewport.querySelector('.villageTargets')
  const out=root.querySelector('[data-house-zoom="out"]')
  const reset=root.querySelector('[data-house-zoom="fit"]')
  const into=root.querySelector('[data-house-zoom="in"]')
  const levelLabel=root.querySelector('.houseMapLevel')
  const lease=new AbortController()
  const events={signal:lease.signal}
  const buttons=new Map(),pointers=new Map()
  const camera={x:layout.width/2,y:layout.height/2,scale:0}
  const size={width:0,height:0}
  let fit,maximum,frame=0,paint,paintedScene,drawId=0,dragged=false,selected=selection

  function refresh(){
    if(!frame)frame=requestAnimationFrame(render)
  }
  function redraw(){
    const bounds=cameraBounds(layout,size,camera.scale)
    camera.x=cap(camera.x,bounds.left,bounds.right)
    camera.y=cap(camera.y,bounds.top,bounds.bottom)
    const atFit=camera.scale<=fit*1.001
    const atMax=camera.scale>=maximum*.999
    viewport.classList.toggle('houseMapZoomed',!atFit)
    root.dataset.houseZoom=atFit?'0':'1'
    levelLabel.textContent=Math.round(camera.scale/fit*100)+'%'
    out.disabled=reset.disabled=atFit
    into.disabled=atMax
    if(atMax&&document.activeElement===into)out.focus({preventScroll:true})
    if(atFit&&(document.activeElement===out||document.activeElement===reset)&&!into.disabled)into.focus({preventScroll:true})
    refresh()
  }
  function fitAll(){
    camera.x=layout.width/2;camera.y=layout.height/2;camera.scale=fit
    redraw()
  }
  function resize(){
    const width=viewport.clientWidth,height=viewport.clientHeight
    if(!width||!height||(width===size.width&&height===size.height))return
    const zoom=fit?camera.scale/fit:1
    size.width=width;size.height=height
    fit=Math.min(width/layout.width,height/layout.height)
    maximum=Math.max(fit,2.6)
    camera.scale=cap(fit*zoom,fit,maximum)
    const density=Math.min(devicePixelRatio||1,2)
    canvas.width=Math.round(width*density);canvas.height=Math.round(height*density)
    redraw()
  }
  function zoom(value,x=size.width/2,y=size.height/2){
    if(!fit)return
    const to=cap(value,fit,maximum)
    if(to===camera.scale)return
    camera.x+=(x-size.width/2)*(1/camera.scale-1/to)
    camera.y+=(y-size.height/2)*(1/camera.scale-1/to)
    camera.scale=to
    redraw()
  }
  function pan(dx,dy){
    camera.x+=dx/camera.scale;camera.y+=dy/camera.scale
    redraw()
  }
  function centerOn(point,scale){
    camera.x=point.x;camera.y=point.y;camera.scale=cap(scale,fit,maximum)
    redraw()
  }
  function pin(key,text,group,x,y,px,py,chosen){
    let button=buttons.get(key)
    if(!button){
      button=document.createElement('button')
      button.type='button'
      button.className=group?'villageBlock':'overviewHome'
      if(group)button.dataset.villageDistrict=key
      else button.dataset.do='person:'+key
      const caption=document.createElement('span')
      caption.className='villageName'
      caption.textContent=text
      button.title=text
      button.setAttribute('aria-label',text)
      button.append(caption)
      buttons.set(key,button)
      layer.append(button)
    }
    button.style.left=x+'px';button.style.top=y+'px'
    button.style.width=px+'px';button.style.height=py+'px'
    if(chosen)button.setAttribute('aria-current','true')
    else button.removeAttribute('aria-current')
  }
  function render(){
    frame=0
    if(!camera.scale)return
    const scale=camera.scale,ox=size.width/2-camera.x*scale,oy=size.height/2-camera.y*scale
    const region={left:-ox/scale,right:(size.width-ox)/scale,top:-oy/scale,bottom:(size.height-oy)/scale}
    const visible=layout.blocks.filter(block=>block.x<region.right&&block.x+pitchX>region.left&&
      block.y<region.bottom&&block.y+pitchY>region.top)
    const detailed=scale>=.16
    const current=new Set()
    if(paint)paint({scale,ox,oy,region,visible,size,detailed})
    for(const block of visible){
      if(!detailed){
        const {x,y}=block.anchor
        const key='district:'+block.index
        current.add(key)
        pin(key,districtLabel(block.index+1,block.homes.length),true,x*scale+ox,y*scale+oy,
          cap(pitchX*scale*.68,26,94),cap(pitchY*scale*.34,25,39),false)
        continue
      }
      for(const home of block.homes){
        const x=home.x*scale+ox,y=home.y*scale+oy
        if(x<0||x>size.width||y<0||y>size.height+50)continue
        const id=home.person.uid
        current.add(id)
        pin(id,label(home.person),false,x,y,cap(scale*112,24,170),cap(scale*120,24,185),id===selected)
      }
    }
    for(const [key,button] of buttons)if(!current.has(key)){
      if(button===document.activeElement)viewport.focus({preventScroll:true})
      button.remove();buttons.delete(key)
    }
  }

  into.onclick=()=>zoom(camera.scale*1.45)
  out.onclick=()=>zoom(camera.scale/1.45)
  reset.onclick=fitAll
  viewport.addEventListener('keydown',event=>{
    if(event.target!==viewport)return
    const move={ArrowLeft:[-55,0],ArrowRight:[55,0],ArrowUp:[0,-55],ArrowDown:[0,55]}[event.key]
    if(move)pan(...move)
    else if(event.key==='+'||event.key==='=')zoom(camera.scale*1.45)
    else if(event.key==='-')zoom(camera.scale/1.45)
    else if(event.key==='Home')fitAll()
    else return
    event.preventDefault()
  },events)
  viewport.addEventListener('wheel',event=>{
    if(!event.ctrlKey)return
    event.preventDefault()
    const rect=viewport.getBoundingClientRect()
    zoom(camera.scale*(event.deltaY<0?1.2:1/1.2),event.clientX-rect.left,event.clientY-rect.top)
  },{...events,passive:false})
  viewport.addEventListener('pointerdown',event=>{
    if(event.button!==0)return
    if(!pointers.size)dragged=false
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY})
  },events)
  viewport.addEventListener('pointermove',event=>{
    const from=pointers.get(event.pointerId)
    if(!from)return
    const dx=event.clientX-from.x,dy=event.clientY-from.y
    if(!dragged&&Math.hypot(dx,dy)<5)return
    const other=[...pointers].find(([id])=>id!==event.pointerId)?.[1]
    if(!viewport.hasPointerCapture(event.pointerId))viewport.setPointerCapture(event.pointerId)
    dragged=true
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY})
    if(other){
      const previous=Math.hypot(from.x-other.x,from.y-other.y)
      const next=Math.hypot(event.clientX-other.x,event.clientY-other.y)
      const rect=viewport.getBoundingClientRect()
      if(previous>1)zoom(camera.scale*next/previous,(other.x+event.clientX)/2-rect.left,(other.y+event.clientY)/2-rect.top)
    }else pan(-dx,-dy)
  },events)
  for(const type of ['pointerup','pointercancel','lostpointercapture','pointerleave']){
    viewport.addEventListener(type,event=>{
      if(type!=='pointerleave'||!viewport.hasPointerCapture(event.pointerId))pointers.delete(event.pointerId)
    },events)
  }
  viewport.addEventListener('click',event=>{
    if(dragged&&event.detail){
      dragged=false
      event.preventDefault();event.stopImmediatePropagation()
      return
    }
    const key=event.target.closest('[data-village-district]')?.dataset.villageDistrict
    if(!key)return
    const block=layout.blocks[Number(key.split(':')[1])]
    centerOn(block.anchor,Math.max(.19,Math.min(size.width/pitchX,size.height/pitchY)*1.04))
    viewport.focus({preventScroll:true})
  },{...events,capture:true})

  const observer=new ResizeObserver(resize)
  observer.observe(viewport)
  resize()
  function draw(scene){
    const key=[scene.season,scene.night,scene.weather,scene.festival].join('|')
    if(key===paintedScene)return
    paintedScene=key
    root.dataset.villageSeason=scene.season
    const id=++drawId
    villagePainter(canvas,layout,scene).then(result=>{
      if(lease.signal.aborted||id!==drawId)return
      paint=result
      root.dataset.houseArt=paint?'ready':'missing'
      if(!paint)paintedScene=undefined
      refresh()
    }).catch(()=>{
      if(lease.signal.aborted||id!==drawId)return
      paintedScene=undefined
      root.dataset.houseArt='missing'
    })
  }
  function select(id,center=false){
    selected=id
    const home=layout.homes.get(id)
    if(center&&home&&fit)centerOn(home,Math.max(camera.scale,.42))
    else refresh()
  }
  function release(){
    lease.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
    canvas.width=0;canvas.height=0
  }
  return {draw,select,release}
}
