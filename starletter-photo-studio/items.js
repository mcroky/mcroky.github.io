// Strokes and fills are rendered at export resolution, including on a large banner.
const gold='#f9cf71', dark='#492e28', silver='#e1e7f5'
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
  c.fillStyle=color
  c.fill()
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
function lens(c,shape,color,edge){
  line(c,[[-12,-3],[0,-8],[12,-3]],edge,4)
  line(c,[[-47,-8],[-40,-7]],edge,4)
  line(c,[[47,-8],[40,-7]],edge,4)
  for(const x of [-26,26]){
    if(shape==='round')oval(c,x,0,15,15,color,edge,4)
    else if(shape==='square')rect(c,x-16,-12,32,24,5,color,edge,4)
    else poly(c,[[x-16,-12],[x+16,-8],[x+12,9],[x+5,13],[x-8,10],[x-14,5]],color,edge,4)
    line(c,[[x-9,-5],[x-2,-9]],'#ffffff8a',2.5)
  }
}
function earrings(c,style,color){
  for(const x of [-34,34]){
    oval(c,x,-6,4,4,gold,dark,2)
    if(style==='hoop'){
      oval(c,x,6,7,10,null,dark,4.5)
      oval(c,x,6,7,10,null,color,2.8)
    }else{
      line(c,[[x,-3],[x,7]],gold,3)
      if(style==='star')star(c,x,14,9,color)
      else oval(c,x,12,6.5,7,color,dark,2.5)
    }
  }
}
function ring(c,color,double=false){
  oval(c,0,1,11,11,null,dark,7)
  oval(c,0,1,11,11,null,color,4)
  oval(c,0,10,2.4,2.4,'#fff3c9')
  if(double)oval(c,11,0,4,4,'#f1fafc',dark,2)
}
function curve(c,x,y,dx,dy,color,width){
  c.beginPath()
  c.moveTo(x-dx,y)
  c.quadraticCurveTo(x,y-dy,x+dx,y)
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke()
}
function eyes(c,color,width,lashes=false){
  for(const x of [-21,21]){
    curve(c,x,3,12,12,color,width)
    if(lashes)for(const i of [7,11])line(c,[[x+Math.sign(x)*i,1],[x+Math.sign(x)*(i+4),-5]],color,width)
  }
}
function blush(c,color){
  for(const x of [-22,22]){
    c.save()
    c.translate(x,0)
    c.scale(1,.57)
    const glaze=c.createRadialGradient(0,0,1,0,0,17)
    glaze.addColorStop(0,color)
    glaze.addColorStop(1,'#ff8e9200')
    oval(c,0,0,17,17,glaze)
    c.restore()
  }
}
function lipstick(c,color){
  poly(c,[[-15,0],[-6,-6],[0,-3],[6,-6],[15,0],[6,7],[0,9],[-6,7]],color,dark,1.7)
  curve(c,0,1,12,2,'#542230',1.5)
  curve(c,2,5,5,-2,'#ffd8df7f',1.7)
}
function flower(c,x,y,r,color,center){
  for(let i=0;i<6;i++){const a=i*Math.PI/3;oval(c,x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,r*.52,r*.52,color,dark,1.8)}
  oval(c,x,y,r*.38,r*.38,center,dark,1.6)
}
function crown(c,color){
  poly(c,[[-26,11],[-34,-12],[-16,-6],[0,-24],[16,-6],[34,-12],[26,11]],color,dark,3)
  rect(c,-27,9,54,8,3,'#d7894d',dark)
  for(const x of [-15,0,15])oval(c,x,2,3.8,4.8,x===0?'#e9728c':'#fff0c6',dark,1.6)
}
function bow(c,color){
  poly(c,[[-4,-2],[-29,-16],[-36,-10],[-34,10],[-28,15],[-4,4]],color,dark)
  poly(c,[[4,-2],[29,-16],[36,-10],[34,10],[28,15],[4,4]],color,dark)
  rect(c,-7,-8,14,16,4,'#ffbcbd',dark)
  line(c,[[-24,-3],[-13,0]],'#ffd5d7',2)
  line(c,[[24,-3],[13,0]],'#ffd5d7',2)
}
function moon(c){
  c.beginPath()
  c.arc(0,0,22,-1.05,1.08,true)
  c.quadraticCurveTo(-19,1,11,-19)
  c.fillStyle=gold
  c.fill()
  c.strokeStyle=dark
  c.lineWidth=3
  c.stroke()
  star(c,20,0,11,'#fff4c5',dark,4,.29)
}
function stamp(c,color,flowerSeal=false){
  rect(c,-25,-19,50,38,4,color,dark)
  rect(c,-19,-13,38,26,2,'#fff0c7','#cb9a6d',2)
  if(flowerSeal)flower(c,0,0,8,'#e084a5',gold)
  else star(c,0,0,10,'#e59d56',null)
}
function twig(c){
  curve(c,0,7,27,-14,'#577650',3)
  for(const x of [-22,-10,10,22])oval(c,x,3+(Math.abs(x)<15?5:0),6,3,'#9fbe74','#385647',1.6)
  flower(c,0,10,9,'#ffe5a8','#e9975f')
}

// Category, artwork, and an initial centre on the square portrait.
const entry=(category,paint,x,y,size)=>({category,paint,x,y,size})
export const items={
  shades:entry('glasses',c=>lens(c,'square','#272e3e','#efb96d'),.50,.40,.55),
  round:entry('glasses',c=>lens(c,'round','#654969a9','#f5d093'),.50,.40,.50),
  cat:entry('glasses',c=>lens(c,'cat','#733450','#f79cb6'),.50,.40,.54),
  ocean:entry('glasses',c=>lens(c,'round','#467b9bba','#bde4e8'),.50,.40,.54),
  pearl:entry('jewelry',c=>earrings(c,'pearl','#fff1d4'),.50,.50,.52),
  hoop:entry('jewelry',c=>earrings(c,'hoop',gold),.50,.50,.52),
  starDrop:entry('jewelry',c=>earrings(c,'star','#ffda88'),.50,.50,.55),
  ruby:entry('jewelry',c=>earrings(c,'pearl','#ed7892'),.50,.50,.52),
  silverNose:entry('jewelry',c=>ring(c,silver),.51,.46,.15),
  goldNose:entry('jewelry',c=>ring(c,gold,true),.51,.46,.17),
  eyelid:entry('makeup',c=>eyes(c,'#4e302f',2),.50,.36,.58),
  eyeliner:entry('makeup',c=>eyes(c,'#211d27',3.6,true),.50,.40,.58),
  violet:entry('makeup',c=>eyes(c,'#ab7299',7),.50,.39,.58),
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
