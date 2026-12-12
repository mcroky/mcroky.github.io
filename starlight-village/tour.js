import {arrange,sortRows} from './core.js'

// A second fictional village exercises the long-running garden stages and lanes
// without ever entering the archive import or IndexedDB pathways.
export function yearSample(){
  const rows=[]
  const family=['Mira','Haru','Nori','Bori','Noel','Sora','Hana','Yuna','Rin','Lumi','Joy','Pico','Dami','Theo','Min','Lua']
  const totals=[137,42,19,4,2,1,11,37,93,15,4,51,120,2,20,1]
  family.forEach((name,n)=>{
    // Two fictional neighbors stopped exchanging letters before autumn.
    const end=n===5?7:n===13?9:12
    const span=Math.min(end,12-Math.ceil(n*.7),totals[n])
    for(let j=0;j<totals[n];j++){
      rows.push([String(10000+rows.length),String(n+1),Date.UTC(2026,end-span+j%span,1+Math.floor(j/span)%11,n,j%60),name])
    }
  })
  return arrange({owner:'893',username:'seasons',generated:Date.UTC(2026,11,12),rows:rows.sort(sortRows),excluded:0,held:0})
}

export function reel(months,current){
  const start=months.indexOf(current)
  const list=months.slice(start<0||start===months.length-1?0:start)
  if(list.length<=16)return list
  // At most 15 waits of 1.85 s. Manual stepping still covers every month.
  return Array.from({length:16},(_,i)=>list[Math.round(i*(list.length-1)/15)])
}
