import {building,rankOf,artReady} from './landscape.js'
import {character} from './life.js'

const width=1000,height=650
const perPage=50
const zoomLevels=[1,1.5,2,3,4]

export function householdPage(households,requested){
  const pages=Math.max(1,Math.ceil(households.length/perPage))
  const page=Math.max(0,Math.min(requested,pages-1))
  const start=page*perPage
  return {page,pages,households:households.slice(start,start+perPage)}
}

export function housePlots(count){
  const columns=Math.max(1,Math.min(10,Math.ceil(Math.sqrt(count*2))))
  const rows=Math.ceil(count/columns)
  const across=Math.min(140,746/Math.max(1,columns-1))
  const down=Math.min(114,402/Math.max(1,rows-1))
  return Array.from({length:count},(_,index)=>{
    const row=Math.floor(index/columns)
    const occupied=Math.min(columns,count-row*columns)
    const x=width/2+(index%columns-(occupied-1)/2)*across
    const y=height/2+30+(row-(rows-1)/2)*down
    return {x,y,left:x/width*100,top:y/height*100,row}
  })
}

function paint(canvas,households,plots){
  const ctx=canvas.getContext('2d')
  if(!ctx)return false
  canvas.width=width*2
  canvas.height=height*2
  ctx.scale(2,2)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  const streets=new Map()
  for(const plot of plots){
    const street=streets.get(plot.row)
    if(street)street.end=plot.x
    else streets.set(plot.row,{start:plot.x,end:plot.x,y:plot.y+9})
  }
  const lanes=[...streets.values()]
  const avenue=width/2
  for(const [line,color] of [[16,'#9c7530aa'],[12,'#f2cb7e'],[7,'#ffe4a1']]){
    ctx.lineWidth=line
    ctx.strokeStyle=color
    ctx.beginPath()
    ctx.moveTo(avenue,lanes[0].y)
    ctx.lineTo(avenue,height-68)
    for(const lane of lanes){
      ctx.moveTo(Math.min(avenue,lane.start-16),lane.y)
      ctx.lineTo(Math.max(avenue,lane.end+16),lane.y)
    }
    ctx.stroke()
  }
  for(const [index,{person,slot}] of households.entries()){
    const {x,y}=plots[index]
    ctx.fillStyle='#28452955'
    ctx.beginPath()
    ctx.ellipse(x,y-1,28,6,0,0,Math.PI*2)
    ctx.fill()
    building(ctx,character(slot).style,rankOf(person.total),x,y,68)
  }
  return true
}

export function mountHouseMap(root,households,plots){
  const viewport=root.querySelector('.houseMapViewport')
  const plot=root.querySelector('.houseMapPlot')
  const canvas=plot.querySelector('canvas')
  const out=root.querySelector('[data-house-zoom="out"]')
  const reset=root.querySelector('[data-house-zoom="fit"]')
  const into=root.querySelector('[data-house-zoom="in"]')
  const levelLabel=root.querySelector('.houseMapLevel')
  const lease=new AbortController()
  const watch={signal:lease.signal}
  let level=0,drag,dragged=false

  function zoom(next,x=viewport.clientWidth/2,y=viewport.clientHeight/2){
    next=Math.min(zoomLevels.length-1,Math.max(0,next))
    if(next===level)return
    const focusX=(viewport.scrollLeft+x)/plot.offsetWidth
    const focusY=(viewport.scrollTop+y)/plot.offsetHeight
    level=next
    const scale=zoomLevels[level]*100+'%'
    plot.style.setProperty('--house-map-scale',scale)
    viewport.classList.toggle('houseMapZoomed',level>0)
    viewport.scrollTo(focusX*plot.offsetWidth-x,focusY*plot.offsetHeight-y)
    out.disabled=reset.disabled=level===0
    into.disabled=level===zoomLevels.length-1
    if(into.disabled&&document.activeElement===into)out.focus({preventScroll:true})
    if(level===0&&(document.activeElement===out||document.activeElement===reset))into.focus({preventScroll:true})
    levelLabel.textContent=scale
    root.dataset.houseZoom=String(level)
  }
  into.onclick=()=>zoom(level+1)
  out.onclick=()=>zoom(level-1)
  reset.onclick=()=>zoom(0)
  viewport.addEventListener('keydown',event=>{
    if(event.target!==viewport)return
    const next={'+':level+1,'=':level+1,'-':level-1,Home:0}[event.key]
    if(next===undefined)return
    event.preventDefault()
    zoom(next)
  },watch)
  viewport.addEventListener('wheel',event=>{
    if(!event.ctrlKey)return
    event.preventDefault()
    const bounds=viewport.getBoundingClientRect()
    zoom(level+(event.deltaY<0?1:-1),event.clientX-bounds.left,event.clientY-bounds.top)
  },{...watch,passive:false})
  viewport.addEventListener('pointerdown',event=>{
    dragged=false
    if(!level||event.pointerType!=='mouse'||event.button!==0)return
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop}
  },watch)
  viewport.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return
    const x=event.clientX-drag.x,y=event.clientY-drag.y
    if(!dragged&&Math.hypot(x,y)<5)return
    if(!dragged)viewport.setPointerCapture(event.pointerId)
    dragged=true
    viewport.scrollTo(drag.left-x,drag.top-y)
  },watch)
  for(const type of ['pointerup','pointercancel','pointerleave'])viewport.addEventListener(type,()=>{
    if(type!=='pointerleave'||!dragged)drag=null
  },watch)
  viewport.addEventListener('click',event=>{
    if(!dragged||!event.detail)return
    dragged=false
    event.preventDefault()
    event.stopImmediatePropagation()
  },{...watch,capture:true})
  artReady().then(()=>{
    if(!lease.signal.aborted&&paint(canvas,households,plots))root.dataset.houseArt='ready'
  }).catch(()=>{})
  return ()=>lease.abort()
}
