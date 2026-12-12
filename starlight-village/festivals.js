const themes={
  blossom:{stall:0,statue:6,tones:['#ff80ab','#fff3c5','#ffc7db']},
  fireworks:{stall:1,statue:7,tones:['#9cdaff','#fff7ab','#e999ff']},
  harvest:{stall:2,statue:5,tones:['#ffb842','#fc7139','#fff6c3']},
  yule:{stall:3,statue:4,tones:['#ff594a','#6eecc2','#fff7a8']}
}
const events={spring:'blossom',summer:'fireworks',fall:'harvest',winter:'yule'}
export function festivalOf(season,choice='seasonal'){
  return choice==='seasonal'?events[season]:Object.hasOwn(themes,choice)?choice:'noFestival'
}
const cells=[
  [0,0,411,397],[422,0,403,396],[835,0,418,402],
  [4,402,404,389],[430,401,394,381],[830,433,418,340],
  [0,798,410,430],[420,788,394,443],[835,786,412,442]
]
function place(c,asset,cell,x,y,h){
  const [a,b,w,d]=cells[cell],width=w*h/d
  c.fillStyle='#35243c65'
  c.beginPath();c.ellipse(x,y-1,width*.55,4,0,0,Math.PI*2);c.fill()
  c.drawImage(asset,a,b,w,d,x-width/2,y-h,width,h)
}
// A 3:1 header keeps the foreground on the same plane as the front doors.
const stalls=header=>header?[36,446,175]:[81,400,219]
export function decorate(c,asset,{festival,night,header},glow){
  const theme=themes[festival]
  if(!theme||!asset.naturalWidth)return
  const [left,right,y]=stalls(header)
  place(c,asset,theme.stall,left,y,53)
  place(c,asset,theme.statue,right,y-1,festival==='yule'?72:festival==='harvest'?42:56)
  if(festival==='yule')place(c,asset,8,right-33,y+1,31)
  c.save()
  for(const origin of [0,285]){
    const y=i=>7+17*Math.sin(Math.PI*i/195)
    c.beginPath()
    for(let i=0;i<=195;i+=3)c.lineTo(origin+i,y(i))
    c.strokeStyle='#502636';c.lineWidth=1.35;c.stroke()
    for(let j=0;j<13;j++){
      const x=origin+j*15+8,h=y(x-origin)
      const color=theme.tones[j%3]
      if(night)glow(c,x,h+5,11,color+'99')
      c.fillStyle='#492537';c.fillRect(x-2,h,4,8)
      c.fillStyle=color;c.fillRect(x-3,h+2,6,5)
      c.fillStyle='#fff8d9';c.fillRect(x-1,h+2,2,4)
    }
  }
  c.restore()
}
function burst(c,x,y,age,base,glow){
  if(age<0||age>1.45)return
  const t=Math.min(1,age/1.45)
  const size=36*(1-Math.exp(-3.6*t))
  c.globalAlpha=Math.min(1,(1-t)*2.4)
  if(t<.15)glow(c,x,y,17,base)
  for(let j=0;j<30;j++){
    const a=Math.PI*j/15,rad=size*(j%2 ? .72 : 1)
    const u=x+Math.cos(a)*rad,v=y+Math.sin(a)*rad+15*t*t
    c.strokeStyle=base;c.lineWidth=1
    c.beginPath();c.moveTo(x+Math.cos(a)*rad*.79,y+Math.sin(a)*rad*.79+10*t*t)
    c.lineTo(u,v);c.stroke()
    c.fillStyle=j%2?'#fffbd1':base
    c.fillRect(Math.floor(u),Math.floor(v),1.6,1.6)
  }
}
export function celebrate(c,{festival,night,still,header},s,glow){
  const theme=themes[festival]
  if(!theme)return
  c.save()
  const [left,right,bottom]=stalls(header)
  if(festival==='fireworks'){
    const tones=night?['#ff89d9','#ffdf60','#80f7ee']:['#ff629f','#ffe14b','#6bdaff']
    for(const [j,x] of [150,331,49,439].entries()){
      const cycle=s+j*1.17
      burst(c,x,j<2?(header?63:53):77,still?(j<2?.65:2):cycle%4.6,tones[(j+Math.floor(cycle/4.6))%3],glow)
    }
  }else if(festival==='harvest'||festival==='blossom'){
    for(let j=0;j<22;j++){
      const x=(j*83+Math.sin(s+j)*12+480)%480,y=(j*59+s*(8+j%12))%244
      c.fillStyle=theme.tones[j%3]
      c.beginPath();c.ellipse(x,y,1.9,.96,s*1.5+j,0,Math.PI*2);c.fill()
    }
  }else{
    for(const [j,[dx,dy]] of [[0,62],[-10,42],[10,36],[-4,24],[14,18],[-16,24]].entries()){
      const x=right+dx,y=bottom-dy
      c.globalAlpha=still ? .9 :.62+.32*Math.sin(s*2+j)
      glow(c,x,y,j?5:10,theme.tones[(j+2)%3])
      c.fillStyle='#fffbca';c.fillRect(x-1,y-1,2,2)
    }
  }
  if(night){
    c.globalAlpha=.65
    glow(c,left,bottom-26,27,'#ffac51b0')
    glow(c,right,bottom-25,24,'#ffdb81a8')
  }
  c.restore()
}
