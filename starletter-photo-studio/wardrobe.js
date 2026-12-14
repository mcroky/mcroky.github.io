export const parts=['hair','tops','pants','shoes','eyes']
export const choices={
  hair:['chestnut','petal','silverBob','mint','nightBraid','copper','oceanWave','lavender','blondCurl','ink'],
  tops:['scholar','ribbonBlouse','forestCape','sailor','royalCoat','workOveralls','flowerKnit','nightJacket','sunHoodie','winterCoat'],
  pants:['denim','tapered','tailored','riding','cuffed','corduroy','sailorPants','nightPants','wideLeg','cargo'],
  shoes:['laceBoots','maryJanes','trailBoots','deckShoes','courtBoots','workBoots','ribbonShoes','moonBoots','sunSneakers','snowBoots'],
  eyes:['amethyst','skyBlue','emerald','amberIris','cocoa','roseIris','slate','tealIris','rubyIris','violetIris']
}
export const iris={
  amethyst:[155,79,150],skyBlue:[66,151,212],emerald:[70,155,84],amberIris:[211,137,44],
  cocoa:[164,100,62],roseIris:[203,109,136],slate:[137,153,176],tealIris:[48,158,166],
  rubyIris:[198,67,87],violetIris:[114,85,208]
}
const palette={
  red:['#b74258','#ef8c91','#76283f','#ffdfaf'],
  amber:['#bd642d','#f6af58','#763b23','#ffeea9'],
  cream:['#dec196','#fff1cd','#947254','#fff7df'],
  mint:['#429787','#94d8b3','#235d61','#def7c4'],
  leaf:['#67843e','#a4bc63','#41542f','#fff099'],
  blue:['#3c639a','#82b5d6','#273a6c','#d9f4ff'],
  ocean:['#3880a5','#77c1d8','#214465','#bfeafa'],
  plum:['#785083','#b88ecc','#4e305e','#ffe19a'],
  night:['#4a496e','#7e81ae','#2f294a','#f8d27e'],
  gray:['#706c82','#c0bbc9','#46455c','#ede9ed'],
  pink:['#be687f','#f4acbe','#873f61','#fff0c7'],
  bark:['#845047','#c27c60','#523044','#f2bf87'],
  white:['#e2d6d1','#fff8ef','#a697a5','#f6d590'],
  gold:['#d68c4c','#ffc672','#855337','#fff4aa']
}
const hairColors=['bark','pink','white','mint','night','amber','ocean','plum','gold','gray']
const topColors=['blue','pink','leaf','ocean','plum','amber','mint','night','gold','white']
const pantsColors=['blue','bark','night','leaf','gray','amber','ocean','plum','cream','mint']
const shoeColors=['bark','red','leaf','ocean','plum','amber','pink','night','gold','white']
const outline='#3a2336'
export const looks={
  starlight:{hair:'ink',tops:'nightJacket',pants:'nightPants',shoes:'moonBoots',eyes:'skyBlue'},
  blank:{},
  library:{hair:'chestnut',tops:'scholar',pants:'denim',shoes:'laceBoots',eyes:'cocoa'},
  blossom:{hair:'petal',tops:'ribbonBlouse',pants:'tapered',shoes:'maryJanes',eyes:'roseIris'},
  forest:{hair:'mint',tops:'forestCape',pants:'riding',shoes:'trailBoots',eyes:'emerald'},
  harbor:{hair:'oceanWave',tops:'sailor',pants:'sailorPants',shoes:'deckShoes',eyes:'skyBlue'},
  palace:{hair:'lavender',tops:'royalCoat',pants:'tailored',shoes:'courtBoots',eyes:'amethyst'},
  forge:{hair:'copper',tops:'workOveralls',pants:'corduroy',shoes:'workBoots',eyes:'rubyIris'},
  garden:{hair:'nightBraid',tops:'flowerKnit',pants:'cargo',shoes:'ribbonShoes',eyes:'tealIris'},
  midnight:{hair:'ink',tops:'nightJacket',pants:'nightPants',shoes:'moonBoots',eyes:'violetIris'},
  sunshine:{hair:'blondCurl',tops:'sunHoodie',pants:'wideLeg',shoes:'sunSneakers',eyes:'amberIris'},
  winter:{hair:'silverBob',tops:'winterCoat',pants:'cuffed',shoes:'snowBoots',eyes:'slate'}
}
export const lookNames=['witch',...Object.keys(looks)]

function poly(ctx,points,fill,stroke=outline,width=1.5){
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for(const p of points.slice(1))ctx.lineTo(...p)
  ctx.closePath()
  ctx.fillStyle=fill
  ctx.fill()
  if(stroke){
    ctx.strokeStyle=stroke
    ctx.lineJoin='miter'
    ctx.lineWidth=width
    ctx.stroke()
  }
}

function block(ctx,x,y,w,h,color){
  ctx.fillStyle=color
  ctx.fillRect(x,y,w,h)
}

function glint(ctx,x,y,color){
  block(ctx,x-2,y,5,1,color)
  block(ctx,x,y-2,1,5,color)
}

const hairShapes=[
  [[40,32],[39,24],[41,17],[44,14],[44,11],[50,8],[55,8],[59,5],[69,5],[74,7],[81,9],[84,13],[86,21],[86,33],[81,34],[79,28],[72,27],[65,22],[58,25],[52,25],[48,33],[44,35]],
  [[40,34],[39,25],[39,17],[43,12],[48,8],[53,7],[56,4],[69,4],[77,6],[84,11],[88,17],[88,34],[84,42],[80,36],[80,30],[74,27],[71,24],[66,29],[61,27],[56,30],[51,26],[47,32],[45,42],[41,42]],
  [[40,43],[38,40],[38,23],[41,16],[44,11],[50,7],[58,5],[69,5],[79,8],[86,14],[89,22],[89,42],[86,47],[80,47],[80,32],[77,28],[72,27],[69,22],[63,27],[57,26],[52,30],[49,28],[47,34],[47,47],[42,47]],
  [[40,33],[38,27],[40,21],[37,17],[43,16],[45,10],[50,9],[52,5],[60,7],[64,2],[68,7],[76,5],[79,10],[85,10],[85,15],[89,18],[86,23],[88,29],[84,34],[78,31],[72,28],[68,24],[64,27],[62,23],[60,27],[53,28],[48,33],[46,35]],
  [[40,33],[38,24],[41,16],[44,10],[52,7],[61,5],[71,5],[82,10],[88,17],[88,30],[84,34],[81,38],[79,28],[74,25],[73,20],[69,23],[65,20],[61,25],[56,26],[52,30],[47,32],[44,40],[40,39]],
  [[40,33],[39,25],[38,19],[44,16],[40,12],[48,11],[52,6],[56,8],[65,4],[69,8],[75,7],[80,12],[87,14],[89,20],[85,26],[87,33],[83,37],[78,30],[74,26],[69,25],[68,29],[60,25],[56,29],[50,30],[45,37]],
  [[40,48],[36,46],[36,39],[39,32],[38,22],[42,15],[46,10],[55,7],[66,5],[77,7],[84,11],[88,18],[88,34],[91,41],[88,49],[81,53],[79,48],[82,40],[82,33],[77,29],[74,23],[68,20],[65,24],[59,25],[57,29],[49,27],[46,33],[44,41],[47,48],[44,53]],
  [[41,50],[36,46],[38,40],[37,34],[39,25],[38,19],[42,13],[49,9],[54,5],[62,7],[67,4],[73,7],[82,9],[87,17],[88,24],[90,33],[88,43],[90,47],[85,55],[80,52],[81,46],[78,43],[81,35],[78,31],[73,29],[68,22],[65,27],[61,28],[54,26],[49,32],[47,42],[49,47],[47,53]],
  [[39,37],[38,32],[36,29],[38,24],[37,20],[40,17],[41,11],[46,10],[49,6],[54,7],[58,3],[63,6],[68,3],[73,7],[78,6],[81,9],[86,9],[88,15],[91,18],[90,24],[91,29],[89,34],[85,37],[80,33],[80,29],[74,29],[72,25],[69,27],[65,23],[61,27],[57,25],[54,29],[50,28],[47,34],[44,37]],
  [[41,36],[39,30],[40,24],[39,17],[44,13],[46,9],[53,8],[57,5],[69,5],[75,7],[81,10],[86,14],[88,20],[87,28],[89,37],[84,42],[82,32],[79,26],[76,30],[71,28],[66,23],[63,29],[56,32],[53,27],[48,32],[46,39],[41,42]]
]

function hairBack(ctx,id){
  const index=choices.hair.indexOf(id)
  if(![1,4,6,7,9].includes(index))return
  const [main,light,shade]=palette[hairColors[index]]
  if(index===4){
    for(const side of [0,1]){
      const x=side?83:45
      poly(ctx,[[x-5,24],[x+3,25],[x+6,40],[x+7,52],[x+3,60],[x-4,58],[x-6,54]],main)
      for(let i=0;i<5;i++)block(ctx,x-3+(i%2)*2,34+i*4,4,2,i%2?shade:light)
      block(ctx,x-4,54,9,2,'#f3bd70')
    }
    return
  }
  poly(ctx,[[43,24],[50,31],[79,31],[87,23],[91,36],[89,47],[93,54],[88,67],[82,64],[78,57],[50,57],[46,65],[39,68],[35,62],[38,51],[34,46]],shade)
  poly(ctx,[[37,47],[43,40],[45,54],[42,62],[38,60]],main,null)
  poly(ctx,[[83,38],[88,47],[89,54],[86,62],[83,59],[85,52]],main,null)
}

function hairFront(ctx,id){
  const index=choices.hair.indexOf(id)
  if(index<0)return
  const [main,light,shade,accent]=palette[hairColors[index]]
  const shape=hairShapes[index]
  poly(ctx,shape,main,outline,1.7)
  ctx.save()
  ctx.clip()
  poly(ctx,[[37,28],[48,20],[57,20],[64,17],[70,20],[77,21],[89,29],[91,57],[35,57]],shade,null)
  poly(ctx,[[44,16],[49,12],[54,11],[57,9],[71,9],[79,12],[84,17],[80,18],[73,14],[65,13],[59,15],[52,15],[47,19]],light,null)
  poly(ctx,[[42,34],[46,25],[51,23],[55,18],[59,17],[53,24],[48,31],[45,37]],main,null)
  poly(ctx,[[64,17],[68,15],[70,15],[78,22],[83,27],[87,33],[82,32],[77,26],[72,22]],main,null)
  poly(ctx,[[46,20],[49,16],[54,14],[57,11],[61,10],[65,10],[62,12],[57,13],[53,16],[49,17]],accent+'99',null)
  block(ctx,75,15,4,1,accent+'a0')
  block(ctx,79,17,3,1,light)
  ctx.restore()
  if(index===1||index===7){
    block(ctx,81,21,3,8,accent)
    block(ctx,78,24,9,2,accent)
  }
  if(index===8)for(const x of [43,52,69,82])block(ctx,x,19+(x%3),3,3,light)
}

function drawPants(ctx,id){
  const index=choices.pants.indexOf(id)
  if(index<0)return
  const [main,light,shade,accent]=palette[pantsColors[index]]
  const edge=[3,5,8,9].includes(index)?3:0
  const hem=[4,6].includes(index)?104:112
  poly(ctx,[[52,72],[76,72],[76+edge,79],[76+edge,90],[76+edge,hem],[66,hem],[65,99],[63,89],[61,92],[61,hem],[50-edge,hem],[50-edge,90],[50-edge,80]],main)
  poly(ctx,[[52,78],[55,82],[56,93],[53-edge,hem-2],[50-edge,hem-2],[50-edge,83]],light,null)
  poly(ctx,[[73,82],[76+edge,80],[76+edge,hem-1],[71,hem-1],[72,104],[73,96]],shade,null)
  block(ctx,52,76,24,2,shade)
  block(ctx,62,78,2,10,shade)
  block(ctx,56,80,3,2,light)
  block(ctx,70,80,3,2,light)
  if(index===0||index===3||index===9){
    for(const x of [50,71]){
      block(ctx,x,89,7,1,shade)
      block(ctx,x,90,6,5,light)
      block(ctx,x+1,91,4,3,main)
    }
  }else if(index===4||index===6||index===8){
    for(const x of [50-edge,66])block(ctx,x,hem-4,10+edge,3,accent)
  }else if(index===5){
    for(const x of [53,57,69,73])block(ctx,x,87,1,hem-89,light)
  }else if(index===2||index===7){
    for(const x of [56,72])block(ctx,x,87,1,hem-89,light)
  }
  for(const x of [51-edge,67]){
    block(ctx,x+1,hem-2,8+edge,1,shade)
    block(ctx,x+2,hem-6,3,1,light)
  }
  poly(ctx,[[55,82],[60,83],[59,85],[56,85]],shade,null)
  poly(ctx,[[66,95],[70,92],[73,92],[71,95],[67,98]],light+'99',null)
}

function drawTop(ctx,id){
  const index=choices.tops.indexOf(id)
  if(index<0)return
  const [main,light,shade,accent]=palette[topColors[index]]
  const loose=[2,4,7,9].includes(index)
  const end=loose?83:77
  const sleeve=[0,4,7,8,9].includes(index)?73:66
  const body=[[57,54],[61,56],[67,56],[70,54],[77,56],[80,59],[84,sleeve-5],[80,sleeve],[75,sleeve-3],
    [75,end-4],[77,end],[51,end],[53,end-4],[53,sleeve-3],[47,sleeve],[43,sleeve-5],[47,59],[51,56]]
  if(loose){
    poly(ctx,[[51,56],[56,54],[53,73],[52,80],[55,84],[49,89],[43,86],[46,73],[45,66]],shade)
    poly(ctx,[[75,56],[72,54],[75,73],[76,82],[72,86],[79,90],[85,87],[82,78],[82,65]],shade)
    block(ctx,45,85,5,1,accent)
    block(ctx,79,86,4,1,accent)
  }
  poly(ctx,body,main)
  poly(ctx,[[47,61],[50,57],[55,56],[53,63],[52,69],[48,70],[45,68]],light,null)
  poly(ctx,[[73,61],[77,58],[80,62],[83,sleeve-5],[80,sleeve],[75,sleeve-4],[76,end],[71,end]],shade,null)
  poly(ctx,[[54,61],[57,60],[56,68],[58,71],[56,75],[54,74]],light+'99',null)
  block(ctx,46,sleeve-4,5,2,shade)
  block(ctx,47,sleeve-4,4,1,accent)
  block(ctx,78,sleeve-4,4,1,accent)
  block(ctx,54,end-3,20,1,light)
  block(ctx,53,end-2,22,2,shade)
  if(index===0||index===3||index===7){
    poly(ctx,[[55,56],[58,55],[64,61],[70,55],[73,57],[70,62],[66,64],[62,64],[58,62]],accent,shade,.8)
    block(ctx,63,63,2,end-63,shade)
    for(let i=0;i<3;i++){
      block(ctx,65,65+i*4,2,2,accent)
      block(ctx,65,65+i*4,1,1,'#fff0d9')
    }
  }else if(index===1){
    poly(ctx,[[55,60],[59,58],[64,62],[69,58],[73,60],[72,66],[65,64],[56,66]],accent,shade,.8)
    block(ctx,63,61,3,4,shade)
  }else if(index===2||index===4){
    poly(ctx,[[55,55],[64,61],[72,55],[75,61],[68,65],[58,65],[51,61]],light,shade,.8)
    glint(ctx,64,65,accent)
    block(ctx,63,64,2,2,'#fff0d9')
    block(ctx,55,78,17,2,accent)
  }else if(index===5){
    block(ctx,55,58,3,15,accent)
    block(ctx,70,58,3,15,accent)
    block(ctx,57,67,14,9,shade)
    block(ctx,60,68,8,4,light)
    block(ctx,57,66,2,2,'#ffeb8e')
    block(ctx,69,66,2,2,'#ffeb8e')
  }else if(index===6){
    glint(ctx,59,66,accent)
    glint(ctx,67,70,accent)
    block(ctx,63,63,2,2,light)
  }else if(index===8){
    poly(ctx,[[55,56],[73,56],[69,63],[59,63]],accent,shade,.8)
    block(ctx,58,70,13,5,shade)
    block(ctx,60,70,9,2,light)
  }else{
    block(ctx,54,57,20,3,accent)
    block(ctx,63,60,3,20,shade)
    block(ctx,67,63,2,2,accent)
    block(ctx,67,69,2,2,accent)
    block(ctx,67,75,2,2,accent)
  }
}

function drawShoes(ctx,id){
  const index=choices.shoes.indexOf(id)
  if(index<0)return
  const [main,light,shade,accent]=palette[shoeColors[index]]
  const boot=[0,2,4,5,7,9].includes(index)
  const top=boot?105:112
  for(const x of [54,73]){
    poly(ctx,[[x-5,top],[x+5,top],[x+6,114],[x+8,118],[x+8,121],[x+5,123],[x-7,123],[x-8,121],[x-8,117],[x-5,114]],main)
    block(ctx,x-6,120,12,2,index===8||index===3?accent:shade)
    block(ctx,x-5,117,9,2,light)
    block(ctx,x-3,117,4,1,accent+'b0')
    block(ctx,x+5,118,2,2,shade)
    if([0,3,5,8].includes(index)){
      block(ctx,x-3,114,6,1,accent)
      block(ctx,x-2,116,4,1,accent)
    }else if(index===9)block(ctx,x-5,top,11,3,'#fff5e0')
    else if(index===2||index===4)block(ctx,x-5,top+2,10,2,accent)
    else if(index===1||index===6)glint(ctx,x,115,accent)
    else if(index===7)glint(ctx,x,109,accent)
  }
}

let sprite
function colorEyes(ctx,id){
  const tone=iris[id]
  if(!tone)return
  // The two small windows cover just the irises in the 128px mannequin.
  for(const x of [49,68]){
    const tile=ctx.getImageData(x,32,12,12)
    const data=tile.data
    for(let i=0;i<data.length;i+=4){
      const [r,g,b]=data.subarray(i,i+3)
      if(data[i+3]<220||b<g+10||r<g+16||b<r*.70||g>150||b<38)continue
      const light=(r+g+b)/(155+79+150)
      for(let channel=0;channel<3;channel++)data[i+channel]=tone[channel]*light
    }
    ctx.putImageData(tile,x,32)
  }
}

function paintOutfit(pixels,outfit,base){
  hairBack(pixels,outfit.hair)
  pixels.imageSmoothingEnabled=false
  if(base){pixels.drawImage(base,0,0,128,128);colorEyes(pixels,outfit.eyes)}
  drawPants(pixels,outfit.pants)
  drawShoes(pixels,outfit.shoes)
  drawTop(pixels,outfit.tops)
  hairFront(pixels,outfit.hair)
}

function renderSprite(document,base,outfit){
  sprite??=document.createElement('canvas')
  if(sprite.width!==128||sprite.height!==128){sprite.width=128;sprite.height=128}
  const pixels=sprite.getContext('2d',{willReadFrequently:true})
  pixels.clearRect(0,0,128,128)
  paintOutfit(pixels,outfit,base)
  return sprite
}

export function drawDoll(ctx,base,outfit,x,y,size){
  const image=renderSprite(ctx.canvas.ownerDocument,base,outfit)
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(image,x,y,size,size)
  ctx.restore()
}

// The catalogue crops the relevant part of the same renderer used for export.
export function drawWardrobeTile(ctx,base,part,id){
  const image=renderSprite(ctx.canvas.ownerDocument,base,{[part]:id})
  const crop={
    hair:[28,2,72,65],tops:[38,48,53,42],pants:[46,71,37,46],
    shoes:[43,100,42,26],eyes:[44,28,39,19]
  }[part]
  const scale=Math.min(100/crop[2],76/crop[3])
  const width=crop[2]*scale,height=crop[3]*scale
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(image,...crop,(ctx.canvas.width-width)/2,(ctx.canvas.height-height)/2,width,height)
}
