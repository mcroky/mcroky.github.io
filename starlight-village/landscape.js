import {decorate,celebrate,festivalOf} from './festivals.js'
import {character,routine} from './life.js'
// Original 480 × 282 pixel map. Coordinates are local to the current lane.
// A cached landscape is shared by the ambient and character passes.
const W=480,H=282
export const plots=[[87,137],[240,107],[390,137]]
const roofs=[
  ['#4b283b','#91364a','#c44a4d','#ed6960','#ffae78'],
  ['#1e334a','#18506a','#187887','#32abb0','#8ce2d2'],
  ['#3d3157','#594783','#8565ac','#b087cc','#edb0c2'],
  ['#4c3433','#ae5336','#d87537','#f3a043','#ffe397'],
  ['#1c3e46','#285a53','#348262','#69a550','#c6d962'],
  ['#233761','#2e4e89','#396eba','#669cde','#badeff']
]
const colors=['#ff7372','#64d5e4','#c59afa','#ffb434','#ffd4dc','#a6e8f1']
export function seasonOf(period){
  const m=Number(period.slice(-2))
  return m===12||m<=2?'winter':m<6?'spring':m<9?'summer':'fall'
}
export function growth(p){
  return {level:[3,10,30,100].filter(k=>p.total>=k).length,
    tree:p.months.size>=12?2:p.months.size>=6?1:0}
}
function rng(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
function brush(ctx){
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  const oval=(x,y,w,h,c)=>{
    for(let i=-h;i<=h;i++){
      const r=Math.round(w*Math.sqrt(1-(i/(h+.38))**2))
      rect(x-r,y+i,2*r+1,1,c)
    }
  }
  const line=(x,y,u,v,c,size=1)=>{
    const n=Math.max(1,Math.abs(u-x),Math.abs(v-y))
    for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,size,size,c)
  }
  return {rect,oval,line}
}
// Frame bounds in the original transparent 1254px atlas. Anchors are doorsteps.
const frames=[
  [0,0,401,396,177,382],[414,0,409,397,580,382],[839,0,401,394,1045,377],
  [0,402,398,405,178,792],[406,413,432,392,559,791],[851,397,393,410,1024,792],
  [0,811,405,436,195,1228],[450,810,324,440,607,1232],[800,810,454,438,1024,1233]
]
function asset(name){
  if(typeof Image==='undefined')return null
  const image=new Image()
  image.dataset.asset=new URL(name,import.meta.url).href
  return image
}
function loadArt(image){
  if(!image.src||image.complete&&!image.naturalWidth)image.src=image.dataset.asset
  return image
}
export const milestones=[1,10,30,50,100,300,500,1000]
export const rankOf=n=>milestones.filter(k=>n>=k).length-1
const estates=asset('estates.png'),festivals=asset('festivals.png')
const parts=[[0,80,418,338],[420,29,416,390],[840,4,414,415],[0,460,412,410],[424,424,407,441],[837,420,417,448],[0,1007,418,190],[425,894,408,359],[840,875,414,370]]
function ornament(c,id,x,y,h){
  const [u,v,w,b]=parts[id],width=w*h/b
  c.drawImage(estates,u,v,w,b,x-width/2,y-h,width,h)
}
export function building(c,style,rank,x,y,height){
  if(!estates.naturalWidth||rank===1||rank===2)stamp(c,style,x,y,height*.88)
  else ornament(c,rank===0?0:rank-2,x,y,height*[.62,.86,.88,.92,.99,1,1.03,1.07][rank])
}
const cast=asset('cast.png'),walk=asset('walk.png'),greet=asset('greet.png')
const atlas=asset('cottages.png'),meadow=asset('meadow.png'),frost=asset('frost.png')
function stamp(c,n,x,y,height){
  const [u,v,w,h,a,b]=frames[n],k=height/h
  c.drawImage(atlas,u,v,w,h,x-(a-u)*k,y-(b-v)*k,w*k,height)
}
export function mapDetail(c,id,x,y,height){
  shadow(c,x,y,height*.45,height*.1)
  stamp(c,id,x,y,height)
}
function glow(c,x,y,r,color){
  const gradient=c.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent')
  c.fillStyle=gradient;c.fillRect(x-r,y-r,2*r,2*r)
}
function shadow(c,x,y,w,h){
  c.save()
  c.translate(x,y);c.scale(w,h)
  glow(c,0,0,1,'#14232ce6')
  c.restore()
}
function light(c,x,y,w=15){
  c.save();c.globalCompositeOperation='lighter'
  glow(c,x,y,w*1.55,'#ff7b235e');glow(c,x,y,w*.58,'#ffb739ce')
  c.restore()
}
function landscape(ctx,scene){
  const {zone,season,night,homes}=scene
  const winter=season==='winter'
  ctx.save()
  if(season==='fall')ctx.filter='sepia(.15) hue-rotate(-35deg) saturate(1.18)'
  ctx.drawImage(winter?frost:meadow,0,0,W,H)
  ctx.restore()
  if(season==='fall'){
    // Keep the river blue and the stone plaza warm even on the amber map.
    ctx.save()
    ctx.beginPath();ctx.moveTo(35,253);ctx.lineTo(209,237);ctx.lineTo(271,237)
    ctx.lineTo(445,251);ctx.lineTo(445,282);ctx.lineTo(35,282);ctx.closePath()
    ctx.moveTo(285,172);ctx.ellipse(240,172,45,29,0,0,Math.PI*2)
    ctx.clip();ctx.drawImage(meadow,0,0,W,H);ctx.restore()
  }
  const lamps=[[164,101],[315,101],[194,197],[286,197],[240,154]],smoke=[]
  if(season==='spring'){
    stamp(ctx,8,43,223,74);stamp(ctx,8,435,223,76)
    stamp(ctx,8,156,48,86);stamp(ctx,8,322,39,78)
  }
  for(let j=0;j<plots.length;j++){
    const [x,y]=plots[j],home=homes[j]
    if(home)paintGarden(ctx,{home,x,y,zone,j,height:j===1?85:92},lamps,smoke)
  }
  // A third seat for the middle cottage, between the two riverside benches.
  const pen=brush(ctx)
  shadow(ctx,304,132,24,5)
  for(const x of [290,317]){
    pen.rect(x,114,3,20,'#543229');pen.rect(x+1,115,1,17,'#c28148')
    pen.oval(x+1,113,2,2,'#70462b');pen.rect(x,112,2,1,'#fed685')
  }
  for(const y of [115,119,125,128]){
    pen.rect(289,y,32,4,'#593425');pen.rect(290,y,30,2,'#a85c36');pen.rect(290,y,30,1,'#edb06b')
    for(const x of [291,317])pen.rect(x,y+1,1,1,'#fff19f')
    pen.rect(296+(y%5)*2,y+1,6,1,'#98522c')
  }
  for(const x of [288,319]){
    pen.rect(x,122,3,8,'#664128');pen.rect(x,122,3,2,'#df994a')
    for(const d of [-3,0,3]){
      pen.oval(x+d,133,3,2,'#436a32');pen.oval(x+d,132,2,1,'#90bb44')
      pen.rect(x+d-1,130,2,2,d?'#fff09b':'#fc96a0')
    }
  }
  shadow(ctx,241,178,28,8)
  stamp(ctx,7,240,177,52)
  decorate(ctx,festivals,scene,glow)
  if(night){
    const sky=ctx.createLinearGradient(0,0,0,H)
    sky.addColorStop(0,'#0b103fa8');sky.addColorStop(.62,'#1224567d');sky.addColorStop(1,'#19255399')
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H)
    for(const [x,y] of lamps)light(ctx,x,y)
  }
  const edges=ctx.createRadialGradient(240,140,120,240,140,281)
  edges.addColorStop(0,'#14152a00')
  edges.addColorStop(1,night?'#060826b8':'#061e324d')
  ctx.fillStyle=edges;ctx.fillRect(0,0,W,H)
  if(night){ctx.save();ctx.globalAlpha=.57;decorate(ctx,festivals,scene,glow);ctx.restore()}
  return smoke
}

function paintGarden(ctx,{home,x,y,zone,j,height},lamps,smoke){
  const {style,level,tree}=home
  const rand=rng(zone*13+j+87)
  const tint=colors[style]
  if(tree){
    const end=x+(j===2?-49:54)
    shadow(ctx,end,y-7,30,6)
    stamp(ctx,8,end,y-7,tree===2?65:42)
  }
  shadow(ctx,x+5,y-1,65,13)
  const rank=home.rank??rankOf(home.person.total)
  building(ctx,style,rank,x,y,height)
  if(estates.naturalWidth){
    if(rank>=1)stamp(ctx,7,x-31,y+10,17)
    if(rank>=2)for(const side of [-1,1])ornament(ctx,6,x+side*37,y+5,12)
    if(rank>=4)ornament(ctx,7,x+(j===2?-54:54),y+15,30)
    if(rank>=5)ornament(ctx,8,x,y+11,36)
  }
  if(rank===0)smoke.push([x+14,y-54])
  if(rank===3)smoke.push([x+21,y-height*.89])
  const chimney=[[24,86],[29,85],[28,82],[33,74],[30,84],null][style]
  if(chimney&&(rank===1||rank===2))smoke.push([x+chimney[0],y-chimney[1]*height*.88/92])
  for(const [a,b] of [
    [[-19,25],[26,26],[0,57]], [[-4,51],[27,24]], [[-20,26],[20,25],[-16,48]],
    [[-18,27],[22,28]], [[-17,27],[18,25]], [[-17,24],[26,23]]
  ][style])lamps.push([x+a,y-b*height/92])
  function blossom(u,v,s){
    ctx.save();ctx.translate(u,v);ctx.scale(s,s)
    const {rect:r,oval:o}=brush(ctx)
    ctx.scale(.32,.32)
    o(1,3,10,3,'#222f385c')
    o(-4,0,5,3,'#1f5b39');o(4,0,5,3,'#285639')
    o(-4,-1,4,2,'#69a63a');o(4,-1,3,2,'#94c749')
    r(-1,-6,2,7,'#4d792b')
    for(let k=0;k<5;k++){
      const a=k*Math.PI*2/5
      o(4*Math.cos(a),-9+4*Math.sin(a),4,4,'#763648')
    }
    for(let k=0;k<5;k++){
      const a=k*Math.PI*2/5
      o(4*Math.cos(a),-10+4*Math.sin(a),3,3,tint)
    }
    o(-1,-11,3,3,'#ffe285');r(-5,-14,4,2,'#fff7e0')
    ctx.restore()
  }
  blossom(x-15,y+2,1.25)
  for(const sign of [-1,1]){
    if(level>=1)for(let k=0;k<11;k++)blossom(x+sign*(19+k*2.2),y-1-rand()*4,.7+rand()*.48)
    if(level>=2)for(let k=0;k<9;k++)blossom(x+sign*(14+rand()*3)+(1-j)*k*k*.46,y+3+k*3.35,.66+rand()*.39)
    if(level>=3)for(let k=0;k<17;k++)blossom(x+sign*(39+rand()*5),y-3-k*1.8,.82)
    if(level>=4&&rank<5)for(let k=0;k<23;k++){
      const angle=k*Math.PI/44
      blossom(x+sign*Math.cos(angle)*15,y-Math.sin(angle)*30,.9)
    }
  }
}
// Draw at half-unit resolution. The boot and sleeve pairs swing in opposition.
// Facing and foot contact follow the direction and phase of the walking route.
// Front poses. Each cell is 418 px wide. The last coordinate is the sole line.
const front=[[0,0,411],[1,0,412],[2,0,414],[0,419,830],[1,419,830],[2,419,830],[0,837,1237],[1,910,1210],[2,940,1210]]
function sprite(ctx,index,x,y,height,happy=false){
  const [col,top,base]=front[index]
  const w=height*418/(base-top)
  ctx.drawImage(happy&&greet.naturalWidth?greet:cast,col*418,top,418,base-top,x-w/2,y-height,w,height)
}
// Contact and passing poses. Use the soles as pivots, including the uphill delivery.
const strideRows=[[13,314],[320,617],[622,928],[947,1237]]
const stridePivots=[176,480,795,1093,181,487,795,1102,180,478,800,1103,176,477,782,1099]
function walking(ctx,index,x,y,height,distance,facing){
  const pose=Math.floor(distance/7)%2
  const cell=index*2+pose
  const [top,bottom]=strideRows[Math.floor(cell/4)]
  const left=[0,315,630,940][cell%4]
  const units=height/(bottom-top)
  ctx.save()
  ctx.translate(x,y-pose*.85)
  if(facing<0)ctx.scale(-1,1)
  ctx.drawImage(walk,left,top,310,bottom-top,(left-stridePivots[cell])*units,-height,310*units,height)
  ctx.restore()
}
function costume(ctx,dye,x,y,paint){
  paint()
  if(!dye)return
  // Tint the fabric below the chin. Keep hair, faces and highlights unchanged.
  ctx.save()
  ctx.beginPath();ctx.rect(x-19,y-14.5,38,15);ctx.clip()
  ctx.filter='hue-rotate('+dye+'deg)'
  paint()
  ctx.restore()
}
function villager(ctx,x,y,style,step,facing,back,night,courier=false,happy=false,dye=0){
  if(!cast.naturalWidth)return fallback(ctx,x,y,style,step,facing,back,night,courier)
  shadow(ctx,x,y,10,2.6)
  const index=courier?6:style,height=courier?37:36
  costume(ctx,dye,x,y,()=>{
    if((facing||back)&&walk.naturalWidth)walking(ctx,back?7:index,x,y,height,step,back?1:facing)
    else sprite(ctx,index,x,y,height,happy)
  })
}

function fallback(ctx,x,y,style,step,facing,back,night,courier=false){
  const ink='#302339',skin='#ffe1b3',hair=['#86452d','#492d34','#4c305d','#693b2c','#553041','#a14d3b'][style]
  const [,deep,mid,bright,hi]=roofs[style]
  shadow(ctx,x+1,y,11,3.6)
  ctx.save()
  ctx.translate(Math.round(x*2)/2,Math.round(y*2)/2)
  ctx.scale(facing<0?-.54:.54,.54)
  const {rect:r,oval:o,line:l}=brush(ctx)
  const wave=Math.sin(step),stride=Math.round(4*wave)
  for(const side of [-1,1]){
    const u=side*5+stride*side,v=side*wave>0?-2:0
    l(side*4,-11,u-2,v-5,ink,5)
    r(u-3,v-6,7,6,ink);r(u-2,v-6,5,4,'#94442e')
    r(u-1,v-3,6,3,ink);r(u,v-3,4,1,'#e59958')
  }
  ctx.translate(0,Math.round(Math.abs(wave)*-1.5))
  if(style===2||style===4){
    o(-10,-26,6,11,ink);o(-10,-26,5,9,hair)
    r(-13,-23,7,2,hi)
  }
  for(const side of [-1,1]){
    const u=side*10-side*stride
    l(side*7-2,-22,u-2,-14,ink,6)
    l(side*7-1,-21,u-1,-15,bright,4)
    o(u,-11,3,3,ink);o(u,-11,2,2,skin)
  }
  o(0,-15,10,10,ink);r(-10,-13,21,5,ink)
  o(0,-15,8,8,deep);r(-8,-15,17,5,mid)
  r(-6,-18,10,7,bright);r(-8,-11,17,2,hi)
  r(1,-16,2,2,'#ffdb76');r(1,-13,2,2,'#ffdb76')
  if(courier||back){
    l(7,-21,-9,-10,'#632e2a',3);l(7,-21,-9,-10,'#e99d4b')
    r(-14,-15,12,10,ink);r(-13,-14,10,8,'#ae512c')
    r(-13,-14,10,4,'#f2a556');r(-9,-11,2,3,'#ffe585')
  }
  r(-9,-23,19,5,ink);r(-8,-22,17,3,'#f4874d')
  r(-7,-22,12,2,'#ffdc72');r(-7,-18,4,6,'#ad3543')
  o(0,-32,14,12,ink);o(0,-32,13,11,hair)
  if(!back){
    const f=facing?3:0
    o(f,-29,11,8,'#e49670');o(f,-30,10,8,skin)
    o(f-10,-28,2,3,'#ffbf8e')
    r(f-8,-26,4,2,'#f5967b');r(f+5,-26,4,2,'#f5967b')
    for(const side of [-1,1]){
      const u=f+side*5
      r(u-2,-31,4,5,ink);r(u,-31,1,2,'#fff9e2')
    }
    r(f-1,-25,3,1,'#b95a55')
    o(f-7,-36,6,5,hair);o(f+1,-37,6,5,hair)
    r(f-11,-34,2,7,hair);r(f-9,-37,5,1,'#dd905a')
  }
  if(style%2===0||courier){
    o(-1,-41,14,7,ink);o(-1,-41,13,6,deep)
    o(-3,-42,10,4,mid);r(-11,-44,11,2,bright)
    r(-13,-40,26,2,hi)
    r(-14,-38,31,4,ink);r(-13,-38,28,2,bright)
    if(courier){
      r(-4,-44,10,6,'#fff8d8');l(-4,-44,1,-41,'#be693e');l(1,-41,5,-44,'#be693e')
    }else{
      o(-8,-43,4,4,'#fff0c4');o(-8,-43,2,2,'#f29f33')
    }
  }else{
    o(-4,-39,9,4,hair);r(-8,-41,7,2,'#cf8156');o(9,-39,6,5,ink);o(9,-39,5,4,bright)
    o(6,-36,3,3,hi);r(7,-37,3,3,'#fff3ba')
  }
  if(night){ctx.globalCompositeOperation='source-atop';glow(ctx,6,-29,22,'#ffba502f')}
  ctx.restore()
}
function journey(route,distance){
  for(let j=1;j<route.length;j++){
    const [x,y]=route[j-1],dx=route[j][0]-x,dy=route[j][1]-y,d=Math.hypot(dx,dy)
    if(distance<d)return [x+dx*distance/d,y+dy*distance/d,Math.sign(dx),dy< -Math.abs(dx)]
    distance-=d
  }
  return [...route.at(-1),0,false]
}

// All animation state is local to the visible canvas. No writes to village data.
export function drawLane(canvas,scene){
  scene={...scene,festival:festivalOf(scene.season,scene.festival)}
  const ctx=canvas.getContext('2d'),base=document.createElement('canvas')
  const scale=scene.photoScale||(canvas.clientWidth>920?3:2)
  base.width=canvas.width=W*scale;base.height=canvas.height=H*scale
  ctx.scale(scale,scale)
  const terrain=base.getContext('2d')
  terrain.scale(scale,scale)
  let smoke=[]
  const {rect:r,oval:o,line:l}=brush(ctx)
  const {night,weather,still,homes,focus,season,header}=scene
  const route=focus===0?[[203,206],[190,187],[137,183],[88,164],[85,145]]:
    focus===2?[[277,206],[290,187],[343,183],[392,164],[395,145]]:
    [[277,206],[274,184],[270,151],[243,126],[240,108]]
  let start=performance.now(),last=-80,id=0,delivered=false,nextStep=0
  function paint(now){
    if(!scene.photoScale&&!canvas.isConnected)return
    if(!still)id=requestAnimationFrame(paint)
    if(now-last<60)return
    last=now
    const s=still?0:(now-start)/1000
    ctx.drawImage(base,0,0,W,H)
    for(const [x,y] of smoke)for(let j=0;j<4;j++){
      const z=(s*9+j*7)%27
      o(x+Math.sin(z*.19)*3,y-z,2+Math.floor(z/8),2+Math.floor(z/9),'#fff3d64d')
    }
    for(let j=0;j<26;j++){
      const x=(j*71+s*6)%W,y=248+(j*13)%33
      if(x<42||x>440||Math.abs(x-240)<32)continue
      const pulse=Math.max(0,Math.sin(j*33+s*2))
      if(pulse>.62){
        ctx.globalAlpha=pulse
        const tone=night?'#c1edff':'#fff9b3'
        const span=j%3===0?2:1
        r(x-span,y,span*2+1,.7,tone);r(x,y-span,1,span*2+1,tone)
        ctx.globalAlpha=1
      }
    }
    // The animals stay on the grass beyond the paths, clear of names and controls.
    if(cast.naturalWidth){
      const y=header?168:209,right=header?331:342
      shadow(ctx,150,y,9,2.4)
      sprite(ctx,7,150,y,22,focus>=0||s%5>4.6)
      shadow(ctx,right,y,10,2.4)
      const asleep=night||s%18>13
      sprite(ctx,8,right,y,asleep?16:19,asleep)
    }
    const actors=[]
    let guest=false
    let receiver
    homes.forEach((h,k)=>{
      if(!h)return
      const {state,x,y,dir,distance}=routine(scene,k,s)
      if(state==='inside'){
        light(ctx,x,y-18,10)
        r(x-3,y-23,6,5,'#ffdc7f')
        return
      }
      const actor=[x,y,h.style,distance,dir,false]
      actor.dye=h.dye
      actor.state=state
      actors.push(actor)
      if(k===focus)receiver=actors.at(-1)
    })
    if(focus>=0){
      const [x,y,f,b]=journey(route,still?Infinity:s*76)
      if(!f&&!b)guest=true
      actors.push([x,y,3,s*76,f,b])
    }else{
      const q=Math.sin(s*.98)
      const dir=still||Math.abs(q)>.94?0:Math.sign(Math.cos(s*.98))
      actors.push(header?[284,171,3,0,0,false]:[299+q*25,192-q*9,3,25+q*25,dir,false])
    }
    const courier=actors.at(-1)
    if(scene.cue){
      if(guest&&!delivered){delivered=true;scene.cue('mail')}
      if(!still&&s>=nextStep&&actors.some(a=>a[4]||a[5])){
        scene.cue('step');nextStep=s+.5
      }
    }
    actors.sort((a,b)=>a[1]-b[1]).forEach(a=>{
      const happy=a===courier?guest:a===receiver&&(still||s%5<3.6)
      if(a.state==='sit'&&cast.naturalWidth){
        const [x,y,style]=a
        shadow(ctx,x,y,10,2)
        ctx.save()
        ctx.beginPath();ctx.rect(x-19,y-40,38,33);ctx.clip()
        costume(ctx,a.dye,x,y-1,()=>sprite(ctx,style,x,y-1,36))
        ctx.restore()
        for(const dx of [-5,1]){
          r(x+dx,y-8,5,5,'#462433');r(x+dx+1,y-7,3,2,'#b16642')
        }
      }else villager(ctx,...a,night,a===courier,happy||a.state==='chat',a.dye)
      if(a.state==='chat'){
        const x=a[0],y=a[1]-43+Math.sin(s*5+a[0])
        o(x,y,8,5,'#633752');o(x,y,7,4,'#fff7d7')
        r(x-3,y+3,3,3,'#fff7d7')
        for(let i=-1;i<=1;i++)r(x+i*3-1,y-1,2,2,'#ba5060')
      }
    })
    if(receiver){
      const [x,y]=receiver
      const buddy=x+(focus===2?-22:22)
      const pet=homes[focus].pet
      if(cast.naturalWidth&&pet!==2){
        shadow(ctx,buddy,y+6,7,2)
        sprite(ctx,pet===0?7:8,buddy,y+6,16,pet===0&&guest)
      }else{
        const v=y-15+2*Math.sin(s*4)
        o(buddy,v,6,5,'#3f2b40');o(buddy,v,5,4,'#ffc639')
        o(buddy+2,v+2,3,2,'#fff4be');r(buddy-3,v-2,2,2,'#412534')
        r(buddy-7,v,3,2,'#ed793c');o(buddy+4,v+Math.cos(s*12)*3,3,2,'#d98422')
      }
      const top=y-45+Math.sin(s*3)*1.5
      glow(ctx,x,top,13,'#ffb949cf')
      // A tiny two-tone enamel heart marks the selected garden.
      const shape=['0110110','1223221','1222221','0122210','0012100','0001000']
      for(let j=0;j<shape.length;j++)for(let i=0;i<7;i++){
        const pixel=Number(shape[j][i])
        if(pixel)r(x-7+i*2,top-6+j*2,2,2,['','#fff9cd','#fa3864','#ffacb1'][pixel])
      }
    }
    if(weather==='rain')r(0,0,W,H,'#1d386633')
    for(let j=0;j<80;j++){
      const x=(j*173+39)%W,y=j*47%H
      if(weather==='rain'){
        const v=(y+s*145)%H
        ctx.beginPath();ctx.moveTo(x,v);ctx.lineTo(x-2,v+7)
        ctx.lineWidth=.44;ctx.strokeStyle='#cfeaffb8';ctx.stroke()
      }else if(weather==='snow'||(season==='spring'||season==='fall')&&j<18){
        const v=(y+s*(10+j%8))%H
        const u=x+Math.sin(s+j)*7
        ctx.fillStyle=weather==='snow'?'#fffefae8':season==='spring'?'#ffcadb':'#f7a131'
        ctx.beginPath();ctx.ellipse(u,v,weather==='snow' ? .92 : 2, .7+(j%3)*.13,s+j,0,Math.PI*2);ctx.fill()
      }
      if(j<(scene.fireflies?26:6)){
        const u=x+Math.cos(s+j)*5,v=120+y*.44+Math.sin(s*1.3+j)*6
        if(!still&&Math.cos(s*2+j)<-.15)continue
        glow(ctx,u,v,5,'#ffce6299');r(u,v,1.3,1.3,'#fffaaa')
        if(still){r(u-1,v,4,1,'#fffab2');r(u,v-1,1,4,'#fffab2')}
      }
    }
    celebrate(ctx,scene,s,glow)
    if(scene.preview)scene.preview.getContext('2d').drawImage(canvas,0,0,W,H)
  }
  const ground=season==='winter'?frost:meadow
  function begin(){
    if(!scene.photoScale&&!canvas.isConnected)return
    if(!atlas.naturalWidth||!ground.naturalWidth){
      scene.onMissing?.()
      return
    }
    smoke=landscape(terrain,scene)
    start=performance.now()
    paint(start)
  }
  const pending=[atlas,ground,cast,walk,greet,estates,festivals].map(loadArt).filter(img=>!img.complete)
  if(pending.length){
    let count=pending.length
    const ready=e=>{
      const img=e.currentTarget
      img.removeEventListener('load',ready)
      img.removeEventListener('error',ready)
      if(--count===0)begin()
    }
    for(const img of pending){
      img.addEventListener('load',ready,{once:true})
      img.addEventListener('error',ready,{once:true})
    }
    return ()=>{
      for(const img of pending){
        img.removeEventListener('load',ready)
        img.removeEventListener('error',ready)
      }
      cancelAnimationFrame(id)
    }
  }
  begin()
  return ()=>cancelAnimationFrame(id)
}
export const artReady=()=>Promise.all([atlas,estates].map(img=>loadArt(img).decode()))


function sceneTexture(ctx,ground,source,width,height,mirror=false){
  const tile=document.createElement('canvas')
  tile.width=width*(mirror?2:1);tile.height=height*(mirror?2:1)
  const ink=tile.getContext('2d')
  const nw=ground.naturalWidth,nh=ground.naturalHeight
  const [x,y,w,h]=source
  ink.drawImage(ground,nw*x,nh*y,nw*w,nh*h,0,0,width,height)
  if(mirror){
    ink.setTransform(-1,0,0,1,width*2,0)
    ink.drawImage(tile,0,0,width,height,0,0,width,height)
    ink.setTransform(1,0,0,-1,0,height*2)
    ink.drawImage(tile,0,0,width*2,height,0,0,width*2,height)
  }
  return ctx.createPattern(tile,'repeat')
}

function villageRoads(layout){
  const wide=new Path2D(),loops=new Path2D(),footways=new Path2D()
  for(const [a,b] of layout.links){
    wide.moveTo(a.x,a.y)
    const dx=(b.x-a.x)/3,dy=(b.y-a.y)/3
    wide.bezierCurveTo(a.x+dx+dy*.23,a.y+dy-dx*.23,b.x-dx+dy*.18,b.y-dy+dx*.18,b.x,b.y)
  }
  for(const block of layout.blocks){
    const core=block.anchor
    for(const court of block.courts){
      const dx=(court.x-core.x)/3,dy=(court.y-core.y)/3
      wide.moveTo(core.x,core.y)
      wide.bezierCurveTo(core.x+dx+dy*.25,core.y+dy-dx*.25,court.x-dx,court.y-dy,court.x,court.y)
      loops.moveTo(court.x+119,court.y+18)
      loops.ellipse(court.x,court.y+18,119,99,0,0,Math.PI*2)
      loops.closePath()
      for(const home of court.homes){
        footways.moveTo(home.x,home.y+2)
        footways.lineTo(court.x+(home.x-court.x)*.65,court.y+18+(home.y-court.y-18)*.68)
      }
    }
  }
  return {wide,loops,footways}
}

function villageGardenBed(pen,x,y,winter,seed){
  const random=rng(seed)
  const soil=winter?'#747fa3':'#80633e'
  const trim=winter?'#cad2ec':'#baaf87'
  pen.oval(x,y+8,59,29,winter?'#7d8fbc48':'#5e803e48')
  for(const side of [-1,1]){
    const bed=x+side*33
    pen.oval(bed,y+13,20,10,winter?'#6b6c9e62':'#5364398c')
    pen.oval(bed,y+12,18,8,soil)
    for(let k=0;k<10;k++){
      const a=k*Math.PI*2/10
      const bx=bed+Math.cos(a)*19,by=y+12+Math.sin(a)*9
      pen.oval(bx,by,2.5+random(),1.6,trim)
      pen.oval(bx-1,by-1,1.7,1,winter?'#f8eafa':'#e6d3a8')
    }
    for(let k=0;k<8;k++){
      const a=random()*Math.PI*2,d=.2+.67*random()
      const bx=bed+Math.cos(a)*15*d,by=y+12+Math.sin(a)*7*d
      pen.oval(bx,by,2.5,1.6,winter?'#547a6f':'#566d39')
      pen.oval(bx+1,by-1,1.5,1,winter?'#a6bdad':'#9aa956')
    }
  }
}

function villageShore(width,height){
  const shore=new Path2D()
  for(let i=0;i<=180;i++){
    const angle=i*Math.PI/90,cos=Math.cos(angle),sin=Math.sin(angle)
    const swell=17*Math.sin(angle*9)+12*Math.cos(angle*13)
    const x=width/2+(width/2-51+swell)*Math.sign(cos)*Math.abs(cos)**.36
    const y=height/2+(height/2-57+swell)*Math.sign(sin)*Math.abs(sin)**.36
    if(i)shore.lineTo(x,y)
    else shore.moveTo(x,y)
  }
  shore.closePath()
  return shore
}

function villageWater(ctx,winter){
  const tile=document.createElement('canvas')
  tile.width=372;tile.height=256
  const ink=tile.getContext('2d'),random=rng(251)
  ink.fillStyle=winter?'#376c87':'#357779'
  ink.fillRect(0,0,tile.width,tile.height)
  for(let i=0;i<77;i++){
    const x=random()*tile.width,y=random()*tile.height
    ink.fillStyle=i%4?'#73d6d42b':'#d8f5da49'
    ink.fillRect(x,y,3+random()*12,1.5)
  }
  return ctx.createPattern(tile,'repeat')
}

export async function villagePainter(canvas,layout,scene){
  const winter=scene.season==='winter',ground=winter?frost:meadow
  const assets=await Promise.allSettled([ground,atlas,estates,cast,festivals].map(img=>loadArt(img).decode()))
  if(assets.slice(0,2).some(asset=>asset.status!=='fulfilled'))return null
  const ctx=canvas.getContext('2d')
  if(!ctx)return null
  const {width,height}=layout
  const turf=sceneTexture(ctx,ground,winter?[.43,.17,.12,.14]:[.24,.23,.125,.13],290,240,true)
  const stones=sceneTexture(ctx,ground,[.447,.61,.105,.105],118,92,true)
  const water=villageWater(ctx,winter)
  const {wide,loops,footways}=villageRoads(layout)
  const bank=villageShore(width,height)
  const pen=brush(ctx)
  return ({scale,ox,oy,region,visible,size,detailed})=>{
    const density=canvas.width/size.width
    ctx.setTransform(density*scale,0,0,density*scale,ox*density,oy*density)
    ctx.fillStyle=water||'#367985'
    ctx.fillRect(region.left-1,region.top-1,region.right-region.left+2,region.bottom-region.top+2)
    ctx.save()
    ctx.lineJoin='round'
    for(const [color,line] of [[winter?'#77a6bb':'#72a69a',44],[winter?'#c2cde4':'#d3bd81',20]]){
      ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke(bank)
    }
    ctx.clip(bank)
    ctx.fillStyle=winter?'#91a8c2':'#8ba762'
    ctx.fillRect(region.left,region.top,region.right-region.left,region.bottom-region.top)
    if(turf){
      ctx.globalAlpha=detailed?.73:.46
      ctx.fillStyle=turf
      ctx.fillRect(region.left,region.top,region.right-region.left,region.bottom-region.top)
      ctx.globalAlpha=1
    }
    ctx.lineCap='round';ctx.lineJoin='round'
    for(const [color,weight,path] of [
      [winter?'#818eb374':'#45673560',43,wide],
      [winter?'#918dbb80':'#56754478',29,loops],
      [stones||'#cdad80',31,wide],[stones||'#cdad80',21,loops],[stones||'#cdad80',9,footways]
    ]){
      ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke(path)
    }
    const lamps=[],smoke=[],within=(x,y,pad)=>x>=region.left-pad&&x<=region.right+pad&&y>=region.top-pad&&y<=region.bottom+pad
    for(const block of visible){
      const plaza=block.anchor
      const grove=rng(block.index*5827+17)
      for(let i=0;i<5;i++){
        const x=block.x+118+grove()*(layout.blockWidth-236)
        const y=block.y+(i<3?85:layout.blockHeight-105)+grove()*32
        const tall=65+grove()*26,small=48+grove()*22
        if(!within(x,y,110))continue
        if(scale>=.07){
          stamp(ctx,scene.season==='fall'?6:8,x,y,tall)
          stamp(ctx,scene.season==='fall'?6:8,x+51,y+20,small)
        }else{
          pen.oval(x,y,39,23,winter?'#8298b0':'#577f52')
          pen.oval(x+18,y+8,26,17,winter?'#a9b6d0':'#76955b')
        }
      }
      pen.oval(plaza.x,plaza.y+7,71,32,winter?'#d2c7dc':'#bdc684')
      if(detailed&&within(plaza.x,plaza.y,90)){
        if(festivals.naturalWidth){
          ctx.save();ctx.translate(plaza.x-W/2,plaza.y-H*.77)
          decorate(ctx,festivals,scene,glow)
          ctx.restore()
        }
        stamp(ctx,7,plaza.x,plaza.y+8,63)
      }
      for(const court of block.courts){
        if(within(court.x,court.y,88)){
          pen.oval(court.x,court.y+13,69,43,winter?'#8ea8c278':'#80a65788')
          if(detailed){
            const tree=scene.season==='fall'?6:8
            stamp(ctx,tree,court.x-20,court.y+4,81)
            stamp(ctx,tree,court.x+33,court.y+27,60)
          }
        }
      }
      const homes=block.homes.filter(home=>within(home.x,home.y,116))
      for(const {person,slot,x,y} of homes.sort((a,b)=>a.y-b.y)){
        if(scale<.045){
          pen.rect(x-28,y-51,56,38,winter?'#ad764b':'#ab6145')
          continue
        }
        const style=character(slot)
        if(!detailed){
          building(ctx,style.style,rankOf(person.total),x,y,105)
          continue
        }
        const home={person,...style,...growth(person)}
        villageGardenBed(pen,x,y,winter,slot*11+914)
        paintGarden(ctx,{home,x,y,zone:Math.floor(slot/3),j:slot%3,height:105},lamps,smoke)
        if(cast.naturalWidth)costume(ctx,home.dye,x+21,y+30,()=>sprite(ctx,home.style,x+21,y+30,32))
      }
    }
    if(scene.night){
      ctx.fillStyle='#1016437d';ctx.fillRect(region.left,region.top,region.right-region.left,region.bottom-region.top)
      for(const [x,y] of lamps)light(ctx,x,y)
    }
    if(detailed&&(scene.weather==='snow'||scene.weather==='rain')){
      const wet=scene.weather==='rain'
      for(let col=Math.floor(region.left/61);col*61<region.right;col++){
        for(let row=Math.floor(region.top/57);row*57<region.bottom;row++){
          const random=rng(col*4529+row*8191),x=col*61+random()*60,y=row*57+random()*56
          if(wet)pen.line(x,y,x-2,y+6,'#bbd9f28f')
          else pen.oval(x,y,1.6,1.6,'#fff1f0d0')
        }
      }
    }
    ctx.restore()
  }
}

// Thumbnail composition reuses the same sprite crops and milestones as the lane.
export function drawAlbum(root,style){
  function paint(){
    if(!root.isConnected)return
    root.querySelectorAll('canvas').forEach((canvas,rank)=>{
      const c=canvas.getContext('2d')
      c.scale(2,2)
      shadow(c,68,103,62,9)
      building(c,style,rank,68,100,90)
      if(rank>=1)stamp(c,7,29,108,30)
      if(rank>=2){
        ornament(c,6,44,110,14)
        ornament(c,6,94,110,14)
      }
      if(rank>=4)ornament(c,7,111,111,36)
      if(rank>=5)ornament(c,8,68,111,34)
    })
  }
  if(atlas.naturalWidth&&estates.naturalWidth)paint()
  else artReady().then(paint).catch(()=>{if(root.isConnected)root.querySelectorAll('canvas').forEach(c=>c.hidden=true)})
}

export const photoArt=()=>Promise.all([atlas,estates,cast,walk,greet,meadow,frost,festivals].map(img=>loadArt(img).decode()))
