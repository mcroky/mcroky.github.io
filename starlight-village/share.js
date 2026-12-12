import {rankOf} from './landscape.js'
import {studio,stillFrame} from './photos.js'

export const formats={post:[1600,900],banner:[1500,500],square:[1080,1080]}

// This is the complete input boundary of the public painter. Don't copy a
// resident, the live canvas, the current selection or an album caption.
export function scenery({homes,zone,season,night,weather,festival}){
  return {zone,season,night,weather,festival,homes:homes.map(h=>{
    if(!h)return null
    const {style,dye,tree,level}=h
    return {style,dye,tree,level,rank:rankOf(h.person.total)}
  })}
}

export function crop(width,height,format,position){
  const [w,h]=formats[format],ratio=Math.max(w/width,h/height)
  const sw=Math.round(w/ratio),sh=Math.round(h/ratio)
  const offset=Math.max(0,Math.min(100,position))/100
  return [Math.round((width-sw)*offset),Math.round((height-sh)*offset),sw,sh]
}

function postcard(source,format,position,framed){
  const out=document.createElement('canvas')
  const [w,h]=formats[format]
  out.width=w;out.height=h
  const c=out.getContext('2d')
  c.drawImage(source,...crop(source.width,source.height,format,position),0,0,w,h)
  if(framed){
    for(const [offset,size,tone] of [[0,22,'#173b3a'],[5,8,'#e5ae55'],[12,12,'#fff1bf'],[22,3,'#68402c']]){
      c.lineWidth=size;c.strokeStyle=tone;c.strokeRect(offset,offset,w-2*offset,h-2*offset)
    }
    for(const x of [23,w-23])for(const y of [23,h-23]){
      c.save();c.translate(x,y);c.rotate(Math.PI/4)
      c.fillStyle='#63352b';c.fillRect(-12,-12,24,24)
      c.fillStyle='#ffe68f';c.fillRect(-9,-9,18,18)
      c.fillStyle='#238075';c.fillRect(-5,-5,10,10)
      c.restore()
    }
  }
  return out
}

export function share({popup,t,btn,scene,authorize}){
  const buttons=Object.entries(formats).map(([key,[w,h]])=>
    '<button type="button" data-format="'+key+'"><b>'+t(key)+'</b>'+w+' × '+h+'</button>').join('')
  popup(t('share'),'<div class="photoStudio shareStudio"><div class="groups">'+buttons+'</div>'+
    '<div class="photoMount"></div><div class="cropTools"><label><span></span><input id="shift" type="range" min="0" max="100"></label>'+
    '<label><input type="checkbox" id="gilt">'+t('gilt')+'</label></div><p role="status"></p></div>',
    '<button type="button" class="primary" id="saveShare" disabled>'+t('saveShare')+'</button>'+btn('close',t('close'),'secondary'))
  const root=document.querySelector('dialog .shareStudio')
  const save=root.closest('dialog').querySelector('#saveShare')
  const shift=root.querySelector('#shift'),gilt=root.querySelector('#gilt')
  const status=root.querySelector('[role=status]'),tabs=root.querySelectorAll('[data-format]')
  const photo=studio(root,t,[save],authorize),positions={post:50,banner:19,square:50}
  let source,format
  function preview(){
    photo.show(()=>{
      source??=stillFrame({...scene,header:format==='banner'},4)
      const out=postcard(source,format,positions[format],gilt.checked)
      status.textContent=t('shareInfo')
      out.title=t('share')+' · '+t(format)+' · '+formats[format].join(' × ')
      return out
    })
  }
  function select(key){
    if(source&&(format==='banner')!==(key==='banner')){source.width=0;source=null}
    format=key
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.format===key))
    shift.value=positions[key]
    shift.previousElementSibling.textContent=t(key==='square'?'horizontal':'vertical')
    preview()
  }
  for(const tab of tabs)tab.onclick=()=>select(tab.dataset.format)
  shift.oninput=()=>{positions[format]=Number(shift.value);preview()}
  gilt.onchange=preview
  save.onclick=()=>photo.save('starlight-village-'+format)
  select('post')
  return ()=>{
    photo.close()
    if(source)source.width=0
    source=null
  }
}
