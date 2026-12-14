import {items,drawItem} from './items.js'
import {languages,translate} from './lang.js'
import {choices,drawDoll,drawWardrobeTile,lookNames,looks,parts} from './wardrobe.js'
import {backdrops} from './backdrops.js'
import {drawPortrait,portraitEyes,portraitFile,profileArt} from './portraits.js'
import {
  formats, draft, beginPhoto, settlePhoto, clearDraft, readPhoto, maxLayers,
  layerFor, selectedLayer, moveLayer, movePhoto, hitLayer, drawScene, encode,
  selectBackdrop, selectLook, showSource, visiblePhoto, wear
} from './editor.js'

const get=id=>document.getElementById(id)
const scene=get('scene'), file=get('file'), layerSelect=get('layer')
const language=get('language'), guide=get('guide'), grid=get('item-grid'), filters=get('filters')
const type=get('type'), download=get('download'), dialog=get('support-dialog')
const drafts={profile:draft(),banner:draft()}, assets={}
const pendingArt=new Set(), missingArt=new Set()
const categories=['all','glasses','jewelry','makeup','decor']
const dollAccessoryFit={
  glasses:[.50,.318,.58],jewelry:[.50,.355,.77],makeup:[.50,.313,.64],
  silverNose:[.51,.349,.65],goldNose:[.51,.349,.65],
  blush:[.50,.356,.66],peach:[.50,.356,.66],lips:[.50,.383,.61],coral:[.50,.383,.61],
  crown:[.50,.142,.82],crownMint:[.50,.142,.82],bow:[.62,.203,.73]
}
let mode='profile', shelf='characters', category='all', part='hair'
let bannerShelf='backdrops'
let serial=0, pointer=null, saving=false
let locale=languages.includes(navigator.language.split('-')[0])?navigator.language.split('-')[0]:'ko'
let status=null
const t=key=>translate(locale,key)
const current=()=>drafts[mode]
const dimensions=()=>formats[mode]
const sampleAsset=()=>mode==='banner'?current().backdrop:profileArt(current())
const layoutShelf=()=>mode==='banner'?bannerShelf:visiblePhoto(current())&&shelf==='wardrobe'?'accessories':shelf
const canDownload=()=>!saving&&!current().request&&
  !!(visiblePhoto(current())||assets[sampleAsset()])

function message(key,error=false){
  status=key?{key,error}:null
  showMessage()
}

function showMessage(){
  const note=get('message')
  const loading=current().request?t('loading'):!visiblePhoto(current())&&pendingArt.has(sampleAsset())?t('loadingSample'):''
  const missing=!visiblePhoto(current())&&missingArt.has(sampleAsset())
  const missingKey=mode==='banner'&&sampleAsset()!=='village'?'retryBackdrop':sampleAsset()==='portraits'?'retryPortrait':'missingArt'
  note.textContent=status?t(status.key):loading||(missing?t(missingKey):'')
  note.classList.toggle('error',!!status?.error||missing)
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
  const isPhoto=!layer&&!!visiblePhoto(d)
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
  const options=[new Option(t(visiblePhoto(d)?'myPhoto':'background'),'')]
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
  const sample=mode==='banner'&&d.backdrop!=='village'?'backdrop-'+d.backdrop:mode==='profile'&&d.sample!=='witch'?d.sample:'sample'
  get('image-label').textContent=t(visiblePhoto(d)?'myPhoto':sample)
  get('back-photo').hidden=!d.photo||!!visiblePhoto(d)
  setLayerOptions()
  showMessage()
  draw()
}

function groupControls(keys,property,active){
  const buttons=[]
  for(const kind of keys){
    const button=document.createElement('button')
    button.type='button'
    button.dataset[property]=kind
    button.textContent=t(kind)
    button.setAttribute('aria-pressed',String(kind===active))
    buttons.push(button)
  }
  filters.replaceChildren(...buttons)
  filters.hidden=!buttons.length
}

function tile(property,key,paint){
  const button=document.createElement('button')
  button.type='button'
  button.dataset[property]=key
  if(paint){
    const thumb=document.createElement('canvas')
    thumb.width=118
    thumb.height=100
    thumb.setAttribute('aria-hidden','true')
    paint(thumb.getContext('2d'))
    button.append(thumb)
  }else{
    const dash=document.createElement('span')
    dash.className='plain-tile'
    dash.setAttribute('aria-hidden','true')
    dash.textContent='—'
    button.append(dash)
  }
  const label=document.createElement('span')
  label.textContent=t(key)
  button.append(label)
  return button
}

function accessoryTiles(){
  groupControls(categories,'category',category)
  const tiles=[]
  for(const [kind,item] of Object.entries(items)){
    if(category!=='all'&&item.category!==category)continue
    tiles.push(tile('kind',kind,ctx=>{
      ctx.translate(59,50)
      ctx.scale(1.04,1.04)
      drawItem(ctx,item)
    }))
  }
  return tiles
}

function characterTiles(){
  groupControls([],'category','')
  return lookNames.map(name=>tile('look',name,ctx=>{
    ctx.fillStyle=name==='witch'?'#455044':'#365149'
    ctx.fillRect(17,8,84,84)
    if(name==='witch'){
      if(assets.cast){
        ctx.imageSmoothingEnabled=false
        ctx.drawImage(assets.cast,866,44,363,363,16,8,86,86)
      }
    }else if(name==='blank'){
      if(assets.doll)drawDoll(ctx,assets.doll,looks[name],15,7,88)
    }else if(assets.portraits)drawPortrait(ctx,assets.portraits,name,looks[name].eyes,14,5,91)
  }))
}

function backdropTiles(){
  groupControls([],'category','')
  return Object.entries(backdrops).map(([name,path])=>{
    const button=document.createElement('button')
    button.type='button'
    button.dataset.backdrop=name
    const thumbnail=new Image()
    thumbnail.src='./'+path
    thumbnail.loading='lazy'
    thumbnail.alt=''
    const label=document.createElement('span')
    label.textContent=t('backdrop-'+name)
    button.append(thumbnail,label)
    return button
  })
}

function wardrobeTiles(){
  groupControls(parts,'part',part)
  return [tile('wear','plain'),...choices[part].map(id=>tile('wear',id,ctx=>{
    if(assets.doll)drawWardrobeTile(ctx,assets.doll,part,id)
  }))]
}

function refreshSelection(){
  const d=current()
  for(const button of grid.querySelectorAll('[data-look]')){
    button.setAttribute('aria-pressed',String(!visiblePhoto(d)&&d.sample===button.dataset.look))
  }
  for(const button of grid.querySelectorAll('[data-backdrop]')){
    button.setAttribute('aria-pressed',String(!visiblePhoto(d)&&d.backdrop===button.dataset.backdrop))
  }
  for(const button of grid.querySelectorAll('[data-wear]')){
    button.setAttribute('aria-pressed',String((d.outfit[part]??'plain')===button.dataset.wear))
  }
}

function showItems(keepPosition=false){
  const active=layoutShelf(), groups=get('shelves'), scroll=grid.scrollTop
  const focused=grid.contains(document.activeElement)?document.activeElement:null
  for(const button of groups.querySelectorAll('button')){
    const name=button.dataset.shelf
    button.hidden=name!=='accessories'&&(mode==='banner'?name!=='backdrops':name==='backdrops')
    button.setAttribute('aria-pressed',String(button.dataset.shelf===active))
  }
  const tiles=active==='backdrops'?backdropTiles():active==='characters'?characterTiles():active==='wardrobe'?wardrobeTiles():accessoryTiles()
  grid.replaceChildren(...tiles)
  grid.classList.toggle('characters',active==='characters')
  grid.classList.toggle('backdrops',active==='backdrops')
  grid.scrollTop=keepPosition?scroll:0
  get('item-count').textContent=String(active==='wardrobe'?tiles.length-1:tiles.length).padStart(2,'0')
  refreshSelection()
  if(focused){
    tiles.find(candidate=>Object.entries(focused.dataset).every(([key,value])=>candidate.dataset[key]===value))?.focus({preventScroll:true})
  }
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
  showItems()
  preview()
}

get('profile').addEventListener('click',()=>selectMode('profile'))
get('banner').addEventListener('click',()=>selectMode('banner'))
language.addEventListener('change',()=>{locale=language.value;applyLanguage()})
guide.addEventListener('change',()=>{get('crop-guide').hidden=!guide.checked})
get('upload').addEventListener('click',()=>file.click())
get('back-photo').addEventListener('click',()=>{
  stopDrag()
  if(showSource(current(),'photo')){
    if(mode==='banner')bannerShelf='accessories'
    else shelf='accessories'
    message(null)
    showItems()
    preview()
    get('upload').focus({preventScroll:true})
  }
})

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
      if(mode==='banner')bannerShelf='accessories'
      else shelf='accessories'
      showItems()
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
  if(mode==='banner')bannerShelf='backdrops'
  else shelf='characters'
  showItems()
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
get('shelves').addEventListener('click',event=>{
  const button=event.target.closest('[data-shelf]')
  if(!button)return
  if(mode==='banner'){
    bannerShelf=button.dataset.shelf
    showItems()
    return
  }
  shelf=button.dataset.shelf
  if(shelf==='wardrobe'){
    stopDrag()
    if(current().sample==='witch')selectLook(current(),'blank')
    else showSource(current(),'sample')
    message(null)
  }
  showItems()
  preview()
})
filters.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(!button)return
  if(button.dataset.category)category=button.dataset.category
  else if(button.dataset.part)part=button.dataset.part
  showItems()
  filters.querySelector('[aria-pressed=true]').focus()
})
grid.addEventListener('click',event=>{
  const button=event.target.closest('button'),d=current()
  if(!button)return
  if(button.dataset.backdrop){
    stopDrag()
    const name=button.dataset.backdrop
    if(selectBackdrop(d,name)){
      loadArt(name,backdrops[name])
      message(null)
      refreshSelection()
      preview()
    }
    return
  }
  if(button.dataset.look){
    stopDrag()
    selectLook(d,button.dataset.look)
    if(profileArt(d)==='portraits')loadArt('portraits',portraitFile)
    message(null)
    refreshSelection()
    preview()
    return
  }
  if(button.dataset.wear){
    wear(d,part,button.dataset.wear==='plain'?null:button.dataset.wear)
    message(null)
    refreshSelection()
    preview()
    return
  }
  if(d.layers.length>=maxLayers){message('layerLimit',true);return}
  stopDrag()
  const kind=button.dataset.kind
  const layer=layerFor(kind,mode,++serial)
  if(mode==='profile'&&!visiblePhoto(d)&&d.sample!=='witch'){
    const fit=dollAccessoryFit[kind]??dollAccessoryFit[items[kind].category]
    if(fit){
      const [x,y,scale]=fit
      const eye=profileArt(d)==='portraits'?portraitEyes(d.sample):null
      Object.assign(layer,{x:eye?x+eye[0]-.50:x,y:eye?y+eye[1]-.318:y,size:layer.size*scale})
    }
  }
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
  else if(visiblePhoto(d)){d.zoom=value;movePhoto(d,dimensions(),0,0)}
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
  if(!layer&&!visiblePhoto(d))return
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
  if(!direction||(!layer&&!visiblePhoto(d)))return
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

function loadArt(key,path){
  if(assets[key]||pendingArt.has(key))return
  missingArt.delete(key)
  pendingArt.add(key)
  const art=new Image()
  art.src='./'+path
  art.decode().then(()=>{assets[key]=art},()=>{missingArt.add(key)}).finally(()=>{
    pendingArt.delete(key)
    if(mode==='profile'&&(key==='cast'||key==='doll'||key==='portraits')&&layoutShelf()!=='accessories')showItems(true)
    if(sampleAsset()===key&&!visiblePhoto(current())){
      showMessage()
      draw()
    }
  })
}

for(const key of ['village','cast','doll'])loadArt(key,key+'.png')
loadArt('portraits',portraitFile)
applyLanguage()
