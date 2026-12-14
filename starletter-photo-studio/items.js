// Strokes and fills are rendered at export resolution, including on a large banner.
const gold='#f9cf71', dark='#492e28', silver='#e1e7f5'
const paleGold='#fff0be', bronze='#a86a36', plumInk='#33263e'
const line=(c,points,color,width,close=false)=>{
  c.beginPath()
  c.moveTo(...points[0])
  for(const point of points.slice(1))c.lineTo(...point)
  if(close)c.closePath()
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke()
}
function oval(c,x,y,rx,ry,color,stroke,width=3){
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,2*Math.PI)
  if(color){c.fillStyle=color;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function poly(c,points,color,stroke,width=3){
  c.beginPath()
  c.moveTo(...points[0])
  for(const point of points.slice(1))c.lineTo(...point)
  c.closePath()
  if(color){c.fillStyle=color;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function rect(c,x,y,w,h,r,color,stroke,width=3){
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fillStyle=color
  c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function star(c,x,y,r,color,stroke=dark,points=5,inner=.48){
  const coords=Array.from({length:points*2},(_,i)=>{
    const a=-Math.PI/2+i*Math.PI/points, len=i%2?r*inner:r
    return [x+Math.cos(a)*len,y+Math.sin(a)*len]
  })
  poly(c,coords,color,stroke,2.5)
}
function vertical(c,top,bottom,stops){
  const shine=c.createLinearGradient(0,top,0,bottom)
  for(const [offset,color] of stops)shine.addColorStop(offset,color)
  return shine
}
function jewel(c,x,y,w,h,base,glow,shadow){
  poly(c,[[x-w*.58,y-h],[x+w*.58,y-h],[x+w,y-h*.28],[x,y+h],[x-w,y-h*.28]],base,plumInk,1.8)
  poly(c,[[x-w*.55,y-h*.85],[x+w*.49,y-h*.85],[x+w*.28,y-h*.30],[x-w*.27,y-h*.30]],glow)
  poly(c,[[x-w*.82,y-h*.25],[x-w*.27,y-h*.30],[x,y+h*.72]],shadow)
  poly(c,[[x+w*.28,y-h*.30],[x+w*.81,y-h*.25],[x,y+h*.72]],glow)
  line(c,[[x-w*.38,y-h*.77],[x-w*.17,y-h*.77]],'#fff7ee',1.5)
}
function lens(c,shape,color,edge){
  const glass=vertical(c,-16,16,[[0,'#cae9ff9c'],[.32,color],[.72,color],[1,'#251c38cc']])
  const frame=vertical(c,-17,17,[[0,paleGold],[.34,edge],[.65,bronze],[1,edge]])
  line(c,[[-48,-7],[-40,-6]],plumInk,5)
  line(c,[[48,-7],[40,-6]],plumInk,5)
  line(c,[[-48,-7],[-40,-6]],edge,2.7)
  line(c,[[48,-7],[40,-6]],edge,2.7)
  line(c,[[-13,-3],[0,-7],[13,-3]],plumInk,5)
  line(c,[[-13,-3],[0,-7],[13,-3]],frame,2.6)
  for(const x of [-26,26]){
    c.save()
    c.translate(x,0)
    if(shape==='cat'&&x<0)c.scale(-1,1)
    if(shape==='round'){
      oval(c,0,0,15.5,14.5,glass,plumInk,5)
      oval(c,0,0,15.5,14.5,null,frame,2.7)
    }else if(shape==='square'){
      rect(c,-16,-11,32,23,5,glass,plumInk,4.8)
      rect(c,-16,-11,32,23,5,null,frame,2.4)
    }else{
      const points=shape==='cat'?[[-16,-8],[17,-13],[14,2],[9,10],[2,13],[-9,10],[-14,4]]:
        [[-16,-10],[16,-10],[16,-1],[11,11],[3,14],[-5,13],[-13,6]]
      poly(c,points,glass,plumInk,4.2)
      poly(c,points,null,frame,2.6)
    }
    line(c,[[-10,-5],[-4,-8],[1,-8]],'#fff9eaac',1.6)
    line(c,[[-10,-2],[-6,-4]],'#e5f7ff77',1.1)
    oval(c,13,-6,1.1,1.1,paleGold)
    c.restore()
  }
  line(c,[[-4,-7],[1,-7],[6,-6]],paleGold,.9)
}
function earrings(c,style,color){
  const polished=vertical(c,-17,25,[[0,'#fff2be'],[.4,color],[.66,'#a36b42'],[1,color]])
  for(const x of [-34,34]){
    oval(c,x,-7,4,4,polished,plumInk,1.9)
    oval(c,x-1,-8,1.2,1.2,'#fff8db')
    if(style==='hoop'){
      oval(c,x,6,7.2,10.6,null,plumInk,5.1)
      oval(c,x,6,7.2,10.6,null,polished,3.2)
      line(c,[[x-6,0],[x-7,6],[x-5,12]],paleGold,1)
    }else{
      line(c,[[x,-3],[x,7]],bronze,3.5)
      oval(c,x,3,2.4,3.1,null,gold,1.45)
      if(style==='star'){
        star(c,x,15,9.5,polished)
        line(c,[[x-4,14],[x,10],[x+1,15]],paleGold,1.3)
      }else if(style==='ruby'){
        jewel(c,x,13,6.2,7.3,color,'#ff9eb5','#942949')
      }else{
        const nacre=c.createRadialGradient(x-3,8,1,x,12,8)
        nacre.addColorStop(0,'#fffdf6');nacre.addColorStop(.55,color);nacre.addColorStop(1,'#b799b9')
        oval(c,x,13,6.5,7.4,nacre,plumInk,1.8)
        oval(c,x-2,10,2,1.3,'#ffffffba')
      }
    }
  }
}
function ring(c,color,double=false){
  const metal=vertical(c,-11,14,[[0,'#fff8ed'],[.3,color],[.65,double?bronze:'#748298'],[1,color]])
  oval(c,0,1,10.5,10.5,null,plumInk,6.2)
  oval(c,0,1,10.5,10.5,null,metal,3.5)
  line(c,[[-7,-6],[-4,-9],[1,-9]],'#fff9e8',1.3)
  jewel(c,-1,10,double?3.5:3.1,3.5,double?'#e6b451':'#a3bdd6','#ffffff','#7585ab')
  if(double)oval(c,10,0,3.6,3.6,'#fff3cd',plumInk,1.7)
}
function curve(c,x,y,dx,dy,color,width){
  c.beginPath()
  c.moveTo(x-dx,y)
  c.quadraticCurveTo(x,y-dy,x+dx,y)
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke()
}
function eyes(c,finish){
  for(const x of [-21,21]){
    if(finish==='shadow'){
      curve(c,x,1,14,13,'#472e6390',6.2)
      curve(c,x,-1,12,13,'#a76eccae',6.3)
      curve(c,x,-2,10,11,'#e7b4f2ae',2.1)
      oval(c,x-3,-8,1.5,.7,'#fff0ffbd')
      continue
    }
    const edge=finish==='liner'?'#201933':'#684543'
    curve(c,x,3,12,12,edge,finish==='liner'?2.8:1.65)
    curve(c,x,1,7,10,finish==='liner'?'#81609688':'#fbd2b584',.9)
    if(finish==='liner'){
      const side=Math.sign(x)
      poly(c,[[x+side*5,-1],[x+side*13,-2],[x+side*17,-8],[x+side*13,-6],[x+side*11,1]],edge)
      line(c,[[x+side*9,0],[x+side*12,-4]],edge,1.8)
    }
  }
}
function blush(c,color){
  for(const x of [-22,22]){
    c.save()
    c.translate(x,0)
    c.scale(1,.57)
    const glaze=c.createRadialGradient(0,0,1,0,0,17)
    glaze.addColorStop(0,color)
    glaze.addColorStop(.60,color.slice(0,7)+'71')
    glaze.addColorStop(1,'#ff8e9200')
    oval(c,0,0,17,17,glaze)
    line(c,[[-5,-2],[-2,-5]],'#fff1d88a',1.4)
    line(c,[[1,-2],[4,-5]],'#fff1d863',1.1)
    c.restore()
  }
}
function lipstick(c,color){
  const enamel=vertical(c,-6,9,[[0,'#f9a6b7'],[.38,color],[.64,'#a54b68'],[1,color]])
  poly(c,[[-15,0],[-7,-4],[-5,-6],[0,-3],[6,-6],[15,0],[7,6],[0,8],[-7,6]],enamel,plumInk,1.7)
  line(c,[[-13,0],[-5,1],[0,2],[7,1],[13,0]],'#63263d',1.2)
  line(c,[[-4,4],[1,5],[5,4]],'#ffdee6bb',1.3)
}
function flower(c,x,y,r,color,center){
  for(let i=0;i<6;i++){const a=i*Math.PI/3;oval(c,x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,r*.52,r*.52,color,dark,1.8)}
  oval(c,x,y,r*.38,r*.38,center,dark,1.6)
}
function crown(c,color){
  const metal=vertical(c,-24,18,[[0,paleGold],[.4,color],[.68,'#c88a51'],[1,color]])
  poly(c,[[-26,10],[-34,-12],[-16,-6],[0,-24],[16,-6],[34,-12],[26,10]],metal,plumInk,3.5)
  line(c,[[-27,-7],[-16,-3],[0,-18],[16,-3],[27,-7]],paleGold,1.35)
  line(c,[[0,-17],[0,-8]],'#fff9e5',1.2)
  rect(c,-28,8,56,9,2.7,metal,plumInk,2)
  line(c,[[-25,10],[25,10]],paleGold,1.2)
  for(const x of [-15,15])oval(c,x,2,3.1,3.6,'#fff1c8',bronze,1.2)
  jewel(c,0,1,5.6,7.1,color===gold?'#db637f':'#57ab84',color===gold?'#ffaac5':'#bdf9d4',plumInk)
  for(const x of [-21,-10,0,10,21])oval(c,x,13,.85,.8,paleGold)
}
function bow(c,color){
  const silk=vertical(c,-19,18,[[0,'#ffbdc8'],[.48,color],[.72,'#994e73'],[1,color]])
  for(const side of [-1,1]){
    const mirror=points=>points.map(([x,y])=>[x*side,y])
    poly(c,mirror([[4,0],[14,6],[22,21],[14,19],[10,25],[4,9]]),color,plumInk,2)
    poly(c,mirror([[4,-2],[29,-16],[36,-10],[34,10],[28,15],[4,4]]),silk,plumInk,2.6)
    line(c,mirror([[26,-11],[20,-9],[11,-4]]),'#ffdce4',1.7)
    line(c,mirror([[25,6],[17,7],[9,3]]),'#833d65',2.1)
  }
  rect(c,-7,-8,14,16,4,'#ffbcbd',dark)
  line(c,[[-3,-5],[2,-5]],'#fff2eb',1.2)
}
function moon(c){
  c.beginPath()
  c.arc(0,0,22,-1.05,1.08,true)
  c.quadraticCurveTo(-19,1,11,-19)
  c.fillStyle=vertical(c,-22,23,[[0,'#fff5be'],[.46,gold],[.82,'#cf8b4c'],[1,'#fbd889']])
  c.fill()
  c.strokeStyle=dark
  c.lineWidth=3
  c.stroke()
  star(c,20,0,11,'#fff4c5',dark,4,.29)
  line(c,[[-11,-16],[-15,-10],[-17,-3],[-16,4]],paleGold,1.4)
  line(c,[[17,0],[20,-5],[21,1]],'#d59451',1.25)
  oval(c,-10,13,1.4,1.2,'#ad753c')
}
function stamp(c,color,flowerSeal=false){
  rect(c,-25,-19,50,38,3,color,plumInk,2.4)
  for(const x of [-18,-12,-6,0,6,12,18]){
    oval(c,x,-17.7,1.3,1.15,'#fff1d6')
    oval(c,x,17.7,1.3,1.15,'#fff1d6')
  }
  for(const y of [-11,-5,1,7,13])for(const x of [-23.7,23.7])oval(c,x,y,1.1,1.15,'#fff1d6')
  rect(c,-18,-12,36,24,2,'#fff0c7','#bd855f',1.6)
  if(flowerSeal)flower(c,0,0,7.5,'#e084a5',gold)
  else star(c,0,0,9.7,'#e59d56','#b57542')
  for(const y of [-4,0,4])line(c,[[11,y],[15,y]],'#a16c4d',.7)
}
function twig(c){
  curve(c,0,7,27,-14,'#385647',4.2)
  curve(c,0,7,27,-13,'#8aab64',2)
  for(const x of [-23,-14,-7,7,14,23]){
    const y=Math.abs(x)<15?8:3,side=Math.sign(x)
    poly(c,[[x-side*5,y+3],[x-side*2,y-3],[x+side*5,y-5],[x+side*4,y+1]],'#9fbe74','#385647',1.3)
    line(c,[[x-side*3,y+2],[x+side*2,y-2]],'#d5dfa0',1.05)
  }
  flower(c,-10,11,6,'#f5adba','#ffe199')
  flower(c,11,10,5.4,'#d2b4ee','#ffe199')
  flower(c,0,12,8,'#ffe5a8','#e9975f')
}

// Category, artwork, and an initial centre on the square portrait.
const entry=(category,paint,x,y,size)=>({category,paint,x,y,size})
export const items={
  shades:entry('glasses',c=>lens(c,'square','#272e3e','#efb96d'),.50,.40,.55),
  round:entry('glasses',c=>lens(c,'round','#654969a9','#f5d093'),.50,.40,.50),
  cat:entry('glasses',c=>lens(c,'cat','#733450','#f79cb6'),.50,.40,.54),
  ocean:entry('glasses',c=>lens(c,'aviator','#467b9bba','#bde4e8'),.50,.40,.54),
  pearl:entry('jewelry',c=>earrings(c,'pearl','#fff1d4'),.50,.50,.52),
  hoop:entry('jewelry',c=>earrings(c,'hoop',gold),.50,.50,.52),
  starDrop:entry('jewelry',c=>earrings(c,'star','#ffda88'),.50,.50,.55),
  ruby:entry('jewelry',c=>earrings(c,'ruby','#ed7892'),.50,.50,.52),
  silverNose:entry('jewelry',c=>ring(c,silver),.51,.46,.15),
  goldNose:entry('jewelry',c=>ring(c,gold,true),.51,.46,.17),
  eyelid:entry('makeup',c=>eyes(c,'crease'),.50,.36,.58),
  eyeliner:entry('makeup',c=>eyes(c,'liner'),.50,.40,.58),
  violet:entry('makeup',c=>eyes(c,'shadow'),.50,.39,.58),
  blush:entry('makeup',c=>blush(c,'#ef768ba6'),.50,.50,.54),
  peach:entry('makeup',c=>blush(c,'#f59f79bd'),.50,.50,.54),
  lips:entry('makeup',c=>lipstick(c,'#cd5972'),.50,.51,.24),
  coral:entry('makeup',c=>lipstick(c,'#e5856c'),.50,.51,.24),
  crown:entry('decor',c=>crown(c,gold),.50,.19,.43),
  crownMint:entry('decor',c=>crown(c,'#a9cf9e'),.50,.19,.43),
  bow:entry('decor',c=>bow(c,'#e48193'),.65,.25,.34),
  moon:entry('decor',moon,.77,.25,.29),
  stamp:entry('decor',c=>stamp(c,'#cf9575'),.24,.69,.30),
  flower:entry('decor',c=>stamp(c,'#b98caf',true),.74,.69,.30),
  garland:entry('decor',twig,.51,.76,.36)
}

export function drawItem(context,item){
  context.lineCap='round'
  context.lineJoin='round'
  item.paint(context)
}

const categoryPreview={
  glasses:[0,0,104,36],
  jewelry:[0,6,94,42],
  makeup:[0,-1,87,34]
}
const itemPreview={
  silverNose:[0,1,40,33],goldNose:[1,1,44,33],
  lips:[0,1,48,24],coral:[0,1,48,24],
  crown:[0,-3,78,51],crownMint:[0,-3,78,51],
  bow:[0,4,82,50],moon:[3,0,66,53],
  stamp:[0,0,65,52],flower:[0,0,65,52],garland:[0,6,68,38]
}

export function drawItemTile(ctx,kind){
  const item=items[kind]
  // Small items get a tighter icon crop. Their size on the canvas stays independent.
  const [x,y,w,h]=itemPreview[kind]??categoryPreview[item.category]
  const scale=Math.min((ctx.canvas.width-14)/w,(ctx.canvas.height-18)/h)
  ctx.save()
  ctx.translate(ctx.canvas.width/2,ctx.canvas.height/2)
  ctx.scale(scale,scale)
  ctx.translate(-x,-y)
  drawItem(ctx,item)
  ctx.restore()
}
