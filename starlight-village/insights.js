import {popular} from './records.js'
import {month} from './core.js'

// Only accepts the prefix already aggregated at the cutoff. A month is a Korean calendar month.
export function insights(people,periods){
  const last=periods.at(-1)
  const months=periods.slice(-6)
  const series=new Map(months.map(m=>[m,0]))
  const ranking=[...people.values()].sort(popular)
  const first=[],quiet=[]
  let total=0,active=0
  for(const p of ranking){
    if(month(p.first)===last)first.push(p)
    if(periods.length>3&&month(p.last)<periods.at(-3))quiet.push(p)
    total+=p.total
    if(p.months.has(last))active++
    for(const [m,n] of p.months)if(series.has(m))series.set(m,series.get(m)+n)
  }
  quiet.sort((a,b)=>a.last-b.last)
  first.sort((a,b)=>b.first-a.first)
  return {ranking,first,quiet,total,active,series:[...series]}
}
