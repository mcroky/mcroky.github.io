import {drawItem,items} from './items.js'
import {choices,drawDoll,lookNames,looks} from './wardrobe.js'
import {backdrops} from './backdrops.js'
import {drawPortrait,profileArt} from './portraits.js'

export const formats={
  profile:{width:400,height:400},
  banner:{width:1500,height:500}
}
export const maxFileSize=20_000_000
export const maxLayers=32
const exportLimit=2_000_000
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const radians=n=>n*Math.PI/180
const supported=/\.(jpe?g|png|webp|gif)$/i
const imageTypes=new Set(['image/jpeg','image/png','image/webp','image/gif'])

export function draft(){
  return {photo:null,source:'sample',sample:'witch',backdrop:'village',outfit:{},zoom:1,panX:0,panY:0,layers:[],selected:null,request:null}
}

export function beginPhoto(target){
  const ticket={}
  target.request=ticket
  return ticket
}

export function settlePhoto(target,ticket,photo){
  if(target.request!==ticket)return false
  target.request=null
  if(photo)Object.assign(target,{photo,source:'photo',zoom:1,panX:0,panY:0,selected:null})
  return true
}

export function clearDraft(target){
  Object.assign(target,draft())
}

export function showSource(target,source){
  if(source!=='sample'&&(source!=='photo'||!target.photo))return false
  target.request=null
  target.source=source
  target.selected=null
  return true
}

export function selectLook(target,name){
  if(!lookNames.includes(name))return false
  showSource(target,'sample')
  target.sample=name
  target.outfit=name==='witch'?{}:{...looks[name]}
  return true
}

export function selectBackdrop(target,name){
  if(!Object.hasOwn(backdrops,name))return false
  showSource(target,'sample')
  target.backdrop=name
  return true
}

export function wear(target,part,item){
  if(target.source!=='sample'||target.sample==='witch'||!Object.hasOwn(choices,part)||
    (item!==null&&!choices[part].includes(item)))return false
  if(item===null)delete target.outfit[part]
  else target.outfit[part]=item
  return true
}

export const visiblePhoto=target=>target.source==='photo'?target.photo:null

export function imageDimensions(image){
  return [image.naturalWidth||image.width,image.naturalHeight||image.height]
}

export async function readPhoto(file){
  if(!imageTypes.has(file.type)&&!supported.test(file.name))throw Error('unsupported')
  if(file.size>maxFileSize)throw Error('tooLarge')
  const head=new Uint8Array(await file.slice(0,12).arrayBuffer())
  const text=(start,end)=>String.fromCharCode(...head.slice(start,end))
  const png=[137,80,78,71,13,10,26,10].every((byte,i)=>head[i]===byte)
  const jpeg=head[0]===255&&head[1]===216&&head[2]===255
  const gif=text(0,6)==='GIF87a'||text(0,6)==='GIF89a'
  const webp=text(0,4)==='RIFF'&&text(8,12)==='WEBP'
  if(!png&&!jpeg&&!gif&&!webp)throw Error('invalidPhoto')
  const url=URL.createObjectURL(file)
  try{
    const picture=new Image()
    picture.src=url
    await picture.decode()
    const [width,height]=imageDimensions(picture)
    if(!width||!height||width*height>50_000_000)throw Error('tooLarge')
    return {picture}
  }finally{
    URL.revokeObjectURL(url)
  }
}

// Pan is a fraction of the canvas dimensions, independent of display scale.
export function cover(sw,sh,width,height,zoom=1,panX=0,panY=0){
  const factor=Math.max(width/sw,height/sh)*zoom
  const w=sw*factor,h=sh*factor
  const ex=Math.max(0,(w-width)/2),ey=Math.max(0,(h-height)/2)
  return {x:-ex+clamp(panX*width,-ex,ex),y:-ey+clamp(panY*height,-ey,ey),w,h}
}

export function movePhoto(target,format,dx,dy){
  const photo=visiblePhoto(target)
  if(!photo)return
  const [iw,ih]=imageDimensions(photo.picture)
  const {width,height}=format
  const p=cover(iw,ih,width,height,target.zoom,target.panX+dx,target.panY+dy)
  target.panX=(p.x+(p.w-width)/2)/width
  target.panY=(p.y+(p.h-height)/2)/height
}

export function layerFor(kind,mode,id){
  const item=items[kind]
  const isBanner=mode==='banner'
  return {kind,id,x:isBanner ? .68 : item.x,y:isBanner ? .46 : item.y,size:item.size,
    angle:0,opacity:1}
}

export function selectedLayer(target){
  return target.layers.find(layer=>layer.id===target.selected)
}

export function moveLayer(layer,dx,dy){
  layer.x=clamp(layer.x+dx,.015,.985)
  layer.y=clamp(layer.y+dy,.015,.985)
}

export function hitLayer(target,{width,height},x,y){
  for(let i=target.layers.length-1;i>=0;i--){
    const layer=target.layers[i], scale=layer.size*Math.min(width,height)
    const a=radians(-layer.angle)
    const dx=(x-layer.x)*width,dy=(y-layer.y)*height
    const hx=(dx*Math.cos(a)-dy*Math.sin(a))/scale,hy=(dx*Math.sin(a)+dy*Math.cos(a))/scale
    if(Math.abs(hx)<=.53&&Math.abs(hy)<=.32)return layer
  }
}

function coverImage(ctx,image,width,height,zoom=1,panX=0,panY=0){
  const [iw,ih]=imageDimensions(image)
  const p=cover(iw,ih,width,height,zoom,panX,panY)
  ctx.drawImage(image,p.x,p.y,p.w,p.h)
}

function drawDemo(ctx,mode,width,height,assets,target){
  if(mode==='banner'){
    const art=assets[target.backdrop]
    if(art){
      coverImage(ctx,art,width,height,1,0,target.backdrop==='village'?-.11:0)
      return
    }
  }
  const tone=ctx.createLinearGradient(0,0,width,height)
  tone.addColorStop(0,'#274d43')
  tone.addColorStop(1,'#0d2630')
  ctx.fillStyle=tone
  ctx.fillRect(0,0,width,height)
  ctx.save()
  ctx.scale(width/400,height/400)
  ctx.strokeStyle='#d8ae6565'
  ctx.lineWidth=1.5
  for(const radius of [164,174]){
    ctx.beginPath()
    ctx.arc(200,206,radius,0,2*Math.PI)
    ctx.stroke()
  }
  ctx.fillStyle='#e7bc7b'
  for(let i=0;i<26;i++){
    const x=(i*71+39)%370+15,y=(i*47+79)%374+10
    const r=i%5===0?4:1.4
    ctx.fillRect(x-r,y-1,r*2,2)
    ctx.fillRect(x-1,y-r,2,r*2)
  }
  if(mode==='profile'){
    const key=profileArt(target)
    if(key==='cast'){
      if(assets.cast){
        ctx.imageSmoothingEnabled=false
        ctx.drawImage(assets.cast,866,44,363,363,20,13,363,363)
      }
    }else if(key==='portraits'){
      if(assets.portraits)drawPortrait(ctx,assets.portraits,target.sample,target.outfit.eyes,0,0,400)
    }else if(assets.doll)drawDoll(ctx,assets.doll,target.outfit,23,22,354)
  }
  ctx.restore()
}

export function drawScene(canvas,mode,target,assets){
  const {width,height}=formats[mode]
  if(canvas.width!==width)canvas.width=width
  if(canvas.height!==height)canvas.height=height
  // Every scene has an opaque background, so exported PNGs need no alpha channel.
  const ctx=canvas.getContext('2d',{alpha:false})
  ctx.fillStyle='#192a27'
  ctx.fillRect(0,0,width,height)
  const photo=visiblePhoto(target)
  if(photo){
    coverImage(ctx,photo.picture,width,height,target.zoom,target.panX,target.panY)
  }else{
    drawDemo(ctx,mode,width,height,assets,target)
  }
  for(const layer of target.layers){
    ctx.save()
    ctx.translate(width*layer.x,height*layer.y)
    ctx.rotate(radians(layer.angle))
    const factor=Math.min(width,height)*layer.size/100
    ctx.scale(factor,factor)
    ctx.globalAlpha=layer.opacity
    drawItem(ctx,items[layer.kind])
    ctx.restore()
  }
}

export async function encode(canvas,format){
  const type=format==='jpg'?'image/jpeg':'image/png'
  const save=quality=>new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>blob&&blob.type===type?resolve(blob):reject(Error('exportError')),type,quality)
  })
  let blob=await save(.92)
  if(blob.size>exportLimit&&format==='jpg')blob=await save(.80)
  if(blob.size>exportLimit)throw Error('exportLarge')
  return blob
}
