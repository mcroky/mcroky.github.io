import {building,rankOf,artReady,mapDetail} from './landscape.js'
import {character} from './life.js'
const W=900,H=600,points=[[214,219],[450,183],[686,219],[686,420],[450,386],[214,420]]
const island=new Image()
const bound=(n,min,max)=>Math.max(min,Math.min(n,max))
export function world(root,{places,current,members,name,locate,t,visit}){
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d')
  const pageCount=Math.ceil(places.length/6),cols=Math.ceil(Math.sqrt(pageCount)),rows=Math.ceil(pageCount/cols)
  const info=root.querySelector('output'),lookup=root.querySelector('input')
  const initial=places.indexOf(current)
  let index=initial,x,y,z,down,frame=0,ready=false
  const nodes=count=>count===1?[[450,325]]:count===2?[[300,320],[600,320]]:count===3?[[225,324],[450,268],[675,324]]:points
  const pageXY=p=>[p%cols*W,Math.floor(p/cols)*H]
  const spot=i=>{
    const [a,b]=pageXY(Math.floor(i/6)),[u,v]=nodes(Math.min(6,places.length-6*Math.floor(i/6)))[i%6]
    return [a+u,b+v]
  }
  function home(){
    const [a,b]=pageXY(Math.floor(index/6))
    z=Math.min(1.05,Math.max(canvas.clientWidth/W,canvas.clientHeight/H),canvas.clientWidth/740,canvas.clientHeight/405)
    x=a+W/2;y=b+H/2
    if(canvas.clientWidth<500){z=.74;[x,y]=spot(index)}
    render()
  }
  function lane(i){
    const [a,b]=spot(i),local=members(places[i])
    const chosen=index===i
    c.save()
    c.translate(a,b)
    if(chosen){
      c.fillStyle='#ffeb8eb5';c.strokeStyle='#fff5bc';c.lineWidth=3
      c.beginPath();c.ellipse(0,-10,103,50,0,0,Math.PI*2);c.fill();c.stroke()
    }
    local.forEach((person,j)=>{
      const u=(j-(local.length-1)/2)*57,v=j===1?-27:0
      c.fillStyle='#30482e66'
      c.beginPath();c.ellipse(u,v-1,38,9,0,0,Math.PI*2);c.fill()
      building(c,character(places[i]*3+person.offset).style,rankOf(person.p.total),u,v,76)
    })
    c.fillStyle=chosen?'#913e21':'#152f39'
    c.strokeStyle='#ffe9a7';c.lineWidth=2
    c.beginPath();c.roundRect(-72,7,144,34,12);c.fill();c.stroke()
    c.font='bold 18px system-ui';c.textAlign='center';c.fillStyle='#fff9de'
    c.fillText((i===initial?'★ ':'')+t('lane')+' '+(places[i]+1),0,30,135)
    c.restore()
  }
  function sea(hw,hh){
    const water=c.createLinearGradient(0,y-hh,0,y+hh)
    water.addColorStop(0,'#187ea0');water.addColorStop(.46,'#199da9');water.addColorStop(1,'#13688f')
    c.fillStyle=water
    c.fillRect(x-hw-2,y-hh-2,hw*2+4,hh*2+4)
    for(let i=Math.floor((x-hw)/82);i<=(x+hw)/82;i++){
      for(let j=Math.floor((y-hh)/50);j<=(y+hh)/50;j++){
        const u=i*82+33*Math.sin(j*57+i*34),v=j*50+16*Math.cos(i*47+j*74)
        c.fillStyle='#9eeded60'
        c.fillRect(u,v,13,2);c.fillRect(u+11,v+3,6,2)
        if((i+3*j)%5===0){
          c.fillStyle='#fbffd4b0'
          c.fillRect(u-8,v-6,2,9);c.fillRect(u-11,v-3,8,2)
        }
      }
    }
  }
  function shore(p,col,row){
    c.save()
    c.translate(col*W,row*H)
    c.beginPath()
    for(let i=0;i<128;i++){
      const a=i*Math.PI/64,u=Math.cos(a),v=Math.sin(a)
      const f=1+.026*Math.sin(a*9+p)+.017*Math.sin(a*17+p)+.012*Math.cos(a*31)
      const sx=W/2+411*f*Math.sign(u)*Math.abs(u)**.58
      const sy=H/2+273*f*Math.sign(v)*Math.abs(v)**.61
      if(!i)c.moveTo(sx,sy)
      else c.lineTo(sx,sy)
    }
    c.closePath();c.lineJoin='round'
    for(const [size,color] of [[29,'#55dcd487'],[14,'#c7fff2'],[8,'#d7a456']]){
      c.lineWidth=size;c.strokeStyle=color;c.stroke()
    }
    c.clip()
    c.drawImage(island,0,0,W,H)
    for(const [u,v,h] of [[119,285,58],[801,350,66],[128,391,49],[739,130,55],
        [309,114,59],[583,108,46],[319,489,55],[613,502,57]]){
      mapDetail(c,(p+u)%3===0?8:6,u,v,h)
    }
    const count=Math.min(6,places.length-p*6)
    if(count>3){
      for(const [u,v] of [[361,302],[534,295],[345,319],[555,307]])mapDetail(c,(u+p)%2?6:8,u,v,51)
      mapDetail(c,7,450,286,54)
    }else{
      for(const u of [238,410,669])mapDetail(c,6,u,182,63)
      for(const u of [277,519,633])mapDetail(c,8,u,470,66)
    }
    c.restore()
  }
  function path(from,to,bridge=false){
    c.lineCap='round'
    for(const [width,color] of bridge?[[24,'#5b3728'],[18,'#bd7942'],[12,'#ecc27d']]:[[19,'#9a6944'],[16,'#ecb765'],[10,'#f8da89']]){
      c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(...from)
      c.lineTo(...to);c.stroke()
    }
    if(bridge){
      const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy)
      c.save();c.translate(...from);c.rotate(Math.atan2(dy,dx))
      c.fillStyle='#793d25'
      for(let i=0;i<length;i+=12)c.fillRect(i,-9,2,18)
      for(let i=40;i<length-18;i+=48)for(const offset of [-11,11]){
        c.fillStyle='#613622';c.fillRect(i,offset-3,6,7)
        c.fillStyle='#ffcf7e';c.fillRect(i+1,offset-3,4,3)
      }
      c.restore()
    }
  }
  function paint(){
    frame=0
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2)
    if(!w||!h||!ready)return
    const hw=w/(2*z),hh=h/(2*z)
    x=hw>=W*cols/2?W*cols/2:bound(x,Math.min(hw,220),W*cols-Math.min(hw,220))
    y=hh>=H*rows/2?H*rows/2:bound(y,Math.min(hh,170),H*rows-Math.min(hh,170))
    // A partially occupied final row need not trap the camera over empty water.
    const lastCols=pageCount-(rows-1)*cols
    if(x>W*lastCols&&y>H*(rows-1)){
      if(x-lastCols*W<y-(rows-1)*H)x=lastCols*W
      else y=(rows-1)*H
    }
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    c.setTransform(d*z,0,0,d*z,(w/2-x*z)*d,(h/2-y*z)*d)
    sea(hw,hh)
    const visible=[]
    for(let row=Math.max(0,Math.floor((y-hh)/H));row<=Math.min(rows-1,Math.floor((y+hh)/H));row++)
      for(let col=Math.max(0,Math.floor((x-hw)/W));col<=Math.min(cols-1,Math.floor((x+hw)/W));col++){
        const p=row*cols+col
        if(p>=pageCount)continue
        visible.push(p)
        shore(p,col,row)
      }
    for(const p of visible){
      const start=p*6,limit=Math.min(places.length,start+6)
      for(let i=start+1;i<limit;i++)path(spot(i-1),spot(i))
      if(limit===start+6)path(spot(start),spot(start+5))
      if(p%cols)path(spot(start-4),spot(start),true)
      if(p>=cols)path(spot(start-6*cols+5),spot(start),true)
      if((p+1)%cols&&p+1<pageCount&&!visible.includes(p+1))path(spot(start+2),spot(start+6),true)
      if(p+cols<pageCount&&!visible.includes(p+cols))path(spot(start+5),spot(start+6*cols),true)
    }
    for(const p of visible)for(let i=p*6;i<Math.min(places.length,p*6+6);i++)lane(i)
  }
  function render(){
    if(!frame)frame=requestAnimationFrame(paint)
  }
  function center(i){
    root.querySelector('[data-map="go"]').disabled=false
    index=i
    const pos=spot(index)
    x=pos[0];y=pos[1]
    info.textContent=t('lane')+' '+(places[i]+1)+' · '+members(places[i]).map(m=>name(m.p)).join('  ')
    render()
  }
  function scale(factor,dx=0,dy=0){
    const next=bound(z*factor,.3,2.6)
    x+=dx*(1/z-1/next);y+=dy*(1/z-1/next);z=next
    render()
  }
  root.querySelector('[data-map="in"]').onclick=()=>scale(1.3)
  root.querySelector('[data-map="out"]').onclick=()=>scale(1/1.3)
  root.querySelector('[data-map="reset"]').onclick=()=>{
    lookup.value=''
    center(initial)
    home()
  }
  root.querySelector('[data-map="go"]').onclick=()=>visit(places[index])
  for(const [key,delta] of [['prev',-1],['next',1]]){
    root.querySelector('[data-map="'+key+'"]').onclick=()=>{
      lookup.value=''
      center((index+delta+places.length)%places.length)
    }
  }
  lookup.oninput=()=>{
    const i=locate(lookup.value)
    root.querySelector('[data-map="go"]').disabled=i<0
    if(i>=0)center(i)
    else info.textContent=t('noMatch')
  }
  canvas.onwheel=e=>{
    e.preventDefault();scale(e.deltaY<0?1.17:1/1.17,e.offsetX-canvas.clientWidth/2,e.offsetY-canvas.clientHeight/2)
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    down={id:e.pointerId,x,y,a:e.clientX,b:e.clientY}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(down?.id!==e.pointerId)return
    const dx=e.clientX-down.a,dy=e.clientY-down.b
    if(Math.hypot(dx,dy)>5)down.drag=true
    if(down.drag){x=down.x-dx/z;y=down.y-dy/z;render()}
  }
  canvas.onpointercancel=()=>{down=null}
  canvas.onpointerup=e=>{
    if(down?.id!==e.pointerId)return
    const tap=!down.drag
    down=null
    if(!tap)return
    const a=x+(e.offsetX-canvas.clientWidth/2)/z,b=y+(e.offsetY-canvas.clientHeight/2)/z
    if(a<0||b<0||a>=W*cols||b>=H*rows)return
    const base=(Math.floor(b/H)*cols+Math.floor(a/W))*6
    for(let i=base;i<Math.min(base+6,places.length);i++){
      const [u,v]=spot(i)
      if(Math.abs(u-a)<103&&b>v-105&&b<v+52)return visit(places[i])
    }
  }
  canvas.onkeydown=e=>{
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key]
    if(delta){e.preventDefault();x+=delta[0]*75/z;y+=delta[1]*75/z;render()}
    if(e.key==='+'||e.key==='=')scale(1.3)
    if(e.key==='-')scale(1/1.3)
  }
  center(index);home()
  let width=canvas.clientWidth,height=canvas.clientHeight
  const obs=new ResizeObserver(()=>{
    if(width!==canvas.clientWidth||height!==canvas.clientHeight){width=canvas.clientWidth;height=canvas.clientHeight;home()}
  })
  obs.observe(canvas)
  if(!island.src||island.complete&&!island.naturalWidth)island.src=new URL('world.png',import.meta.url)
  Promise.all([island.decode(),artReady()]).then(()=>{if(canvas.isConnected){ready=true;render()}})
    .catch(()=>{info.textContent=t('mapFallback')})
  return ()=>{cancelAnimationFrame(frame);obs.disconnect()}
}
