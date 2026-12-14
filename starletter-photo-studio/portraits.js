import {iris,looks,parts,shadeIrisChannel} from './wardrobe.js'

export const portraitFile='portrait-gallery.png'
const tile=384
const columns=4
const clothing=parts.filter(part=>part!=='eyes')
const frames=[
  'starlight','library','blossom','forest','harbor','palace',
  'forge','garden','midnight','sunshine','winter'
]
// Iris centres and radii in the normalized 384px frames.
const eyesByLook={
  starlight:[[174,149,9,11],[218,149,9,11]],
  library:[[163,141,9,10],[218,140,9,10]],
  blossom:[[167,120,8,10],[214,119,8,10]],
  forest:[[175,146,8,10],[219,146,8,10]],
  harbor:[[151,149,8,11],[198,149,8,11]],
  palace:[[173,110,8,10],[219,109,8,10]],
  forge:[[163,148,8,10],[207,148,8,10]],
  garden:[[177,153,8,10],[220,153,8,10]],
  midnight:[[171,137,8,10],[215,137,8,10]],
  sunshine:[[173,112,8,10],[215,112,8,10]],
  winter:[[172,112,8,10],[214,112,8,10]]
}
let swatch

export function profileArt(target){
  const look=target.sample
  if(look==='witch')return 'cast'
  if(frames.includes(look)&&clothing.every(part=>target.outfit[part]===looks[look][part]))return 'portraits'
  return 'doll'
}

function recolor(ctx,box,tone){
  const [cx,cy,rx,ry]=box
  const frame=ctx.getImageData(cx-rx,cy-ry,rx*2+1,ry*2+1)
  const {width,data}=frame
  const reference=tone[0]*.299+tone[1]*.587+tone[2]*.114
  for(let i=0;i<data.length;i+=4){
    const x=i/4%width-rx,y=Math.floor(i/4/width)-ry
    if((x/rx)**2+(y/ry)**2>1||data[i+3]<240)continue
    const r=data[i],g=data[i+1],b=data[i+2]
    const value=r*.299+g*.587+b*.114
    const saturation=Math.max(r,g,b)-Math.min(r,g,b)
    if(value<33||value>205||saturation<20)continue
    const light=Math.min(255,Math.round(value*128/reference))
    const amount=Math.min(244,188+saturation)
    for(let channel=0;channel<3;channel++){
      data[i+channel]=shadeIrisChannel(tone[channel],light,data[i+channel],amount)
    }
  }
  ctx.putImageData(frame,cx-rx,cy-ry)
}

export function drawPortrait(ctx,atlas,name,eye,x,y,size){
  const index=frames.indexOf(name)
  const sx=(index%columns)*tile,sy=Math.floor(index/columns)*tile
  const tone=eye!==looks[name].eyes&&iris[eye]
  const masks=eyesByLook[name]
  ctx.save()
  ctx.imageSmoothingEnabled=false
  if(tone&&masks){
    if(!swatch){
      swatch=ctx.canvas.ownerDocument.createElement('canvas')
      swatch.width=tile
      swatch.height=tile
    }
    const pixel=swatch.getContext('2d',{willReadFrequently:true})
    pixel.clearRect(0,0,tile,tile)
    pixel.drawImage(atlas,sx,sy,tile,tile,0,0,tile,tile)
    for(const mask of masks)recolor(pixel,mask,tone)
    ctx.drawImage(swatch,x,y,size,size)
  }else ctx.drawImage(atlas,sx,sy,tile,tile,x,y,size,size)
  ctx.restore()
}

export function portraitEyes(name){
  const masks=eyesByLook[name]
  if(!masks)return null
  const [[left,top],[right,bottom]]=masks
  return [(left+right)/2/tile,(top+bottom)/2/tile]
}
