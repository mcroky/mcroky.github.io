import {month} from './core.js'
import {character} from './life.js'
import {seasonOf,growth} from './landscape.js'
import {studio,stillFrame,caption} from './photos.js'

// Keep a single lane's three prefix sums, never an archive or text in the renderer.
export function laneHistory(rows,order,zone,periods){
  const ids=order.slice(zone*3,zone*3+3)
  const byMonth=new Map(periods.map(m=>[m,[0,0,0]]))
  for(const [,uid,when] of rows){
    const slot=ids.indexOf(uid)
    if(slot<0)continue
    const delta=byMonth.get(month(when))
    if(!delta)break
    delta[slot]++
  }
  const totals=[0,0,0],visits=[0,0,0],photos=[]
  let total=0
  for(const [at,delta] of byMonth){
    const added=delta[0]+delta[1]+delta[2]
    total+=added
    if(!total)continue
    const homes=delta.map((n,i)=>{
      totals[i]+=n
      if(!totals[i])return null
      if(n)visits[i]++
      const person={total:totals[i],months:{size:visits[i]}}
      return {...character(zone*3+i),...growth(person),person}
    })
    photos.push({at,added,total,homes,zone,season:seasonOf(at)})
  }
  return photos
}

export function yearOf(frames,at){
  return frames.filter(f=>f.at.slice(0,4)===at.slice(0,4))
}
function sheet(frames,t){
  const out=document.createElement('canvas'),cols=Math.min(frames.length,3)
  out.width=cols*622+28
  out.height=Math.ceil(frames.length/cols)*420+106
  const c=out.getContext('2d')
  c.fillStyle='#14293a';c.fillRect(0,0,out.width,out.height)
  c.font='bold 32px system-ui';c.fillStyle='#ffe7ad'
  c.fillText(frames[0].at.slice(0,4)+'   ✦   '+t('memories')+'   /   '+t('lane')+' '+(frames[0].zone+1),38,57,out.width-76)
  frames.forEach((frame,i)=>{
    const x=38+(i%cols)*622,y=82+Math.floor(i/cols)*420
    const picture=stillFrame(frame,2)
    c.drawImage(picture,x,y,602,354)
    picture.width=0
    caption(c,frame,t,x,y+354,602,48)
  })
  return out
}

export function memories({popup,btn,t,months,rows,order,zone,places,at,authorize}){
  popup(t('memories'),'<div class="photoStudio memory"><div class="albumTools">'+
    '<select id="laneSelect" aria-label="'+t('lane')+'">'+places.map(k=>'<option value="'+k+'" '+(zone===k?'selected':'')+'>'+t('lane')+' '+(k+1)+'</option>').join('')+'</select>'+
    '<button type="button" id="monthBefore" aria-label="'+t('prev')+'">‹</button><select id="monthPick" aria-label="'+t('date')+'"></select>'+
    '<button type="button" id="monthAfter" aria-label="'+t('next')+'">›</button></div>'+
    '<div class="photoMount"></div><div class="negatives"></div><p role="status"></p></div>',
    '<button type="button" class="primary" id="saveMonth" disabled>'+t('saveMonth')+'</button>'+
    '<button type="button" class="secondary" id="saveYear" disabled>'+t('saveYear')+'</button>'+btn('close',t('close'),'secondary'))
  const root=document.querySelector('dialog .memory'),dialog=root.closest('dialog')
  const find=selector=>dialog.querySelector(selector)
  const lane=find('#laneSelect'),pick=find('#monthPick'),strip=find('.negatives')
  const monthSave=find('#saveMonth'),yearSave=find('#saveYear'),status=find('[role=status]')
  const frame=studio(root,t,[monthSave,yearSave],authorize)
  let frames,index
  function choose(i){
    if(i<0||i>=frames.length)return
    index=i
    const chosen=frames[i]
    at=pick.value=chosen.at
    find('#monthBefore').disabled=i===0
    find('#monthAfter').disabled=i===frames.length-1
    const year=yearOf(frames,at)
    yearSave.textContent=t('saveYear')+' · '+at.slice(0,4)
    const start=Math.max(0,Math.min(frames.length-5,i-2))
    strip.replaceChildren()
    const nearby=frames.slice(start,start+5)
    const thumbnails=nearby.map((item,j)=>{
      const button=document.createElement('button')
      button.type='button'
      button.setAttribute('aria-pressed',String(start+j===index))
      button.textContent=item.at
      button.onclick=()=>choose(start+j)
      strip.append(button)
      return button
    })
    frame.show(()=>{
      const picture=stillFrame(chosen,3)
      const out=document.createElement('canvas')
      out.width=picture.width;out.height=picture.height+102
      const c=out.getContext('2d')
      c.drawImage(picture,0,0);caption(c,chosen,t,0,picture.height,picture.width,102)
      picture.width=0
      thumbnails.forEach((button,j)=>button.prepend(stillFrame(nearby[j],1)))
      status.textContent=t('albumInfo',chosen.at,chosen.added,chosen.total)
      return out
    })
    monthSave.onclick=()=>frame.save('memory-'+(zone+1)+'-'+chosen.at)
    yearSave.onclick=()=>frame.save('memories-'+(zone+1)+'-'+at.slice(0,4),()=>sheet(year,t))
  }
  function selectLane(){
    zone=Number(lane.value)
    frames=laneHistory(rows,order,zone,months)
    pick.innerHTML=frames.map(f=>'<option>'+f.at+'</option>').join('')
    choose(Math.max(0,frames.findIndex(f=>f.at===at)))
  }
  lane.onchange=selectLane
  pick.onchange=()=>choose(pick.selectedIndex)
  find('#monthBefore').onclick=()=>choose(index-1)
  find('#monthAfter').onclick=()=>choose(index+1)
  selectLane()
  return frame.close
}
