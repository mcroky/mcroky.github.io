import {drawExpandedVillage,villageSize} from './landscape.js?v=0.6.7'

const {width,height}=villageSize
const perPage=50
const zoomLevels=[1,1.5,2,3,4,6,8]

export function householdPage(households,requested){
  const pages=Math.max(1,Math.ceil(households.length/perPage))
  const page=Math.max(0,Math.min(requested,pages-1))
  const start=page*perPage
  return {page,pages,households:households.slice(start,start+perPage)}
}

export function housePlots(count){
  const columns=Math.max(1,Math.min(10,Math.ceil(Math.sqrt(count*2))))
  const rows=Math.ceil(count/columns)
  const across=Math.min(174,1460/Math.max(1,columns-1))
  const down=Math.min(160,640/Math.max(1,rows-1))
  return Array.from({length:count},(_,index)=>{
    const row=Math.floor(index/columns)
    const occupied=Math.min(columns,count-row*columns)
    const x=width/2+(index%columns-(occupied-1)/2)*across+(row%2?13:-13)
    const y=height/2+27+(row-(rows-1)/2)*down+((index%columns)%3-1)*6
    return {x,y,left:x/width*100,top:y/height*100,row}
  })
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
  let level=0,drag,dragged=false,drawId=0,paintedScene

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
  function draw(scene){
    const key=[scene.season,scene.night,scene.weather,scene.festival,scene.still].join('|')
    if(key===paintedScene)return
    paintedScene=key
    root.dataset.villageSeason=scene.season
    const id=++drawId
    const isCurrent=()=>!lease.signal.aborted&&id===drawId
    const finish=ready=>{
      if(!isCurrent())return
      root.dataset.houseArt=ready?'ready':'missing'
      if(!ready)paintedScene=undefined
    }
    drawExpandedVillage(canvas,households,plots,scene,isCurrent).then(finish,()=>finish(false))
  }
  function release(){
    lease.abort()
    canvas.width=0;canvas.height=0
  }
  return {draw,release}
}
