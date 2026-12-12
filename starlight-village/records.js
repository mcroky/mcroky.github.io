import {month,layout} from './core.js'

// Input IDs are positive, canonical decimal strings. Never round 20-digit IDs.
export function popular(a,b,amount=p=>p.total){
  return amount(b)-amount(a)||b.last-a.last||a.uid.length-b.uid.length||
    (a.uid<b.uid?-1:a.uid>b.uid?1:0)
}
export function roster(people,period,sort,query,label){
  const match=query.trim().toLowerCase()
  const amount=period?p=>p.months.get(period)??0:p=>p.total
  const persons=[]
  let total=0
  for(const p of people.values()){
    const count=amount(p)
    if(match?!label(p).toLowerCase().includes(match):!count)continue
    persons.push(p)
    total+=count
  }
  persons.sort((a,b)=>(sort==='oldest'?a.first-b.first:sort==='latest'?b.last-a.last:0)||popular(a,b,amount))
  return {persons,amount,total}
}

function projection(people,slots){
  const zones=new Set()
  for(const id of people.keys())zones.add(Math.floor(slots.get(id)/3))
  return {people,places:zones.size?[...zones].sort((a,b)=>a-b):[0]}
}

// Canonically sorted rows let us cross each Korean month boundary only once.
// Retain one fact per active person/month, the full map and ONE historical view.
export function records(data){
  const slots=new Map()
  data.order.forEach((id,i)=>slots.set(id,data.positions?.[i]??i))
  const months=[],people=new Map(),histories=new Map()
  let current,boundary=0
  for(const [,uid,time,name] of data.rows){
    if(time>=boundary){
      if(!current)current=month(time)
      do{
        if(boundary)current=month(boundary)
        months.push(current)
        boundary=Date.UTC(Number(current.slice(0,4)),Number(current.slice(5)),1,-9)
      }while(time>=boundary)
    }
    let p=people.get(uid)
    if(!p){
      p={uid,name,first:time,total:0,months:new Map()}
      people.set(uid,p)
      histories.set(uid,[])
    }
    const history=histories.get(uid)
    if(!p.months.has(current))history.push({at:current})
    if(name)p.name=name
    p.last=time
    p.total++
    p.months.set(current,(p.months.get(current)||0)+1)
    const fact=history.at(-1)
    fact.name=p.name;fact.last=time;fact.total=p.total
  }
  const full=projection(people,slots)
  let cutoff,previous
  function through(until){
    if(!until||until>=months.at(-1))return full
    if(cutoff===until)return previous
    const group=new Map()
    for(const [uid,p] of people){
      const history=histories.get(uid)
      if(history[0].at>until)continue
      if(history.at(-1).at<=until){group.set(uid,p);continue}
      const visits=new Map()
      let last
      for(const fact of history){
        if(fact.at>until)break
        last=fact
        visits.set(fact.at,p.months.get(fact.at))
      }
      group.set(uid,{uid,first:p.first,name:last.name,total:last.total,last:last.last,months:visits})
    }
    cutoff=until
    previous=projection(group,slots)
    return previous
  }
  return {slots,order:layout(data),months,through}
}
