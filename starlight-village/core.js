export function requireValue(ok,code='invalid'){ if(!ok) throw Error(code) }
export const idOf=x=>typeof x==='string'&&/^[1-9]\d{0,19}$/.test(x)?x:null
export const handle=x=>typeof x==='string'&&/^\w{1,32}$/.test(x)?x:''
export function displayName(value){
  if(typeof value!=='string')return ''
  const name=value.trim()
  return name.length<=120&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(name)?name:''
}
export const validTime=t=>Number.isSafeInteger(t)&&t>=Date.UTC(2006,0)&&t<Date.UTC(2200,0)
export const day=t=>new Date(t+9*3600000).toISOString().slice(0,10)
export const month=t=>day(t).slice(0,7)
export const sortRows=(a,b)=>a[2]-b[2] || a[0].localeCompare(b[0],'en')
const nameMonth=(uid,time)=>uid+'/'+month(time)
const displayEntries=data=>[...(data?.displayNames??[]),...(data?.displayNameHistory??[])]

// Keep the latest name for older readers, plus one piece of evidence per earlier month.
export function displayNameFields(rows,namesByReply){
  if(!namesByReply.size)return {}
  const monthly=new Map(),latest=new Map()
  for(const [id,uid,time] of rows){
    const name=namesByReply.get(id)
    if(!name)continue
    const entry=[uid,id,name]
    monthly.set(nameMonth(uid,time),entry)
    latest.set(uid,entry)
  }
  if(!latest.size)return {}
  const history=[...monthly.values()].filter(entry=>entry!==latest.get(entry[0]))
  return {displayNames:[...latest.values()],...(history.length?{displayNameHistory:history}:{})}
}

function displayNameMonths(data){
  const names=new Map(displayEntries(data).map(entry=>[entry[1],entry]))
  const monthly=new Map()
  if(names.size)for(const [id,uid,time] of data.rows){
    const entry=names.get(id)
    if(entry&&entry[0]===uid)monthly.set(nameMonth(uid,time),entry)
  }
  return monthly
}

export function counts(rows,until=''){
  const people=new Map()
  for(const [,uid,t,name] of rows){
    const m=month(t)
    if(until&&m>until) break
    const p=people.get(uid)??{uid,name,first:t,total:0,months:new Map()}
    p.total++;p.last=t
    if(name)p.name=name
    p.months.set(m,(p.months.get(m)||0)+1)
    people.set(uid,p)
  }
  return people
}
// Keep coordinates, never the identity of a departed resident. Legacy v1
// records used the array index as the coordinate, including empty houses.
export function layout({order,positions}){
  if(!positions)return order
  const seats=Array(positions.length?positions.at(-1)+1:0).fill(null)
  order.forEach((id,i)=>{seats[positions[i]]=id})
  return seats
}
function occupied(rows,prior){
  const remaining=new Set()
  for(const row of rows)remaining.add(row[1])
  requireValue(remaining.size<=500000,'large')
  if(!prior)return {order:[...remaining]}
  // Frequent case for reads and backups. No extra seating arrays needed.
  if(remaining.size===prior.order.length&&prior.order.every(id=>remaining.has(id))){
    return prior.positions?{order:prior.order,positions:prior.positions}:{order:prior.order}
  }
  const seats=layout(prior).map(id=>remaining.delete(id)?id:null)
  const newcomers=remaining.values()
  for(let i=0;i<seats.length;i++){
    if(!seats[i])seats[i]=newcomers.next().value
  }
  for(const id of newcomers)seats.push(id)
  const order=[],positions=[]
  seats.forEach((id,i)=>{if(id){order.push(id);positions.push(i)}})
  return order.length&&positions.at(-1)!==order.length-1?{order,positions}:{order}
}
export function arrange(data,old){
  requireValue(!old||old.owner===data.owner,'owner')
  const {order,positions,displayNames,displayNameHistory,...next}=data
  if(old&&data.rows.some(row=>!row[3])){
    const known=new Map()
    for(const row of old.rows)if(row[3])known.set(row[0],row)
    next.rows=data.rows.map(row=>{
      const r=!row[3]&&known.get(row[0])
      return r&&r[1]===row[1]&&r[2]===row[2]?[row[0],row[1],row[2],r[3]]:row
    })
  }
  const names=new Map([...(displayNames??[]),...(displayNameHistory??[])].map(([,id,label])=>[id,label]))
  const oldNames=displayEntries(old)
  if(oldNames.length){
    const live=new Map(next.rows.map(row=>[row[0],row]))
    const prior=new Map(old.rows.map(row=>[row[0],row]))
    const current=displayNameMonths(data)
    for(const [uid,id,label] of oldNames){
      const row=live.get(id),known=prior.get(id)
      if(row?.[1]===uid&&known?.[1]===uid&&row[2]===known[2]&&!current.has(nameMonth(uid,row[2])))names.set(id,label)
    }
  }
  return {...next,...displayNameFields(next.rows,names),...occupied(next.rows,old),saved:Date.now()}
}
export function compare(old,data){
  const before=new Map()
  for(const row of old?.rows||[])before.set(row[0],row)
  let added=0,changed=0,renamed=0
  for(const [id,who,t,name] of data.rows){
    const r=before.get(id)
    if(!r) added++
    else if(who!==r[1]||t!==r[2]) changed++
    else if(name!==r[3]) renamed++
    before.delete(id)
  }
  const removed=before.size
  const unchanged=!!old&&old.owner===data.owner&&!added&&!changed&&!removed&&!renamed
  const sameSnapshot=unchanged&&old.generated===data.generated&&old.username===data.username&&
    old.excluded===data.excluded&&old.held===data.held
  const oldNames=displayNameMonths(old)
  let nameUpdates=0,onlyNewNames=true
  for(const [key,[,id,label]] of displayNameMonths(data)){
    const prior=oldNames.get(key)
    if(!prior||prior[1]!==id||prior[2]!==label){
      nameUpdates++
      if(prior)onlyNewNames=false
    }
    oldNames.delete(key)
  }
  nameUpdates+=oldNames.size
  const enriched=sameSnapshot&&nameUpdates>0&&onlyNewNames&&!oldNames.size
  const same=sameSnapshot&&!nameUpdates
  const auto=enriched||!!old&&old.owner===data.owner&&!removed&&!changed&&!renamed&&data.held<=old.held&&
    old.generated>0&&data.generated>old.generated
  return {added,removed,changed:changed+renamed,renamed,same,auto,unchanged,nameUpdates}
}

async function digest(s){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
function displayOptions(prefs){
  requireValue(typeof prefs?.hide==='boolean'&&typeof prefs.quiet==='boolean')
  return {hide:prefs.hide,quiet:prefs.quiet}
}
export async function backup(analysis,preferences){
  const {positions,...base}=analysis
  const data={...base,...occupied(analysis.rows,analysis)}
  if(preferences)data.preferences=displayOptions(preferences)
  return JSON.stringify({version:1,checksum:await digest(JSON.stringify(data)),data})
}
// Validate only canonical fields. Legacy version-1 backups may omit display settings.
export function validateAnalysis(data,stored=false){
  const {owner,username,generated,rows,order,positions,excluded,held,saved,displayNames,displayNameHistory}=data
  if(stored)requireValue(validTime(saved))
  requireValue(idOf(owner)&&username===handle(username)&&(generated===0||validTime(generated)))
  requireValue([excluded,held].every(n=>Number.isSafeInteger(n)&&n>=0))
  requireValue(Array.isArray(order)&&order.length<=500000&&order.every(x=>idOf(x)&&x!==owner))
  if(positions!==undefined){
    requireValue(Array.isArray(positions)&&positions.length===order.length)
    for(const [i,n] of positions.entries())
      requireValue(Number.isInteger(n)&&n>=0&&n<500000&&(!i||n>positions[i-1]))
  }
  const residents=new Set(order),ids=new Set()
  if(displayNames!==undefined)requireValue(Array.isArray(displayNames)&&displayNames.length<=residents.size)
  if(displayNameHistory!==undefined)requireValue(Array.isArray(displayNameHistory)&&displayNameHistory.length+(displayNames?.length??0)<=rows.length)
  const nameSources=displayNames?.length||displayNameHistory?.length?new Map():null
  requireValue(residents.size===order.length&&Array.isArray(rows)&&rows.length<=500000)
  let previous
  for(const row of rows){
    requireValue(Array.isArray(row)&&row.length===4)
    const [id,uid,t,name]=row
    requireValue(idOf(id)&&!ids.has(id)&&residents.has(uid)&&validTime(t)&&handle(name)===name)
    if(stored&&previous)requireValue(sortRows(previous,row)<=0)
    previous=row
    ids.add(id)
    nameSources?.set(id,row)
  }
  function evidence(entry){
    requireValue(Array.isArray(entry)&&entry.length===3)
    const [uid,id,name]=entry
    const source=nameSources.get(id)
    requireValue(idOf(uid)&&idOf(id)&&source?.[1]===uid&&!!name&&displayName(name)===name)
    return [uid,month(source[2])]
  }
  const named=new Map()
  for(const entry of displayNames??[]){
    const [uid,at]=evidence(entry)
    requireValue(!named.has(uid))
    named.set(uid,at)
  }
  const historical=new Set()
  for(const entry of displayNameHistory??[]){
    const [uid,at]=evidence(entry),key=uid+'/'+at
    requireValue(named.has(uid)&&at<named.get(uid)&&!historical.has(key))
    historical.add(key)
  }
  return {owner,username,generated,rows:stored?rows:rows.sort(sortRows),...occupied(rows,data),excluded,held,saved:stored?saved:Date.now(),
    ...(named.size?{displayNames}:{}),...(historical.size?{displayNameHistory}:{})}
}
export async function restore(text){
  const {version,checksum,data}=JSON.parse(text)
  requireValue(version===1&&data&&checksum===await digest(JSON.stringify(data)))
  const safe=validateAnalysis(data)
  if(data.preferences!==undefined)safe.preferences=displayOptions(data.preferences)
  return safe
}
export function sample(){
  const rows=[]
  for(const [i,name,dates] of [
    [1,'Sol',['10-13','10-17','11-01','11-07','11-16','12-02','12-03','12-04','12-05','12-06','12-08','12-09','12-12']],
    [2,'Dalbi',['10-02','10-04','10-06','10-07','10-15','10-17','10-20','10-23','11-02','11-08','11-19','12-09']],
    [3,'Bom',['12-03','12-08']]
  ])for(const d of dates) rows.push([String(rows.length+1),String(i),Date.parse('2026-'+d+'T01:00:00Z'),name])
  return arrange({owner:'9',username:'sample',rows:rows.sort(sortRows),generated:Date.UTC(2026,11,12),excluded:0,held:0})
}
