import {share,scenery} from './share.js'
import {soundLease} from './sound.js'
import {festivalOf} from './festivals.js'
import {memories} from './memories.js'
import {insights} from './insights.js'
import {world} from './world.js'
import {householdPage,housePlots,mountHouseMap} from './house-map.js?v=0.6.7'
import {character} from './life.js'
import {drawLane,drawAlbum,seasonOf,growth,milestones,rankOf} from './landscape.js?v=0.6.7'
import {playback} from './playback.js'
import {yearSample,reel} from './tour.js'
import {openVillage,transact,checkedExport,saveMask,saveNickname,nickname} from './storage.js?v=0.6.5'
import {records,roster} from './records.js'
import {fileReader} from './files.js?v=0.6.5'
import {arrange,backup,compare,counts,day,month,sample} from './core.js?v=0.6.5'
import {translator,languages} from './lang.js?v=0.6.7'

const app=document.querySelector('#app'), modal=document.querySelector('#modal')
const demo=sample(),reader=fileReader()
let channel
try{channel=new BroadcastChannel('village-v1')}catch{}
function preference(k,value){
  try{if(value!==undefined)localStorage.setItem(k,value);return localStorage.getItem(k)}catch{return null}
}
let lang=preference('language')||'ko'
if(!languages.includes(lang))lang='ko'
function readMask(mask){
  if(mask!==undefined)return mask!==false
  try{return localStorage.getItem('hide')==='1'}catch{return true}
}
let t=translator(lang),hide=readMask(),quiet=preference('quiet')==='1',maskError=false
let soundError=false
const sound=soundLease((enabled,failed)=>{
  soundError=failed
  const button=app.querySelector('[data-do="sound"]')
  if(button){
    button.innerHTML=soundIcon(enabled)
    button.setAttribute('aria-pressed',String(enabled))
    button.title=t(enabled?'mute':'unmute')
  }
  const check=document.getElementById('listen')
  if(check)check.checked=enabled
  const error=document.getElementById('soundError')
  if(error)error.hidden=!failed
  if(failed&&!modal.open)settings()
})
const soundIcon=on=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(on?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'
let db,state,pending,opening=false,writing=false,view='home',uid='',zone=0,period='',offset=0,query='',syncNeeded=false
let index,data,people,slots,months,places,profileNames,sort='popular',dialogVersion=0
const date=x=>x?day(x):'—'
const format=x=>x.toLocaleString(lang)
const btn=(action,label,cls='',attrs='')=>'<button type="button" data-do="'+action+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
const emblem={moon:0,time:1,new:2,mail:3,guide:4,settings:5,rose:6,mint:7,iris:8}
function icon(name,size=24){
  const cell=emblem[name]??0
  return '<i aria-hidden="true" class="emblem e-'+name+'" style="--sz:'+size+'px;--sx:'+cell%3*50+'%;--sy:'+Math.floor(cell/3)*50+'%"></i>'
}
const link=(u,title)=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>'
const guideURL=()=>'https://help.x.com/'+(lang==='zh-CN'?'zh-cn':lang)+'/managing-your-account/how-to-download-your-x-archive'
const studio='https://mcroky.github.io/roky-studio/'
const flower=p=>['rose','mint','iris'][slots.get(p.uid)%3]
const escapeHtml=value=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char])
const alias=p=>nickname(state?.nicknames?.names.get(p.uid))||''
function xDisplayName(p){
  const history=profileNames?.get(p.uid)
  if(hide||!history)return ''
  return (period?history.findLast(record=>record.month<=period):history.at(-1))?.name??''
}
const residentName=p=>hide?t('resident')+' '+(slots.get(p.uid)+1):data===demo&&lang==='ko'?['솔','달비','봄'][p.uid-1]:alias(p)||xDisplayName(p)||(p.name?'@'+p.name:t('resident')+' '+(slots.get(p.uid)+1))
const name=p=>escapeHtml(residentName(p))
const searchable=p=>[residentName(p),xDisplayName(p),!hide&&p.name?'@'+p.name:''].join(' ')
function plaque(p){
  const label=residentName(p)
  return '<span class="pinName">'+(label==='@'+p.name&&label.length>10?'<span>'+escapeHtml(label.slice(0,-3))+'</span><b>'+escapeHtml(label.slice(-3))+'</b>':escapeHtml(label))+'</span>'
}
const pinTitle=p=>'aria-label="'+name(p)+'" title="'+name(p)+'"'
const stage=p=>growth(p).level
const band=(a,b)=>'<div class="band"><span>'+a+'</span><strong>'+b+'</strong></div>'
function portrait(p){
  const {style:k,dye}=character(slots.get(p.uid))
  return '<span aria-hidden="true" class="portrait" style="--dye:'+dye+'deg;background-position:'+(k%3)*50+'% '+Math.floor(k/3)*50+'%"></span>'
}
const heading=(small,big,stamp='moon')=>'<div class="heading"><div><small>'+small+'</small><h1>'+big+'</h1></div>'+ (typeof stamp==='object'?portrait(stamp):icon(stamp,50))+'</div>'
const sampleTag=()=>state?.active?'':' · '+t('demo')
const info=d=>band(t('date'),date(d.generated))+band(t('together'),format(d.rows.length))+'<details><summary>'+t('stats',d.excluded,d.held)+'　⌄</summary><p>'+t('why')+'</p></details>'
const selectFile=()=>btn('zip',t(state?.active?'newzip':'zip')+'　↑','primary')
function prepare(){
  const source=state?.active||(large?seasonsDemo:demo)
  if(source!==data){
    data=source
    index=records(data)
    months=index.months
    slots=index.slots
    profileNames=new Map()
    if(data.displayNames?.length){
      const terms=new Map([...data.displayNames,...(data.displayNameHistory??[])].map(([uid,id,name])=>[id,{uid,name}]))
      for(const [id,,time] of data.rows){
        const entry=terms.get(id)
        if(!entry)continue
        if(!profileNames.has(entry.uid))profileNames.set(entry.uid,[])
        profileNames.get(entry.uid).push({name:entry.name,month:month(time)})
      }
    }
  }
  const visible=index.through(period)
  people=visible.people
  places=visible.places
  if(!places.includes(zone))zone=places[0]
}
function goto(next,id=''){
  stopTour()
  const entering=next==='mail'&&(view==='home'||view==='time'||view==='new'||view==='person'&&!street&&people.size>3)
  if(next==='home'){large=false;zoomed=false;zone=0;centre()}
  if(view==='time'&&next!=='time'||next==='home'||next==='new')period=''
  if(next==='time'&&view!=='time')period=months.at(-1)||''
  if(next!=='mail'&&next!=='person'){query='';offset=0}
  view=next;uid=id
  if(id)zone=Math.floor(slots.get(id)/3)
  render()
  const panel=document.querySelector('.paper')
  panel.focus({preventScroll:true})
  if(innerWidth<=900&&next!=='home'){
    const map=app.querySelector('.atlas')
    if(entering||next==='time'||next==='person')map.scrollIntoView({block:'start'})
    else if(panel.getBoundingClientRect().top>innerHeight*.4)panel.scrollIntoView({block:'start'})
  }
}
let releaseScene=()=>{},large=false,zoomed=false,pan=[0,0],drag=null
let wideScene,street=false,housePage=0,housePeople,households=[]
let backdrop={light:'day',season:'auto',weather:'auto',festival:'seasonal'}
const seasonsDemo=yearSample(),tour=playback()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const still=()=>quiet||reduced.matches
const centre=()=>{pan=[0,0]}
const getSeason=()=>backdrop.season==='auto'?seasonOf(period||months.at(-1)||month(Date.now())):backdrop.season
function sceneMenu(){
  const options={light:['day','night'],season:['auto','spring','summer','fall','winter'],weather:['auto','clear','rain','snow'],festival:['seasonal','blossom','fireworks','harvest','yule','noFestival']}
  popup(t('scene'),'<canvas class="scenery" width="480" height="282" aria-hidden="true"></canvas>'+Object.entries(options).map(([key,values])=>'<label class="choice">'+t(key)+'<select data-scene="'+key+'">'+values.map(v=>'<option value="'+v+'" '+(backdrop[key]===v?'selected':'')+'>'+t(v)+'</option>').join('')+'</select></label>').join('')+'<p>'+t('learn')+'</p>')
  animate()
}
function visibleHomes(){
  return index.order.slice(zone*3,zone*3+3).map((id,j)=>{
    const p=people.get(id)
    return p?{id,...character(zone*3+j),...growth(p),person:p}:null
  })
}
function villageLinks(){
  return '<div class="demolink">'+(people.size?btn('world',icon('guide',23)+t('world'),'worldKey')+btn('insights',icon('rose',22)+t('insights'),'reportKey')+btn('memories',icon('time',22)+t('memories'),'memoryKey')+btn('share','<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 6.5h4L9 4h6l2 2.5h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4.3"/><path d="M18 9h2"/></svg>'+t('share'),'shareKey'):'')+
    (!state?.active?btn('demo',t(large?'smallDemo':'fullDemo')+'　›'):'')+'</div>'
}
function district(){
  if(housePeople!==people){
    housePeople=people
    households=Array.from(people.values(),person=>({person,slot:slots.get(person.uid)})).sort((a,b)=>a.slot-b.slot)
  }
  const result=householdPage(households,housePage)
  housePage=result.page
  return result
}
function expandedVillage(){
  const page=district()
  const pins=housePlots(page.households.length).map(({left,top},i)=>{
    const {person}=page.households[i]
    return btn('person:'+person.uid,'<i aria-hidden="true">⌂</i><span class="villageName">'+name(person)+'</span>','overviewHome',
      'style="--house-x:'+left+'%;--house-y:'+top+'%" '+pinTitle(person))
  }).join('')
  const control=(key,symbol,label,disabled='')=>'<button type="button" data-house-zoom="'+key+'" aria-label="'+t(label)+'" title="'+t(label)+'" '+disabled+'>'+symbol+'</button>'
  const paging=page.pages===1?'':'<div class="paging">'+
    btn('housePage:-1','‹','','aria-label="'+t('prev')+'" '+(page.page?'':'disabled'))+
    '<span>'+(page.page+1)+' / '+page.pages+'</span>'+
    btn('housePage:1','›','','aria-label="'+t('next')+'" '+(page.page+1<page.pages?'':'disabled'))+'</div>'
  return '<section class="atlas district" data-house-zoom="0"><div class="districtHead"><div><b>'+t('houseMap')+'</b>'+
    '<p aria-live="polite">'+t('houseMapCount',format(page.households.length),format(people.size))+(period?' · '+period:'')+sampleTag()+'</p></div>'+
    '<div class="districtZoom">'+control('out','−','houseMapOut','disabled')+control('in','+','zoom')+
    '<span class="houseMapLevel" aria-live="polite">100%</span>'+control('fit',t('houseMapFit'),'houseMapFit','disabled')+'</div></div>'+
    '<div class="houseMapViewport" tabindex="0" role="region" aria-label="'+t('houseMapHint')+'"><div class="houseMapPlot">'+
    '<canvas aria-hidden="true"></canvas>'+pins+'</div></div>'+
    '<div class="villageArtError" role="status">'+t('artMissing')+btn('reloadArt',t('retry'))+'</div>'+
    '<div class="districtFoot">'+paging+btn('scene',(backdrop.light==='day'?'☀ ':'☾ ')+t('scene'))+'</div>'+villageLinks()+'</section>'
}
function lane(){
  const homes=visibleHomes()
  const pins=homes.map((house,j)=>house?btn('person:'+house.id,
    plaque(house.person),'housePin h'+j+(uid===house.id?' chosen':''),pinTitle(house.person)):'').join('')
  const first=zone===0
  const address=first?t('river'):t('lane')+' '+(zone+1)+' · '+t('block')+' '+(1+Math.floor(places.indexOf(zone)/6))
  const navigation=places.length<=1?'':'<div class="paging">'+btn('zone:-1','‹','','aria-label="'+t('prev')+'"')+'<small>'+(places.indexOf(zone)+1)+' / '+places.length+'</small>'+btn('zone:1','›','','aria-label="'+t('next')+'"')+'</div>'
  const context=(period?' · '+period:'')+sampleTag()
  return '<section class="atlas living"><div class="viewport'+(zoomed?' enlarged':'')+'"><div class="field"><canvas aria-hidden="true"></canvas>'+pins+btn('mail',t('mail'),'boxPin')+'</div></div>'+
    '<div class="artAlert" hidden role="status">'+t('artMissing')+btn('reloadArt',t('retry'))+'</div>'+
    '<div class="mapfoot"><div><b>'+address+'</b><p>'+(view==='time'?period:t(getSeason())+' · '+t(backdrop.light)+(backdrop.festival==='noFestival'?'':' · '+t(festivalOf(getSeason(),backdrop.festival)))+context)+'</p></div>'+navigation+
    '<div class="tools">'+btn('scene',(backdrop.light==='day'?'☀ ':'☾ ')+t('scene'))+btn('zoom',zoomed?'−':'+','','aria-label="'+t(zoomed?'wide':'zoom')+'" title="'+t(zoomed?'wide':'zoom')+'"')+'</div></div>'+
    (view==='mail'&&people.size>3?'<div class="districtFoot">'+btn('overview',t('houseMap')+' ›')+'</div>':'')+villageLinks()+'</section>'
}
function map(){
  if(view==='home')return postcard()
  if(view==='mail'&&!street&&people.size>3)return expandedVillage()
  return lane()
}
function positionField(){
  const field=document.querySelector('.field')
  if(!field)return
  const clamp=n=>Math.max(-.5,Math.min(.5,n))
  pan=pan.map(clamp)
  field.style.transform=zoomed?'translate('+pan[0]*50+'%,'+pan[1]*50+'%)':'none'
}
function landscapeOptions(){
  const season=getSeason()
  const weather=backdrop.weather==='auto'?(season==='winter'?'snow':'clear'):backdrop.weather
  return {season,weather,festival:festivalOf(season,backdrop.festival),night:backdrop.light==='night'}
}
function animate(){
  releaseScene()
  const canvas=document.querySelector('.field canvas')
  if((!canvas&&!wideScene)||document.hidden)return
  const options=landscapeOptions()
  sound.mood({night:options.night,weather:options.weather})
  const preview=modal.open?modal.querySelector('.scenery'):null
  if(wideScene){
    wideScene.draw({...options,still:still()})
    if(preview)releaseScene=drawLane(preview,{zone,homes:visibleHomes(),...options,focus:-1,still:still()})
    return
  }
  const homes=visibleHomes()
  const focus=homes.findIndex(h=>h?.id===uid)
  const at=period||months.at(-1)
  const fireflies=homes.filter(h=>h?.person.months.has(at)).length===3
  if(zoomed&&focus>=0)pan=[.5-focus*.5,focus===1 ? .48 : .15]
  positionField()
  const notice=canvas.closest('.atlas').querySelector('.artAlert')
  notice.hidden=true
  canvas.classList.remove('missingArt')
  const onMissing=()=>{canvas.classList.add('missingArt');notice.hidden=false}
  releaseScene=drawLane(canvas,{zone,homes,...options,focus,fireflies,still:still(),preview,onMissing,cue:kind=>{if(!modal.open)sound.cue(kind)}})
}
function timeControls(){
  const player=still()?'<p>'+t('motionHint')+'</p>':btn('play',(tour.playing?'Ⅱ　':'▶　')+t(tour.playing?'pause':'play'),'primary',months.length<2?'disabled':'')
  return '<div class="player">'+player+btn('mail',t('now'),'secondary')+'</div>'
}
function stopTour(){
  if(tour.playing){
    tour.stop()
    const control=app.querySelector('[data-do="play"]')
    if(control)control.textContent='▶　'+t('play')
  }
}
function play(){
  if(tour.playing)return stopTour()
  if(still()||view!=='time'||months.length<2)return
  const source=data
  tour.start(reel(months,period),m=>{
    period=m;offset=0;render()
    app.querySelector('[data-do="play"]')?.focus({preventScroll:true})
  },()=>!modal.open&&!document.hidden&&!still()&&view==='time'&&source===data)
}
function postcard(){
  const residents=index.order.slice(zone*3,zone*3+3).map(id=>people.get(id))
  const tags=residents.map((p,i)=>p?btn('person:'+p.uid,icon(flower(p),23)+plaque(p),'pin pin'+i+(uid===p.uid?' selected':''),pinTitle(p))+
    '<div class="garden bed'+i+'">'+Array.from({length:1+stage(p)*2},(_,j)=>'<i class="'+flower(p)+'" style="--j:'+j+'"></i>').join('')+'</div>':'').join('')
  const lights=Array.from({length:21},(_,i)=>'<i class="spark" style="left:'+((17+i*37)%96+2)+'%;top:'+((i*17)%83+7)+'%;animation-delay:-'+i*.73+'s"></i>').join('')
  return '<section class="atlas"><div class="map">'+lights+tags+btn('mail',t('mail'),'pin post')+'</div><div class="mapfoot"><div><b>'+t('river')+' '+(places.length>1?places.indexOf(zone)+1+' / '+places.length:'')+sampleTag()+'</b><p>'+t('visit')+'</p></div>'+
    (places.length>1?'<div class="paging">'+btn('zone:-1','‹','','aria-label="'+t('prev')+'"')+btn('zone:1','›','','aria-label="'+t('next')+'"')+'</div>':btn(view==='home'?'guide':'time',view==='home'?t('guide')+'　›':icon('time')+t('time')))+'</div></section>'
}
function landing(){
  return heading(t('start'),t('welcome'),'new')+
    '<p class="lead">'+t('intro')+'</p><p class="private">◇　'+t('private')+'</p>'+
    '<div class="visits">'+btn('mail',icon('mail',30)+t('example')+'　›','secondary')+btn('demo',t('fullDemo')+'　›','demoButton')+'</div>'+
    '<div class="drop"><div class="bouquet">'+icon('mint',50)+icon('rose',66)+icon('iris',50)+'</div>'+selectFile()+'<p>'+t('drop')+'</p></div>'
}
function periodPicker(){
  return '<select id="period" aria-label="'+t('date')+'">'+(view==='time'?'':'<option value="">'+t('all')+'</option>')+
    [...months].reverse().map(m=>'<option '+(period===m?'selected':'')+'>'+m+'</option>').join('')+'</select>'
}
function list(){
  const time=view==='time'
  const size=4
  const {persons,amount:n,total}=roster(people,time?'':period,time?'popular':sort,query,searchable)
  if(offset>=persons.length)offset=0
  const page=persons.slice(offset,offset+size)
  const nameRefresh=!time&&period&&state?.active&&!hide&&!data.displayNameHistory?.length&&
    page.some(p=>p.name&&!alias(p)&&!xDisplayName(p))
  return '<p class="summary" aria-live="polite">'+t('total',format(persons.length),format(total))+'</p>'+
    (nameRefresh?'<div class="nameRefresh"><p id="name-refresh-hint">'+t('nameRefreshHint')+'</p>'+btn('zip',t('nameRefresh'),'secondary','aria-describedby="name-refresh-hint"')+'</div>':'')+
    (page.map(p=>btn('person:'+p.uid,'<i class="medallion">'+portrait(p)+icon(flower(p),36)+'</i><span>'+name(p)+'<small>'+(time||!period?t('recent')+' · '+date(p.last):period)+'</small></span><b>'+t('flowers',format(n(p)))+'</b> ›','row')).join('')||'<p class="notice">'+t('empty')+'</p>')+
    (persons.length>size?'<div class="paging">'+btn('prev','‹ '+t('prev'),'',offset?'':'disabled')+'<span>'+(offset/size+1)+' / '+Math.ceil(persons.length/size)+'</span>'+btn('next',t('next')+' ›','',offset+size<persons.length?'':'disabled')+'</div>':'')
}
function panel(){
  if(view==='home')return landing()
  if(view==='new')return heading(t('new'),t('start'))+(state?.active?info(data):'')+(state?.previous?btn('delta',t('changesTitle')+'　›','secondary'):'')+'<div class="drop">'+selectFile()+'<p>'+t('drop')+'</p></div><p>'+link(guideURL(),t('get'))+'</p>'+btn('restore',t('restore'),'secondary')+'<p class="private">'+t('private')+'</p>'
  if(view==='person'){
    const p=people.get(uid)
    const next=p&&milestones.find(n=>n>p.total)
    const traits=p&&character(slots.get(p.uid))
    if(p)return heading(t('garden')+(period?' · '+period:'')+' · '+t('stages').split(',')[stage(p)],name(p),p)+
      (!hide&&state?.active?'<div class="residentIdentity">'+
        (alias(p)&&xDisplayName(p)&&alias(p)!==xDisplayName(p)?'<span>'+escapeHtml(xDisplayName(p))+'</span>':'')+
        ((alias(p)||xDisplayName(p))&&p.name?'<span>@'+p.name+'</span>':'')+btn('nickname',t('editNickname'),'secondary')+'</div>':'')+
      '<div class="personality">'+t('character')+' · '+t('nature').split(',')[traits.nature]+'　✦　'+t('pets').split(',')[traits.pet]+'</div>'+
      btn('estates','<b>'+t('houses').split(',')[rankOf(p.total)]+'</b><small>'+(next?t('grow',format(next-p.total)):t('evolution'))+'　›</small>','rankCard','title="'+t('evolution')+'"')+
      band(t('all'),t('flowers',format(p.total)))+band(t('first'),date(p.first))+band(t('recent'),date(p.last))+
      band(t('months'),p.months.size+(growth(p).tree?' · '+t(growth(p).tree===2?'mature':'young'):''))+
      '<div class="history" tabindex="0" role="region" aria-label="'+t('months')+'">'+[...p.months].reverse().map(([m,n])=>'<div><span>'+m+'</span><meter value="'+n+'" max="'+p.total+'"></meter><b>'+format(n)+'</b></div>').join('')+'</div>'+
      btn('mail','‹　'+t('mail'),'secondary')
  }
  const time=view==='time'
  const index=months.indexOf(period)
  const historyControls='<div class="timeline"><div class="filters">'+
    btn('earlier','‹','','aria-label="'+t('prev')+'" '+(index<=0?'disabled':''))+periodPicker()+
    btn('later','›','','aria-label="'+t('next')+'" '+(index>=months.length-1?'disabled':''))+'</div>'+
    (months.length>1?'<input id="scrub" type="range" min="0" max="'+(months.length-1)+'" value="'+index+'" aria-label="'+t('time')+'" aria-valuetext="'+period+'"><div class="ends"><span>'+months[0]+'</span><span>'+months.at(-1)+'</span></div>':'')+
    timeControls()+'</div>'
  const mailbox='<div class="mailTools"><label class="searchBar">'+
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>'+
    '<input id="search" type="search" placeholder="'+t('search')+'" aria-label="'+t('search')+'"></label>'+
    '<div class="filters">'+periodPicker()+'<select id="sort" aria-label="'+t('order')+'">'+
    ['popular','latest','oldest'].map(k=>'<option value="'+k+'" '+(sort===k?'selected':'')+'>'+t(k)+'</option>').join('')+'</select></div></div>'
  return heading(t(time?'time':'mail')+sampleTag(),t(time?'clock':'together'))+
    (time?historyControls:mailbox)+'<div id="list">'+list()+'</div>'+
    (!state?.active?btn('new',t('start')+'　›','secondary'):'')
}
function render(){
  wideScene?.release()
  wideScene=null
  prepare()
  document.documentElement.lang=lang
  document.documentElement.classList.toggle('quiet',quiet)
  const current=view==='person'?'mail':view
  document.title=t('title')
  app.innerHTML='<header><div class="top"><a href="'+studio+'">← Roky Studio</a><div><select aria-label="'+t('lang')+'" id="language">'+languages.map((l,i)=>'<option value="'+l+'" '+(l===lang?'selected':'')+'>'+['한국어','English','日本語','简体中文'][i]+'</option>').join('')+'</select>'+btn('sound',soundIcon(sound.enabled),'soundSwitch','aria-label="'+t('sound')+'" title="'+t(sound.enabled?'mute':'unmute')+'" aria-pressed="'+sound.enabled+'"')+btn('guide',icon('guide',24)+t('guide'),'quickGuide')+btn('settings',icon('settings',22)+t('settings'),'quickSettings')+'</div></div>'+
    '<div class="nav">'+btn('home',icon('moon',61)+'<span>'+t('title')+'<small>'+t('motto')+'</small></span>','brand')+'<nav>'+['mail','time','new'].map(k=>btn(k,icon(k,32)+t(k),current===k?'active':'',current===k?'aria-current="page"':'')).join('')+'</nav></div></header>'+
    (!db||state?.damaged?'<div class="restoreBar" role="alert">'+t(state?.damaged?'damaged':'storage')+btn('retry',t('retry'),'secondary')+(state?.damaged?btn('restore',t('restore'),'secondary'):'')+'</div>':'')+
    (maskError||state?.undoUnavailable?'<div class="restoreBar" role="alert">'+t(maskError?'maskError':'undoUnavailable')+btn('settings',t('settings'),'secondary')+'</div>':'')+
    '<main class="'+(view==='home'?'landing':'')+'">'+map()+'<section class="paper" tabindex="-1">'+panel()+'</section></main>'+
    '<footer><span>'+(!db?'◇ '+t('storage'):state?.active?t('saved')+' · '+date(data.saved)+'　/　'+t('date')+' '+date(data.generated):'◇ '+t('local'))+'</span>'+(view==='home'?link(guideURL(),t('get')):btn('guide',t('guide')+'　↗'))+'</footer>'
  const input=document.querySelector('#search')
  if(input)input.value=query
  const board=app.querySelector('.district')
  if(board){
    const {households:visible}=district()
    wideScene=mountHouseMap(board,visible,housePlots(visible.length))
  }
  animate()
}
let releaseMap=()=>{},releasePhoto=()=>{},opener=''
function clearMap(){
  releasePhoto()
  releasePhoto=()=>{}
  releaseMap()
  releaseMap=()=>{}
  modal.classList.remove('worldDialog')
}
function report(){
  const at=period||months.at(-1)
  const periods=months.slice(0,months.indexOf(at)+1)
  const snapshot=people
  const result=insights(snapshot,periods)
  const peak=Math.max(1,...result.series.map(([,n])=>n))
  const bars=result.series.map(([m,n])=>'<div title="'+m+'"><b>'+format(n)+'</b><i style="height:'+Math.round(42*n/peak)+'px"></i><small>'+m.slice(5)+'</small></div>').join('')
  const groups=['ranking','first','quiet']
  const tabs=groups.map((g,i)=>'<button type="button" data-group="'+i+'">'+t('groups').split(',')[i]+'<b>'+format(result[g].length)+'</b></button>').join('')
  popup(t('insights'),'<div class="report"><div class="reportTop"><b>'+t('asOf',at)+'</b><p>'+t('total',format(snapshot.size),format(result.total))+'</p>'+
    '<div class="bars" aria-label="'+t('sent')+'">'+bars+'</div><small>'+t('monthly',format(result.active),format(result.series.at(-1)[1]))+'</small></div>'+
    '<div class="groups">'+tabs+'</div><section aria-live="polite"></section></div>')
  const root=modal.querySelector('.report')
  const limit=4
  function show(i,start=0){
    const group=result[groups[i]],list=group.slice(start,start+limit)
    for(const button of root.querySelectorAll('[data-group]'))button.setAttribute('aria-pressed',Number(button.dataset.group)===i)
    const rows=list.map((p,j)=>'<button type="button" class="reportRow" data-inspect="'+j+'">'+portrait(p)+
      '<span><b>'+name(p)+'</b><small>'+t(i===1?'first':'recent')+' · '+date(i===1?p.first:p.last)+'</small></span><strong>'+
      t('flowers',format(p.total))+'</strong></button>').join('')
    const pager=group.length<=limit?'':'<div class="paging"><button data-step="-1" '+(!start?'disabled':'')+'>‹ '+t('prev')+'</button>'+
      Math.floor(1+start/limit)+' / '+Math.ceil(group.length/limit)+'<button data-step="1" '+(start+limit>=group.length?'disabled':'')+'>'+t('next')+' ›</button></div>'
    root.querySelector('section').innerHTML='<p>'+t('meanings').split('~')[i]+'</p>'+(rows||'<p>'+t('noGroup')+'</p>')+pager
    for(const b of root.querySelectorAll('[data-step]'))b.onclick=()=>show(i,start+limit*Number(b.dataset.step))
    for(const b of root.querySelectorAll('[data-inspect]'))b.onclick=()=>{
      const p=list[Number(b.dataset.inspect)]
      if(!snapshot.has(p.uid))return
      if(period){
        popup(name(p),band(t('clock'),at)+band(t('garden'),t('houses').split(',')[rankOf(p.total)])+
          band(t('all'),t('flowers',format(p.total)))+band(t('first'),date(p.first))+band(t('recent'),date(p.last)),
          btn('insights','‹ '+t('insights'),'secondary')+btn('close',t('close'),'primary'))
      }else{dismiss();goto('person',p.uid)}
    }
  }
  for(const b of root.querySelectorAll('[data-group]'))b.onclick=()=>show(Number(b.dataset.group))
  show(0)
}
function openWorld(){
  const control=(key,label,title=label)=>'<button type="button" data-map="'+key+'" aria-label="'+title+'">'+label+'</button>'
  popup(t('world')+(period?' · '+period:''),'<div class="worldBody"><div class="mapControls"><input type="search" placeholder="'+t('mapSearch')+'" aria-label="'+t('mapSearch')+'">'+control('out','−',t('wide'))+control('in','+',t('zoom'))+control('reset',t('fit'))+'</div>'+
    '<canvas tabindex="0" aria-label="'+t('worldHint')+'"></canvas>'+
    '<div class="mapSelect">'+control('prev','‹',t('prev'))+'<output></output>'+control('next','›',t('next'))+control('go',t('go'))+'</div></div>'+
    '<p>'+t('worldHint')+'</p>')
  modal.classList.add('worldDialog')
  const members=k=>index.order.slice(k*3,k*3+3).map((id,offset)=>({p:people.get(id),offset})).filter(v=>v.p)
  // Look only at the current visible names, so search respects the mask and cutoff.
  const locate=value=>{
    const q=value.trim().toLowerCase()
    if(!q)return places.indexOf(zone)
    if(/^[0-9]+$/.test(q))return places.indexOf(Number(q)-1)
    const handle=q.replace(/^@/,'')
    if(!handle)return -1
    let partial=-1
    for(const p of people.values()){
      const label=residentName(p).toLowerCase().replace(/^@/,'')
      const original=!hide?p.name.toLowerCase():''
      const display=xDisplayName(p).toLowerCase()
      if(label===handle||original===handle||display===handle)return places.indexOf(Math.floor(slots.get(p.uid)/3))
      if(partial<0&&(label.includes(handle)||original.includes(handle)||display.includes(handle)))partial=Math.floor(slots.get(p.uid)/3)
    }
    return partial<0?-1:places.indexOf(partial)
  }
  releaseMap=world(modal.querySelector('.worldBody'),{members,places,current:zone,name:residentName,locate,t,visit:k=>{
    if(!places.includes(k))return
    dismiss()
    zone=k;uid='';zoomed=false;street=true;centre()
    if(view==='person')view='mail'
    render()
    app.querySelector('.atlas').scrollIntoView({block:'nearest'})
  }})
}
function popup(title,body,buttons=btn('close',t('close'),'primary')){
  stopTour()
  clearMap()
  const symbol=title===t('guide')?'guide':title===t('settings')?'settings':title===t('verify')?'new':'moon'
  if(!modal.open)opener=app.contains(document.activeElement)?document.activeElement.dataset.do||'':''
  dialogVersion++
  modal.innerHTML='<div class="dialogHead">'+icon(symbol,36)+'<h2 id="dialog-title" tabindex="-1">'+title+'</h2></div><div class="dialogBody" tabindex="0" role="region" aria-labelledby="dialog-title">'+body+'</div><div class="actions">'+buttons+'</div>'
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  modal.querySelector('h2').focus({preventScroll:true})
}
function guide(){
  popup(t('guide'),['steps','steps2','steps3'].map((k,i)=>'<article>'+icon(['new','rose','moon'][i],38)+'<p>'+t(k)+'</p></article>').join('')+'<p>'+link(guideURL(),t('get'))+'</p><details><summary>'+t('find')+'　⌄</summary><p>'+t('files')+'</p></details><details><summary>'+t('world')+' · '+t('insights')+'　⌄</summary><p>'+t('walkGuide')+'</p></details><details><summary>'+t('memories')+' · '+t('share')+'　⌄</summary><p>'+t('photoGuide')+'</p></details><p>'+t('learn')+'</p><p>'+t('warning')+'</p>',selectFile()+btn('close',t('back')))
}
function editNickname(){
  const p=people.get(uid)
  if(!p||!db||!state?.active||hide||view!=='person')return
  popup(t('editNickname'),'<form id="nicknameForm"><label for="residentNickname">'+t('nicknameLabel')+'</label>'+
    '<input id="residentNickname" maxlength="30" autocomplete="off"><p>'+t('nicknameHint')+'</p>'+
    '<p id="nicknameError" role="alert" hidden></p></form>',
    btn('close',t('cancel'),'secondary')+'<button type="submit" class="primary" form="nicknameForm">'+t('nicknameSave')+'</button>')
  const input=modal.querySelector('#residentNickname')
  input.value=alias(p)
  input.focus()
}
async function writeNickname(form){
  if(writing||opening||hide||!db||!state?.active||view!=='person'||!people.has(uid))return
  const warning=form.querySelector('#nicknameError')
  const input=form.querySelector('input')
  writing=true
  input.disabled=true
  try{
    const nicknames=await saveNickname(db,state,uid,input.value)
    state={...state,nicknames}
    dismiss()
    render()
    app.querySelector('[data-do="nickname"]')?.focus({preventScroll:true})
    preference('village-change',nicknames.stamp)
    signal('reload')
  }catch(e){
    warning.textContent=t(e.message==='nicknameInvalid'?'nicknameInvalid':e.message==='stale'?'stale':'storage')
    warning.hidden=false
    if(e.message==='stale')syncNeeded=true
  }finally{
    input.disabled=false
    writing=false
    if(syncNeeded)refresh()
  }
}
function settings(){
  const switches='<section class="prefs"><h3>'+t('screen')+'</h3>'+
    '<label>'+t('hide')+'<input type="checkbox" id="mask" '+(hide?'checked':'')+'></label>'+
    '<p id="maskError" role="alert" '+(maskError?'':'hidden')+'>'+t('maskError')+'</p>'+
    '<label>'+t('motion')+'<input type="checkbox" id="motion" '+(quiet?'checked':'')+'></label></section>'
  const mixer='<section class="prefs mixer"><h3>'+t('sound')+'</h3><label>'+t('listen')+'<input type="checkbox" id="listen" '+(sound.enabled?'checked':'')+'></label>'+
    '<label>'+t('volume')+'<input type="range" id="volume" min="0" max="100" value="'+sound.volume+'"><output for="volume">'+sound.volume+'%</output></label>'+
    '<p role="alert" id="soundError" '+(soundError?'':'hidden')+'>'+t('soundFail')+'</p></section>'
  const backups='<section class="backups"><h3>'+t('management')+'</h3>'+
    (state?.undoUnavailable?'<p role="alert">'+t('undoUnavailable')+'</p>':'')+
    (state?.active?'<p>'+t('saved')+' · '+date(data.saved)+'</p>'+'<p class="backupInfo">'+t('backupInfo')+'</p>'+btn('backup',t('backup'),'primary'):'')+
    btn('restore',t('restore'),'secondary')+
    (state?.previous?btn('undo',t('undo'),'secondary'):'')+
    '<p>'+t('warning')+'</p>'+
    (state?.active?btn('reset',t('reset'),'danger'):'')+'</section>'
  popup(t('settings'),switches+mixer+backups+
    btn('guide',icon('guide',28)+t('guide')+'　›','guideLink')+
    '<div class="studio">'+link(studio+'#feedback',t('feedback'))+link('https://x.com/loki60542','X')+link('https://www.threads.com/@loki60542','Threads')+link('https://litt.ly/roky.studio',t('book'))+'</div>'+
    '<details><summary>'+t('update')+' · v0.6.7　⌄</summary><p>2026-12-17 · '+t('houseMapUpdate')+'</p><p>2026-12-15 · '+t('nameRefreshUpdate')+'</p><p>2026-12-15 · '+t('xNameHistoryUpdate')+'</p><p>2026-12-15 · '+t('xDisplayUpdate')+'</p><p>2026-12-15 · '+t('nicknameUpdate')+'</p><p>2026-12-13 · '+t('stableUpdate')+'</p><p>2026-12-13 · '+['memories','festival','sound','share'].map(k=>t(k)).join(' · ')+'</p><p>2026-12-13 · '+[t('world'),t('evolution'),t('insights')].join(' · ')+'</p><p>2026-12-13 · '+t('artUpdate')+'</p><p>2026-12-13 · '+t('scene')+' · '+t('play')+'</p><p>2026-12-12 · '+['start','mail','time','backup'].map(k=>t(k)).join(' · ')+'</p></details>')
}
function dismiss(){
  const hadPreview=!!modal.querySelector('.scenery')
  dialogVersion++
  clearMap()
  reader.cancel()
  pending=null
  modal.close()
  modal.replaceChildren()
  if(opener&&document.activeElement===document.body)app.querySelector('[data-do="'+CSS.escape(opener)+'"]')?.focus({preventScroll:true})
  opener=''
  if(hadPreview)animate()
}
function error(code){
  reader.cancel()
  pending=null
  const known=['invalid','owner','structure','partial','large','storage','quota','stale','readerUnavailable']
  const actions=(code==='storage'?btn('retry',t('retry'),'secondary'):'')+btn('close',t('close'),'primary')
  popup(t('kept'),'<p>'+t(known.includes(code)?code:'invalid')+'</p>',actions)
}
function recovery(){
  const damaged=state?.damaged
  popup(t('recovery'),'<p>'+t(damaged?'damaged':'storage')+'</p>',
    btn('retry',t('retry'),'primary')+(damaged?btn('restore',t('restore'),'secondary'):'')+btn('close',t('close')))
}
function resetView(){
  large=false;zoomed=false;drag=null;street=false;housePage=0;centre()
  period=query=uid='';zone=offset=0
  goto(state?.active?'mail':'home')
}
function signal(message){
  try{channel?.postMessage(message)}catch{}
}
function setQuiet(on){
  quiet=on
  preference('quiet',on?'1':'0')
  signal({key:'quiet',on})
}
async function toggleMask(input){
  if(writing||opening){input.checked=hide;return}
  const on=input.checked
  writing=true
  input.disabled=true
  dialogVersion++
  if(on){hide=true;query='';offset=0;render()}
  try{
    await saveMask(db,state.revision,on)
    // Invalidate reads started before this toggle, even at the same revision.
    state={...state,mask:on}
    hide=on
    maskError=false
    preference('hide',on?'1':'0')
    signal('reload')
  }catch{
    // Do not reveal names after a failed write or a subsequent focus event.
    hide=maskError=true
    query='';offset=0
    syncNeeded=true
  }finally{
    writing=false
    input.checked=hide
    input.disabled=false
    const warning=modal.querySelector('#maskError')
    if(warning)warning.hidden=!maskError
    render()
    if(syncNeeded)refresh()
  }
}
function syncDisplay(message,masked=hide){
  if(writing||opening||!state){syncNeeded=true;return}
  const motion=message?.key==='quiet'?message.on:preference('quiet')
  const nextHide=maskError||masked
  const nextQuiet=motion==null?quiet:motion===true||motion==='1'
  if(nextHide===hide&&nextQuiet===quiet)return
  stopTour()
  if(nextHide!==hide){
    dismiss()
    hide=nextHide;query='';offset=0
  }
  quiet=nextQuiet
  const switcher=modal.querySelector('#motion')
  if(switcher)switcher.checked=quiet
  render()
}
async function write(kind,automatic=false){
  if(writing||opening||!db||!state)return
  if(kind==='apply'&&!pending)return
  writing=true
  const revision=pending?pending.revision:state.revision
  const next=pending?.data,prefs=pending?.preferences,prior=state.active
  if(kind==='apply'&&state.damaged)kind='recover'
  pending=null
  popup(t('saving'),'<progress></progress>','')
  try{
    const result=await transact(db,{kind,revision,data:next,automatic,hide:prefs&&(prefs.hide||hide)})
    state=result
    if(kind==='reset'){
      sound.enable(false);sound.setVolume(52)
      hide=quiet=maskError=false
      preference('hide','0');preference('quiet','0')
    }else{
      hide=maskError||readMask(result.mask)
      if(prefs){
        preference('hide',hide?'1':'0')
        setQuiet(quiet||prefs.quiet)
      }
    }
    preference('village-change',state.revision)
    signal('reload')
    dismiss()
    const delta=kind==='apply'||kind==='recover'?compare(prior,next):null
    if(kind==='apply'&&view==='mail'&&period&&delta.unchanged&&delta.nameUpdates)render()
    else resetView()
    if(kind==='apply'||kind==='recover'){
      popup(t('ok'),info(next)+(prior?'<p>'+t('changes',delta.added,delta.removed,delta.changed)+'</p>':'')+
        (delta.nameUpdates?'<p>'+t('xDisplayCount',format(delta.nameUpdates))+'</p>':''),btn('close',t('mail'),'primary'))
      try{navigator.storage?.persist?.().catch(()=>{})}catch{}
    }
  }catch(e){error(e.message);if(e.message==='stale')syncNeeded=true}
  finally{writing=false;if(syncNeeded)refresh()}
}
function importFile(file,mode){
  if(!file||writing||opening||reader.busy)return
  if(!db||!state||state.damaged&&mode!=='backup')return recovery()
  const snapshot=state
  pending=null
  const advice=file.size>=256*1024*1024?'<p>'+t('bigFile')+'</p>':''
  popup(t('loading'),'<progress></progress><p id="status" aria-live="polite"></p>'+advice,btn('close',t('cancel'),'secondary'))
  reader.start(file,mode,msg=>{
    if(snapshot!==state)return
    if(msg.progress){modal.querySelector('#status').textContent=format(msg.progress);return}
    if(msg.error)return error(msg.error)
    try{
      const restoring=mode==='backup'
      const {preferences,...analysis}=msg.data
      const old=snapshot.active,next=restoring?analysis:arrange(analysis,old)
      if(old&&old.owner!==next.owner)return error('owner')
      const diff=compare(old,next)
      if(!restoring&&diff.same)return popup(t('same'),info(next))
      // Backups predating display preferences restore with names hidden.
      const prefs=restoring?(preferences??{hide:true,quiet:false}):null
      pending={revision:snapshot.revision,data:next,preferences:prefs}
      if(!restoring&&diff.auto&&!snapshot.confirmNext)return write('apply',true)
      const message=snapshot.damaged?'<p role="alert">'+t('recoverConfirm')+'</p>':
        old?'<p>'+t('changes',diff.added,diff.removed,diff.changed)+'</p>'+
          (diff.renamed?'<p>'+t('renamed',diff.renamed)+'</p>':'')+
          (diff.nameUpdates?'<p>'+t('xDisplayCount',format(diff.nameUpdates))+'</p>':'')+
          (next.held>old.held?'<p role="alert">'+t('moreHeld')+'</p>':'')+
          '<p>'+t('confirm')+'</p>':''
      const account=hide||prefs?.hide?t('hide'):next.username?'@'+next.username:next.owner
      popup(t(restoring?'restore':'verify'),'<p>'+account+'</p>'+info(next)+message,
        btn('apply',t(old||snapshot.damaged?'apply':'create'),snapshot.damaged?'danger':'primary')+btn('close',t('cancel')))
    }catch(e){error(e.message)}
  })
}
function unavailable(){
  db?.close()
  db=state=null
  dismiss()
  resetView()
  recovery()
}
async function refresh(){
  if(opening||writing){syncNeeded=true;return}
  if(!db)return
  syncNeeded=false
  const before=state,conn=db
  try{
    const latest=await transact(conn,null,before)
    if(before!==state||conn!==db)return
    if(writing||opening){syncNeeded=true;return}
    const masked=maskError||readMask(latest.mask)
    if(before.revision!==latest.revision||!!before.damaged!==!!latest.damaged){
      // An older dialog must never postpone invalidating this view.
      dismiss()
      state=latest
      hide=masked
      resetView()
      if(state.damaged)recovery()
    }else if(before.nicknames?.stamp!==latest.nicknames?.stamp){
      state=latest
      hide=masked
      dismiss()
      render()
    }
    syncDisplay(null,masked)
  }catch{if(conn===db&&before===state)unavailable()}
}
// Only the same dialog, owner and durable revision may hand a file to the browser.
function authorize(emit){
  const snapshot=state,token=dialogVersion
  if(!snapshot?.active){emit();return}
  const current=()=>token===dialogVersion&&modal.open&&snapshot===state&&!writing&&!opening
  checkedExport(db,snapshot,()=>{if(current())emit()}).catch(e=>{
    if(!current())return
    error(e.message==='stale'?'stale':'storage')
    refresh()
  })
}
async function download(){
  const snapshot=state,token=dialogVersion
  if(!snapshot?.active)return
  const current=()=>token===dialogVersion&&modal.open&&snapshot===state
  try{
    const raw=await backup(snapshot.active,{hide,quiet})
    if(!current())return
    authorize(()=>{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
      a.download='starlight-'+date(Date.now())+'.village.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    })
  }catch{if(current())error('storage')}
}
function action(key){
  const [k,param]=key.split(':')
  if(writing||opening)return
  if(k==='retry')return connect()
  if(k==='reloadArt')return animate()
  if(k==='sound')return sound.enable(!sound.enabled)
  if(k==='play')return play()
  stopTour()
  if(k==='estates'&&people.has(uid)){
    const p=people.get(uid)
    popup(t('evolution'),'<div class="houseAlbum">'+milestones.map((count,i)=>
      '<div class="'+(rankOf(p.total)===i?'now':'')+'"><canvas width="272" height="236" aria-hidden="true"></canvas><b>'+
      t('houses').split(',')[i]+'</b><small>'+(p.total>=count?'✓ ':'')+t('flowers',format(count))+'</small></div>'
    ).join('')+'</div>')
    drawAlbum(modal.querySelector('.houseAlbum'),character(slots.get(uid)).style)
    return
  }
  if(k==='share'&&people.size){
    const scene=scenery({zone,homes:visibleHomes(),...landscapeOptions()})
    releasePhoto=share({popup,t,btn,scene,authorize})
    return
  }
  if(k==='memories'&&people.size){
    const at=period||months.at(-1)
    const visible=months.slice(0,months.indexOf(at)+1)
    releasePhoto=memories({popup,btn,t,rows:data.rows,order:index.order,zone,places,months:visible,at,authorize})
    return
  }
  if(k==='insights'&&people.size)return report()
  if(k==='world'&&people.size)return openWorld()
  if(k==='scene')return sceneMenu()
  if(k==='zoom'){zoomed=!zoomed;centre();render();return}
  if(k==='demo'&&!state?.active){
    large=!large;zoomed=false;street=false;housePage=0;centre()
    period=query='';zone=offset=0
    goto('mail')
    if(innerWidth<=900)app.querySelector('.atlas').scrollIntoView({block:'start'})
    return
  }
  if(k==='close')return dismiss()
  if(k==='settings')return settings()
  if(k==='nickname')return editNickname()
  if(k==='delta'){
    const diff=compare(state.previous,data)
    const prior=new Set(state.previous.rows.map(r=>r[0]))
    const changed=counts(data.rows.filter(r=>!prior.has(r[0])))
    const start=Number(param||0),limit=10
    const items=[...changed.values()].sort((a,b)=>b.total-a.total).slice(start,start+limit).map(p=>btn('visit:'+p.uid,icon(flower(p),30)+'<span>'+name(p)+'</span> +'+p.total+'　›','row')).join('')
    const pages=changed.size<=limit?'':'<div class="paging">'+btn('delta:'+(start-limit),t('prev'),'',start?'':'disabled')+btn('delta:'+(start+limit),t('next'),'',start+limit<changed.size?'':'disabled')+'</div>'
    return popup(t('changesTitle'),'<p>'+t('changes',diff.added,diff.removed,diff.changed)+'</p>'+items+pages)
  }
  if(k==='visit'){dismiss();goto('person',param);return}
  if(k==='guide')return guide()
  if(k==='backup')return download()
  if(k==='restore'||k==='zip'){
    if(!db||state?.damaged&&k==='zip')return recovery()
    const input=document.getElementById(k==='restore'?'backup':'zip')
    input.value=''
    input.click();return
  }
  if(k==='reset'||k==='undo'){
    return popup(t(k),'<p>'+t(k+'Warn')+'</p>',btn('close',t('cancel'),'secondary')+btn('commit:'+k,t(k),'danger'))
  }
  if(k==='commit'||k==='apply')return write(k==='commit'?param:k)
  if(k==='housePage'){
    housePage+=Number(param)
    render()
    const controls=app.querySelector('.districtFoot')
    const button=controls?.querySelector('[data-do="housePage:'+param+'"]:enabled')||controls?.querySelector('.paging button:enabled')
    button?.focus({preventScroll:true})
    return
  }
  if(k==='overview'){
    street=false;zoomed=false;centre();render()
    app.querySelector('.houseMapViewport')?.focus({preventScroll:true})
    return
  }
  if(k==='zone'){
    centre()
    zone=places[(places.indexOf(zone)+Number(param)+places.length)%places.length]
    if(view==='person'){view='mail';street=true}
    uid='';render();return
  }
  if(k==='next'||k==='prev'){
    offset+=k==='next'?4:-4
    const target=app.querySelector('#list')
    target.innerHTML=list()
    const control=target.querySelector('[data-do="'+k+'"]:enabled')||target.querySelector('.paging button:enabled')
    control?.focus({preventScroll:true})
    return
  }
  if(k==='earlier'||k==='later'){
    period=months[months.indexOf(period)+(k==='earlier'?-1:1)]
    offset=0;render()
    const control=app.querySelector('[data-do="'+k+'"]:enabled')||app.querySelector('#period')
    control?.focus({preventScroll:true})
    return
  }
  if(k==='home'){period=query='';offset=housePage=0;street=false;return goto(state?.active?'mail':'home')}
  if(k==='time'){query='';offset=0}
  if(k==='person'&&!people.has(param))return
  if(k==='person'&&view==='time'){
    // Keep the selected cutoff instead of exposing future flowers.
    const p=people.get(param)
    return popup(name(p),band(t('clock'),period)+band(t('garden'),t('houses').split(',')[rankOf(p.total)])+band(t('flowers',p.total),t('stages').split(',')[stage(p)])+band(t('first'),date(p.first))+band(t('recent'),date(p.last)))
  }
  goto(k,param)
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button[data-do]')
  if(target)action(target.dataset.do)
})
modal.addEventListener('submit',e=>{
  if(e.target.id!=='nicknameForm')return
  e.preventDefault()
  writeNickname(e.target)
})
document.addEventListener('input',e=>{
  if(e.target.id==='volume'){
    sound.setVolume(e.target.value)
    modal.querySelector('output[for="volume"]').textContent=sound.volume+'%'
    return
  }
  if(e.target.id==='scrub'){
    stopTour()
    const value=months[Number(e.target.value)]
    e.target.setAttribute('aria-valuetext',value)
    app.querySelector('#period').value=value
  }
  if(e.target.id==='search'){query=e.target.value;offset=0;document.querySelector('#list').innerHTML=list()}
})
document.addEventListener('change',e=>{
  const el=e.target
  stopTour()
  if(el.id==='listen'){sound.enable(el.checked);return}
  if(el.dataset.scene){
    backdrop[el.dataset.scene]=el.value
    if(wideScene){
      const sceneButton=app.querySelector('.districtFoot [data-do=scene]')
      if(sceneButton)sceneButton.textContent=(backdrop.light==='day'?'☀ ':'☾ ')+t('scene')
      animate()
    }else render()
    return
  }
  if(el.id==='zip'||el.id==='backup'){
    const file=el.files[0];el.value='';importFile(file,el.id);return
  }
  if(el.id==='scrub'){
    period=months[Number(el.value)]
    offset=0;render()
    app.querySelector('#scrub')?.focus({preventScroll:true})
    return
  }
  if(el.id==='sort'){sort=el.value;offset=0;app.querySelector('#list').innerHTML=list();return}
  else if(el.id==='period'){period=el.value;offset=0}
  else if(el.id==='language'){lang=el.value;t=translator(lang);preference('language',lang)}
  else if(el.id==='mask')return toggleMask(el)
  else if(el.id==='motion')setQuiet(el.checked)
  else return
  render()
  if(['period','language'].includes(el.id))document.getElementById(el.id)?.focus({preventScroll:true})
})
modal.addEventListener('cancel',e=>{e.preventDefault();if(!writing)dismiss()})
document.addEventListener('keydown',e=>{
  if(zoomed&&!modal.open&&!/INPUT|SELECT/.test(e.target.tagName)&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    pan[0]+=(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0)*.2
    pan[1]+=(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*.2
    positionField();return
  }
  if(e.key==='Escape'&&!modal.open&&e.target.tagName!=='INPUT')goto(view==='person'||state?.active?'mail':'home')
})
for(const ev of ['dragover','drop','dragleave'])window.addEventListener(ev,e=>{
  e.preventDefault()
  const drop=document.querySelector('.drop')
  if(!drop||modal.open)return
  drop.classList.toggle('over',ev==='dragover')
  if(ev==='drop'&&e.dataTransfer.files.length===1)importFile(e.dataTransfer.files[0],'zip')
})
app.addEventListener('pointerdown',e=>{
  const box=e.target.closest('.enlarged')
  if(!box||!e.isPrimary||e.button!==0)return
  drag={box,x:e.clientX,y:e.clientY,id:e.pointerId,origin:[...pan]}
})
app.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||!drag.box.isConnected)return
  const {box,x,y,origin}=drag,dx=e.clientX-x,dy=e.clientY-y
  if(Math.hypot(dx,dy)<5)return
  box.setPointerCapture(e.pointerId)
  pan=[origin[0]+dx/box.clientWidth,origin[1]+dy/box.clientHeight]
  positionField()
})
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{drag=null})
reduced.addEventListener('change',()=>{stopTour();render()})
async function connect(){
  if(opening||writing)return
  opening=true
  let conn
  try{
    conn=await openVillage(lost=>{if(db===lost)unavailable()})
    const restored=await transact(conn)
    db?.close()
    db=conn;state=restored
    hide=maskError||readMask(state.mask)
    dismiss()
    resetView()
    if(state.damaged)recovery()
  }catch{conn?.close();unavailable()}
  finally{opening=false;if(syncNeeded)refresh()}
}
function boot(){
  reader.warm()
  sound.visibility(!document.hidden)
  if(channel)channel.onmessage=({data:message})=>{
    if(message?.key==='quiet')syncDisplay(message)
    else refresh()
  }
  window.addEventListener('storage',e=>{
    if(!e.key||['hide','quiet','village-change'].includes(e.key))refresh()
  })
  if(!channel)setInterval(()=>{if(!document.hidden)refresh()},5000)
  window.addEventListener('focus',refresh)
  window.addEventListener('online',()=>{
    reader.warm()
    if(app.querySelector('.missingArt'))animate()
  })
  window.addEventListener('pagehide',()=>sound.visibility(false))
  window.addEventListener('pageshow',e=>{sound.visibility(!document.hidden);if(e.persisted)refresh()})
  document.addEventListener('visibilitychange',()=>{
    sound.visibility(!document.hidden)
    if(document.hidden){stopTour();releaseScene()}
    else{animate();refresh()}
  })
  connect()
}
boot()
