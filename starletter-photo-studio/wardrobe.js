export const parts=['hair','tops','pants','shoes','eyes']
export const choices={
  hair:['chestnut','petal','silverBob','mint','nightBraid','copper','oceanWave','lavender','blondCurl','ink'],
  tops:['scholar','ribbonBlouse','forestCape','sailor','royalCoat','workOveralls','flowerKnit','nightJacket','sunHoodie','winterCoat'],
  pants:['denim','tapered','tailored','riding','cuffed','corduroy','sailorPants','nightPants','wideLeg','cargo'],
  shoes:['laceBoots','maryJanes','trailBoots','deckShoes','courtBoots','workBoots','ribbonShoes','moonBoots','sunSneakers','snowBoots'],
  eyes:['amethyst','skyBlue','emerald','amberIris','cocoa','roseIris','slate','tealIris','rubyIris','violetIris']
}
export const iris={
  amethyst:[169,85,171],skyBlue:[55,155,225],emerald:[49,161,81],amberIris:[222,143,42],
  cocoa:[154,92,53],roseIris:[217,113,151],slate:[128,148,177],tealIris:[42,165,169],
  rubyIris:[211,59,88],violetIris:[120,87,217]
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

function seam(ctx,points,color,width=1){
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for(const point of points.slice(1))ctx.lineTo(...point)
  ctx.strokeStyle=color
  ctx.lineWidth=width
  ctx.stroke()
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

// Highlights follow the cut of each fringe, rather than crossing it in a straight band.
const fringeLines=[
  [[[43,24],[48,17],[54,14],[63,15],[69,11]],[[65,17],[74,14],[82,19],[84,24]]],
  [[[45,26],[48,17],[58,12],[64,12]],[[68,10],[76,13],[81,19],[79,24]]],
  [[[43,33],[43,22],[48,15],[58,11],[68,11]],[[74,13],[81,20],[84,28],[84,42]]],
  [[[42,25],[46,18],[44,16],[51,15],[54,10]],[[60,13],[64,7],[69,13],[75,10],[81,17],[85,18]]],
  [[[44,30],[45,22],[52,15],[57,13],[65,14]],[[70,12],[77,15],[81,20],[84,30]]],
  [[[43,27],[47,20],[46,15],[52,15],[55,11]],[[59,17],[64,13],[66,9],[73,14],[80,14],[84,21]]],
  [[[42,30],[45,21],[50,18],[57,18],[61,13],[65,11]],[[70,14],[78,15],[84,20],[81,27],[85,32]]],
  [[[43,33],[44,25],[48,21],[58,19],[64,12]],[[68,13],[77,17],[82,23],[84,30],[83,36]]],
  [[[43,26],[42,22],[45,18],[50,18],[52,22],[49,26],[46,26]],[[58,16],[62,11],[69,12],[72,17],[70,22],[66,22]],[[76,20],[79,16],[84,18],[86,23],[83,26]]],
  [[[43,30],[44,22],[50,16],[60,15],[67,10]],[[64,21],[69,16],[76,14],[82,18],[84,23]]]
]

function hairBack(ctx,id){
  const index=choices.hair.indexOf(id)
  if(![1,4,6,7,9].includes(index))return
  const [main,light,shade,accent]=palette[hairColors[index]]
  if(index===4){
    for(const [x,side] of [[42,-1],[86,1]]){
      poly(ctx,[[x-5,28],[x+5,28],[x+6,42],[x+7,57],[x+10*side,62],[x+8*side,70],[x-2*side,67],[x-6,58],[x-7,44]],shade)
      for(let i=0;i<5;i++){
        const y=38+i*5,turn=(i%2?1:-1)*side
        poly(ctx,[[x-4,y],[x+3*turn,y-2],[x+5,y+2],[x+2*turn,y+5],[x-4,y+3]],main,null)
        block(ctx,x-2+turn,y,3,1,light)
      }
      block(ctx,x-4,61,9,2,accent)
      block(ctx,x-2,61,3,1,'#fff4cf')
    }
    return
  }
  poly(ctx,[[43,24],[50,31],[79,31],[87,23],[91,36],[89,47],[93,54],[88,67],[82,64],[78,57],[50,57],[46,65],[39,68],[35,62],[38,51],[34,46]],shade)
  poly(ctx,[[37,47],[43,40],[45,54],[42,62],[38,60]],main,null)
  poly(ctx,[[83,38],[88,47],[89,54],[86,62],[83,59],[85,52]],main,null)
  if(index===1||index===6||index===7){
    seam(ctx,[[40,43],[42,48],[43,52],[41,57],[41,62],[39,64]],light,1.4)
    seam(ctx,[[87,42],[85,47],[88,52],[89,55],[87,60],[85,61]],light,1.3)
  }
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
  for(const path of fringeLines[index]){
    seam(ctx,path,light,2.6)
    seam(ctx,path.slice(0,3),accent+'a8',.85)
  }
  if(index===9){
    poly(ctx,[[40,29],[49,25],[46,35],[42,39],[40,37]],shade,null)
    for(const y of [30,33,36])block(ctx,41,y,3,1,light)
  }
  ctx.restore()
  if(index===1){
    for(const [x,y] of [[81,21],[78,24],[83,24],[81,26]])block(ctx,x,y,3,3,'#ffe1cd')
    block(ctx,81,24,2,2,'#d88f59')
  }else if(index===7){
    glint(ctx,82,22,accent)
    block(ctx,78,27,1,2,'#fff0c4')
  }else if(index===6){
    block(ctx,84,32,3,2,'#a6ecde')
    block(ctx,86,34,2,1,accent)
  }
}

function drawPants(ctx,id){
  const index=choices.pants.indexOf(id)
  if(index<0)return
  const [main,light,shade,accent]=palette[pantsColors[index]]
  const [hip,knee,cuff,hem]=[
    [14,14,15,112],[15,13,12,111],[13,13,14,112],[17,15,12,109],[14,15,15,105],
    [14,15,16,112],[14,13,15,106],[14,13,13,111],[14,17,19,111],[16,16,15,112]
  ][index]
  poly(ctx,[[52,72],[76,72],[64+hip,81],[64+knee,95],[64+cuff,hem],[66,hem],[65,98],[63,89],[61,92],[61,hem],[64-cuff,hem],[64-knee,95],[64-hip,81]],main)
  poly(ctx,[[52,78],[55,82],[56,94],[64-cuff+4,hem-2],[64-cuff+1,hem-2],[64-hip+1,83]],light,null)
  poly(ctx,[[73,82],[64+hip-1,81],[64+cuff-1,hem-1],[71,hem-1],[72,102]],shade,null)
  block(ctx,53,76,22,2,shade)
  block(ctx,62,78,2,10,shade)
  block(ctx,63,77,2,2,accent)
  seam(ctx,[[53,82],[56,83],[60,82]],shade)
  seam(ctx,[[68,82],[71,83],[75,82]],shade)
  for(const side of [-1,1]){
    const outside=64+side*(cuff-2)
    const inside=side<0?60:67
    const x=Math.min(inside,outside),w=Math.abs(inside-outside)+1
    seam(ctx,[[outside,hem-4],[inside,hem-4]],light)
    block(ctx,x,hem-2,w,1,shade)
    if(index===4||index===6||index===8){
      block(ctx,x,hem-5,w,2,accent)
    }else if(index===9||index===3){
      const pocket=side<0?50:72
      poly(ctx,[[pocket,90],[pocket+6,90],[pocket+6,96],[pocket+3,97],[pocket,96]],main,shade,.9)
      block(ctx,pocket+1,91,4,1,light)
      block(ctx,pocket+2,93,1,1,accent)
    }else if(index===5){
      for(const px of [x+1,x+3,x+5])block(ctx,px,89,1,hem-94,light+'a0')
    }else if(index===2||index===7){
      seam(ctx,[[x+3,87],[x+3,94],[x+2,hem-5]],accent,1)
    }else{
      seam(ctx,[[x+1,88],[x+3,92],[x+3,97]],light,.9)
    }
  }
}

function drawTop(ctx,id){
  const index=choices.tops.indexOf(id)
  if(index<0)return
  const [main,light,shade,accent]=palette[topColors[index]]
  const loose=[2,4,7,9].includes(index)
  const end=[78,77,75,78,83,79,78,82,79,85][index]
  const sleeve=[0,4,7,8,9].includes(index)?73:66
  const body=[[57,54],[61,56],[67,56],[70,54],[77,56],[80,59],[84,sleeve-5],[80,sleeve],[75,sleeve-3],
    [75,end-4],[77,end],[51,end],[53,end-4],[53,sleeve-3],[47,sleeve],[43,sleeve-5],[47,59],[51,56]]
  if(loose){
    const tail={2:89,4:96,7:93,9:89}[index]
    for(const side of [-1,1]){
      const panel=points=>points.map(([x,y])=>[64+side*x,y])
      poly(ctx,panel([[7,54],[16,57],[20,64],[19,76],[23,tail-3],[17,tail],[11,tail-3],[8,end-2]]),shade)
      poly(ctx,panel([[13,61],[16,64],[16,77],[20,tail-4],[17,tail-2],[13,tail-5],[10,end-2]]),main,null)
      const trim=index===2?light:accent
      seam(ctx,panel([[18,76],[20,tail-4],[17,tail-2],[12,tail-4]]),trim,1.4)
      if(index===7||index===4){
        glint(ctx,64+side*16,tail-7,accent)
        block(ctx,64+side*12,tail-11,1,1,'#fff0cc')
      }
    }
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
    if(index===0){
      block(ctx,54,68,7,5,shade)
      seam(ctx,[[55,68],[60,68],[59,70]],accent)
      block(ctx,57,72,2,1,light)
    }else if(index===3){
      seam(ctx,[[49,63],[53,63],[55,61]],accent,1.4)
      seam(ctx,[[74,61],[77,64],[81,64]],accent,1.4)
      poly(ctx,[[62,61],[66,61],[69,66],[65,66],[64,64],[63,67],[60,66]],'#ffe0a5',shade,.7)
    }else{
      glint(ctx,57,68,accent)
      seam(ctx,[[69,72],[73,72],[73,75],[70,75]],light)
    }
  }else if(index===1){
    poly(ctx,[[55,60],[59,58],[64,62],[69,58],[73,60],[72,66],[65,64],[56,66]],accent,shade,.8)
    block(ctx,63,61,3,4,shade)
    poly(ctx,[[63,65],[66,65],[69,73],[66,72],[64,69],[61,73],[60,72]],light,shade,.7)
    block(ctx,55,74,17,1,'#ffd5c9')
  }else if(index===2||index===4){
    poly(ctx,[[55,55],[64,61],[72,55],[75,61],[68,65],[58,65],[51,61]],light,shade,.8)
    glint(ctx,64,65,accent)
    block(ctx,63,64,2,2,'#fff0d9')
    block(ctx,55,78,17,2,accent)
    if(index===2){
      for(const x of [49,76])poly(ctx,[[x,65],[x+3,62],[x+4,63],[x+3,67],[x,69]],accent,shade,.7)
    }else{
      poly(ctx,[[59,68],[64,71],[69,68],[69,77],[64,80],[59,77]],'#f6e2bd',shade,1)
      for(const y of [72,76])block(ctx,63,y,2,2,'#dba267')
    }
  }else if(index===5){
    block(ctx,55,58,3,15,accent)
    block(ctx,70,58,3,15,accent)
    block(ctx,57,67,14,9,shade)
    block(ctx,60,68,8,4,light)
    block(ctx,57,66,2,2,'#ffeb8e')
    block(ctx,69,66,2,2,'#ffeb8e')
    seam(ctx,[[58,72],[61,75],[66,75],[68,73]],accent)
    block(ctx,59,69,3,1,'#fff1bd')
  }else if(index===6){
    for(const [x,y] of [[58,65],[68,68],[61,72]]){
      glint(ctx,x,y,accent)
      block(ctx,x,y,1,1,'#ce728e')
    }
    for(const x of [54,58,62,66,70,74])block(ctx,x,end-3,1,2,light)
  }else if(index===8){
    poly(ctx,[[55,56],[73,56],[69,63],[59,63]],accent,shade,.8)
    block(ctx,58,70,13,5,shade)
    block(ctx,60,70,9,2,light)
    seam(ctx,[[61,61],[59,65],[59,68]],accent)
    seam(ctx,[[67,61],[69,65],[69,67]],accent)
    block(ctx,58,68,2,1,'#fff3c3')
    block(ctx,68,67,2,1,'#fff3c3')
  }else{
    block(ctx,54,57,20,3,accent)
    block(ctx,63,60,3,20,shade)
    block(ctx,67,63,2,2,accent)
    block(ctx,67,69,2,2,accent)
    block(ctx,67,75,2,2,accent)
    for(const x of [54,70]){
      block(ctx,x,81,4,2,'#fff4e6')
      block(ctx,x+1,80,2,1,'#fff4e6')
    }
    glint(ctx,57,70,'#8eb8cb')
  }
}

function drawShoes(ctx,id){
  const index=choices.shoes.indexOf(id)
  if(index<0)return
  const [main,light,shade,accent]=palette[shoeColors[index]]
  const [top,toe,heel]=[
    [104,8,7],[113,8,6],[105,9,7],[112,8,6],[104,7,6],
    [106,8,7],[112,8,6],[104,8,7],[111,9,7],[105,9,7]
  ][index]
  for(const [x,side] of [[54,-1],[73,1]]){
    const shape=points=>points.map(([offset,y])=>[x+offset*side,y])
    poly(ctx,shape([[-5,top],[5,top],[5,113],[toe,117],[toe,121],[toe-3,123],[-heel+2,123],[-heel,121],[-heel,117],[-5,113]]),main)
    seam(ctx,shape([[-heel+1,120],[toe-1,120]]),index===8||index===3?accent:shade,2)
    poly(ctx,shape([[0,115],[4,115],[toe-2,118],[toe-3,119],[0,118]]),light,null)
    block(ctx,x-1,116,3,1,accent+'b0')
    if([0,3,5,8].includes(index)){
      for(const y of (index===0?[108,111,114]:[113,115]))block(ctx,x-3,y,6,1,accent)
      if(index===5)block(ctx,x-4,109,8,2,shade)
    }else if(index===9){
      for(const step of [-4,0,4])block(ctx,x+step-1,top-1,3,4,'#fff4e6')
      block(ctx,x-5,top+2,11,2,'#fff4e6')
    }else if(index===2||index===4){
      block(ctx,x-5,top+2,10,2,accent)
      block(ctx,x-2,top+3,4,3,shade)
      block(ctx,x-1,top+3,2,2,light)
    }else if(index===1||index===6){
      block(ctx,x-4,114,8,2,shade)
      glint(ctx,x,115,accent)
    }else{
      block(ctx,x-5,top+2,10,2,light)
      glint(ctx,x,111,accent)
    }
    if(index===2||index===5||index===8){
      for(const offset of [-4,0,4])block(ctx,x+offset,121,2,1,light)
    }
  }
}

let sprite

export function shadeIrisChannel(pigment,luma,original,amount){
  const light=Math.min(255,Math.floor((pigment*luma+64)/128))
  return Math.floor((light*amount+original*(256-amount)+128)/256)
}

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
      const luma=Math.min(255,Math.round((r+g+b)*128/(155+79+150)))
      for(let channel=0;channel<3;channel++){
        data[i+channel]=shadeIrisChannel(tone[channel],luma,data[i+channel],236)
      }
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
  const reference=part==='hair'||part==='eyes'?base:null
  const image=renderSprite(ctx.canvas.ownerDocument,reference,{[part]:id})
  const crop={
    hair:[31,1,66,71],tops:[38,52,52,48],pants:[43,69,43,46],
    shoes:[43,101,42,25],eyes:[46,30,36,17]
  }[part]
  const scale=Math.min(108/crop[2],90/crop[3])
  const width=crop[2]*scale,height=crop[3]*scale
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(image,...crop,(ctx.canvas.width-width)/2,(ctx.canvas.height-height)/2,width,height)
}
