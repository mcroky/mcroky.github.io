import {drawLane,photoArt} from './landscape.js'

export function stillFrame(snapshot,scale){
  const canvas=document.createElement('canvas')
  const {zone,homes,season,night=false,weather=season==='winter'?'snow':'clear',focus=-1,festival,header=false}=snapshot
  drawLane(canvas,{zone,homes,season,night,weather,focus,festival,header,still:true,photoScale:scale})
  return canvas
}
export function caption(c,frame,t,x,y,w,h){
  c.save();c.translate(x,y)
  c.fillStyle='#fff2d6';c.fillRect(0,0,w,h)
  c.fillStyle='#563822';c.font='bold '+Math.floor(h*.41)+'px system-ui';c.textBaseline='middle'
  c.fillText(frame.at+'   ·   '+t(frame.season),h*.46,h*.5,w*.44)
  c.fillStyle='#23564f';c.textAlign='right'
  c.fillText(t('flowers',frame.total)+'    (+'+frame.added+')',w-h*.46,h*.5,w*.45)
  c.restore()
}
export function downloadPNG(canvas,file){
  const link=document.createElement('a')
  link.href=canvas.toDataURL('image/png')
  if(!link.href.startsWith('data:image/png;base64,'))throw Error('png')
  link.download=file+'.png'
  document.body.append(link)
  try{link.click()}finally{link.remove()}
}

// Asset decoding may finish out of order. Only the latest mounted preview may save.
export function studio(root,t,buttons,authorize=emit=>emit()){
  const dialog=root.closest('dialog'),mount=root.querySelector('.photoMount'),status=root.querySelector('[role=status]')
  dialog.classList.add('photoDialog')
  let token=0,closed=false,picture
  const active=id=>!closed&&id===token&&dialog.open&&root.isConnected
  const ready=()=>!!picture&&active(token)
  function revoke(){
    token++
    for(const button of buttons)button.disabled=true
    if(picture)picture.width=0
    picture=null
    mount.replaceChildren()
  }
  return {
    ready,
    show(render){
      revoke()
      const id=token
      status.textContent=t('developing')
      photoArt().then(()=>{
        if(!active(id))return
        picture=render()
        picture.setAttribute('role','img')
        picture.setAttribute('aria-label',picture.title||status.textContent)
        mount.append(picture)
        for(const button of buttons)button.disabled=false
      }).catch(()=>{if(active(id)){revoke();status.textContent=t('pngError')}})
    },
    save(file,makePage){
      if(!ready())return
      const id=token
      authorize(()=>{
        if(!active(id)||!picture)return
        let page
        try{
          page=makePage?.()
          downloadPNG(page||picture,file)
        }catch{status.textContent=t('pngError')}
        finally{if(page)page.width=0}
      })
    },
    close(){
      closed=true;revoke()
      for(const button of buttons)button.onclick=null
      dialog.classList.remove('photoDialog')
      root.replaceChildren()
    }
  }
}
