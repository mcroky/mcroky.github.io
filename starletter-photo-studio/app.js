import {items,drawItem} from './items.js'
import {languages,translate} from './lang.js'
import {
  formats, draft, beginPhoto, settlePhoto, clearDraft, readPhoto, maxLayers,
  layerFor, selectedLayer, moveLayer, movePhoto, hitLayer, drawScene, encode
} from './editor.js'

const get=id=>document.getElementById(id)
const scene=get('scene'), file=get('file'), layerSelect=get('layer')
const language=get('language'), guide=get('guide'), grid=get('item-grid'), filters=get('filters')
const type=get('type'), download=get('download'), dialog=get('support-dialog')
const drafts={profile:draft(),banner:draft()}, assets={}
const pendingArt=new Set(['profile','banner'])
const categories=['all','glasses','jewelry','makeup','decor']
let mode='profile', category='all', serial=0, pointer=null, saving=false
let locale=languages.includes(navigator.language.split('-')[0])?navigator.language.split('-')[0]:'ko'
let status=null
const t=key=>translate(locale,key)
const current=()=>drafts[mode]
const dimensions=()=>formats[mode]
const canDownload=()=>!saving&&!current().request&&(!!current().photo||!pendingArt.has(mode))

function message(key,error=false){
  status=key?{key,error}:null
  showMessage()
}

function showMessage(){
  const note=get('message')
  const loading=current().request&&!status
  note.textContent=status?t(status.key):loading?t('loading'):''
  note.classList.toggle('error',!!status?.error)
  download.disabled=!canDownload()
}

function draw(){
  const work=current()
  drawScene(scene,mode,work,assets)
  const layer=selectedLayer(work)
  if(!layer)return
  const {width,height}=dimensions()
  const size=Math.min(width,height)*layer.size
  const ctx=scene.getContext('2d')
  ctx.save()
  ctx.translate(layer.x*width,layer.y*height)
  ctx.rotate(layer.angle*Math.PI/180)
  ctx.setLineDash([5,4])
  ctx.strokeStyle='#ffe69e'
  ctx.lineWidth=2
  ctx.strokeRect(-size*.51,-size*.30,size*1.02,size*.60)
  ctx.restore()
}

function updateRanges(){
  const d=current(), layer=selectedLayer(d), size=get('size')
  const isPhoto=!layer&&!!d.photo
  size.min=layer?6:100
  size.max=layer?115:350
  size.value=String(Math.round((layer?.size??d.zoom)*100))
  size.disabled=!layer&&!isPhoto
  get('size-value').textContent=size.disabled?'—':size.value+'%'
  get('angle-field').hidden=!layer
  get('opacity-field').hidden=!layer
  if(layer){
    get('angle').value=String(layer.angle)
    get('angle-value').textContent=layer.angle+'°'
    get('opacity').value=String(Math.round(layer.opacity*100))
    get('opacity-value').textContent=get('opacity').value+'%'
  }
  get('remove').disabled=!layer
}

function setLayerOptions(){
  const d=current()
  const options=[new Option(t(d.photo?'myPhoto':'background'),'')]
  d.layers.forEach((layer,i)=>options.push(new Option((i+1)+' · '+t(layer.kind),String(layer.id))))
  layerSelect.replaceChildren(...options)
  layerSelect.value=d.selected===null?'':String(d.selected)
  updateRanges()
}

function preview(){
  const d=current()
  const {width,height}=dimensions()
  for(const name of Object.keys(formats))get(name).setAttribute('aria-pressed',String(name===mode))
  get('frame').classList.toggle('banner',mode==='banner')
  get('crop-guide').hidden=!guide.checked
  get('dimensions').textContent=width+' × '+height+' px'
  get('image-label').textContent=t(d.photo?'myPhoto':'sample')
  setLayerOptions()
  showMessage()
  draw()
}

function showItems(){
  const buttons=[]
  for(const kind of categories){
    const button=document.createElement('button')
    button.type='button'
    button.dataset.category=kind
    button.textContent=t(kind)
    button.setAttribute('aria-pressed',String(kind===category))
    buttons.push(button)
  }
  filters.replaceChildren(...buttons)
  const tiles=[]
  for(const [kind,item] of Object.entries(items)){
    if(category!=='all'&&item.category!==category)continue
    const tile=document.createElement('button')
    tile.type='button'
    tile.dataset.kind=kind
    const thumb=document.createElement('canvas')
    thumb.width=118
    thumb.height=92
    thumb.setAttribute('aria-hidden','true')
    const ctx=thumb.getContext('2d')
    ctx.translate(59,46)
    ctx.scale(1.04,1.04)
    drawItem(ctx,item)
    const label=document.createElement('span')
    label.textContent=t(kind)
    tile.append(thumb,label)
    tiles.push(tile)
  }
  grid.replaceChildren(...tiles)
  grid.scrollTop=0
  get('item-count').textContent=String(tiles.length).padStart(2,'0')
}

function applyLanguage(){
  document.documentElement.lang=locale==='zh'?'zh-Hans':locale
  document.title=t('title')
  language.value=locale
  document.querySelectorAll('[data-i]').forEach(el=>{el.textContent=t(el.dataset.i)})
  document.querySelectorAll('[data-a]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.a)))
  showItems()
  preview()
}

function stopDrag(){
  if(pointer&&scene.hasPointerCapture(pointer.id))scene.releasePointerCapture(pointer.id)
  pointer=null
  scene.classList.remove('drag')
}

function selectMode(next){
  if(mode===next)return
  stopDrag()
  mode=next
  message(null)
  preview()
}

get('profile').addEventListener('click',()=>selectMode('profile'))
get('banner').addEventListener('click',()=>selectMode('banner'))
language.addEventListener('change',()=>{locale=language.value;applyLanguage()})
guide.addEventListener('change',()=>{get('crop-guide').hidden=!guide.checked})
get('upload').addEventListener('click',()=>file.click())

file.addEventListener('change',async()=>{
  const photo=file.files[0]
  file.value=''
  if(!photo)return
  const target=current()
  const ticket=beginPhoto(target)
  message(null)
  try{
    const decoded=await readPhoto(photo)
    if(settlePhoto(target,ticket,decoded)&&current()===target){
      stopDrag()
      message('loaded')
      preview()
    }
  }catch(error){
    if(settlePhoto(target,ticket,null)&&current()===target){
      message(['unsupported','tooLarge'].includes(error.message)?error.message:'invalidPhoto',true)
    }
  }
})

get('reset').addEventListener('click',()=>{
  stopDrag()
  clearDraft(current())
  message('resetDone')
  preview()
})
get('remove').addEventListener('click',()=>{
  const d=current()
  stopDrag()
  d.layers=d.layers.filter(layer=>layer.id!==d.selected)
  d.selected=d.layers.at(-1)?.id??null
  if(d.selected===null)layerSelect.focus()
  message('removeDone')
  preview()
})
filters.addEventListener('click',event=>{
  const button=event.target.closest('button[data-category]')
  if(!button)return
  category=button.dataset.category
  showItems()
  filters.querySelector('[aria-pressed=true]').focus()
})
grid.addEventListener('click',event=>{
  const button=event.target.closest('button[data-kind]'),d=current()
  if(!button)return
  if(d.layers.length>=maxLayers){message('layerLimit',true);return}
  stopDrag()
  const layer=layerFor(button.dataset.kind,mode,++serial)
  d.layers.push(layer)
  d.selected=layer.id
  message(null)
  preview()
})
layerSelect.addEventListener('change',()=>{
  stopDrag()
  current().selected=layerSelect.value?Number(layerSelect.value):null
  updateRanges()
  draw()
})
get('size').addEventListener('input',event=>{
  const value=Number(event.target.value)/100,d=current(),layer=selectedLayer(d)
  if(layer)layer.size=value
  else if(d.photo){d.zoom=value;movePhoto(d,dimensions(),0,0)}
  updateRanges()
  draw()
})
for(const property of ['angle','opacity']){
  get(property).addEventListener('input',event=>{
    const selected=selectedLayer(current())
    if(!selected)return
    selected[property]=Number(event.target.value)/(property==='opacity'?100:1)
    updateRanges()
    draw()
  })
}

function point(event){
  const rect=scene.getBoundingClientRect()
  return {x:(event.clientX-rect.left)/rect.width,y:(event.clientY-rect.top)/rect.height}
}

scene.addEventListener('pointerdown',event=>{
  if(pointer||event.button!==0)return
  const d=current(),p=point(event)
  const layer=hitLayer(d,dimensions(),p.x,p.y)
  d.selected=layer?.id??null
  scene.focus({preventScroll:true})
  setLayerOptions()
  draw()
  if(!layer&&!d.photo)return
  pointer={id:event.pointerId,at:p,layer}
  scene.setPointerCapture(event.pointerId)
  scene.classList.add('drag')
})
scene.addEventListener('pointermove',event=>{
  if(pointer?.id!==event.pointerId)return
  const p=point(event),dx=p.x-pointer.at.x,dy=p.y-pointer.at.y
  if(pointer.layer)moveLayer(pointer.layer,dx,dy)
  else movePhoto(current(),dimensions(),dx,dy)
  pointer.at=p
  draw()
})
for(const end of ['pointerup','pointercancel','lostpointercapture']){
  scene.addEventListener(end,event=>{if(pointer?.id===event.pointerId)stopDrag()})
}
scene.addEventListener('keydown',event=>{
  const direction={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]}[event.key]
  const d=current(),layer=selectedLayer(d)
  if(!direction||(!layer&&!d.photo))return
  event.preventDefault()
  const step=event.shiftKey ? .035 : .008
  const [dx,dy]=direction.map(value=>value*step)
  if(layer)moveLayer(layer,dx,dy)
  else movePhoto(d,dimensions(),dx,dy)
  draw()
})

download.addEventListener('click',async()=>{
  if(!canDownload())return
  saving=true
  download.disabled=true
  const format=type.value, capturedMode=mode
  // Render into a private canvas before encoding. Changes to the preview do not affect the file.
  const canvas=document.createElement('canvas')
  try{
    drawScene(canvas,capturedMode,current(),assets)
    const blob=await encode(canvas,format)
    const url=URL.createObjectURL(blob)
    const anchor=document.createElement('a')
    anchor.href=url
    anchor.download='starletter-x-'+capturedMode+'.'+format
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30_000)
    message('saved')
  }catch(error){
    message(error.message==='exportLarge'?'exportLarge':'exportError',true)
  }finally{
    saving=false
    showMessage()
    canvas.width=1
    canvas.height=1
  }
})

get('support').addEventListener('click',()=>{get('copy-status').textContent='';dialog.showModal()})
get('support-close').addEventListener('click',()=>dialog.close())
get('copy').addEventListener('click',async()=>{
  const account=get('account'),note=get('copy-status')
  try{
    await navigator.clipboard.writeText(account.value)
    note.textContent=t('copied')
  }catch{
    account.focus()
    account.select()
    note.textContent=t('manualCopy')
  }
})

applyLanguage()
for(const key of ['village','cast']){
  const art=new Image()
  art.src='./'+key+'.png'
  art.decode().then(()=>{assets[key]=art},()=>{}).finally(()=>{
    pendingArt.delete(key==='village'?'banner':'profile')
    showMessage()
    draw()
  })
}
