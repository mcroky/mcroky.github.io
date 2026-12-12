// Seconds since the map opened. Each route starts outside and ends at the door.
// Meeting partners share the same clock, so background tabs cannot desynchronise them.
const doors=[[87,140],[240,109],[390,140]]
const porches=[[112,172],[213,130],[363,172]]
const benches=[[34,149],[304,132],[445,149]]
const rendezvous=[[157,179],[187,171],[326,179]]
// Stable, purely fictional traits. No inference from replies, names or profile images.
export function character(slot){
  const group=Math.floor(slot/6)
  const value=Math.imul(slot+17,0x9e3779b1)>>>0
  return {style:(slot+group)%6,dye:[0,148,249,63,305,196][group%6],
    pet:Math.floor(value/65536)%3,nature:(value>>>20)%4}
}
export function routine({homes,focus,still,night,weather},slot,s){
  if(!homes[slot])return null
  const [px,py]=porches[slot],door=doors[slot]
  const pose=(state,[x,y],dir=0,distance=0)=>({state,x,y,dir,distance})
  if(slot===focus||still)return pose(slot===focus?'welcome':'idle',porches[slot])
  const rest=night?10:weather==='rain'?7:3
  const cycle=29+rest,t=s%cycle
  const others=homes.flatMap((h,i)=>h&&i!==focus?[i]:[])
  const pair=others.length===2&&others[0]===0&&others[1]===2?[]:others.length===3&&Math.floor(s/cycle)%2?[1,2]:others.slice(0,2)
  const social=pair.length===2&&pair.includes(slot)
  const target=!social?[px+(slot===2?-41:32),py+5]:
    slot===1&&pair.includes(2)?[296,171]:rendezvous[slot]
  const turn=slot===1?[target[0],139]:[px+(target[0]-px)*.4,py+3]
  const seat=benches[slot]
  const homeward=[door[0],py]
  const nature=homes[slot].nature??0
  const delay=slot*2
  const sitAt=[14.5,13.7,15.7,14.2][nature]
  const standAt=[18,19.6,17,18.7][nature]
  const stops=[
    [0,[px,py]],[1.5,turn],[4,target],[7,target,social?'chat':'idle'],
    [10,turn],[12,homeward],[sitAt,seat],[standAt,seat,'sit'],
    [20.5+delay,homeward],[22+delay,door],[22+delay+rest,door,'inside'],[24+delay+rest,[px,py]],[cycle,[px,py],'idle']
  ]
  let distance=0
  for(let j=1;j<stops.length;j++){
    const [start,[x,y]]=stops[j-1], [end,to,state]=stops[j]
    const dx=to[0]-x,dy=to[1]-y,len=Math.hypot(dx,dy)
    if(t<end){
      if(!len)return pose(state||'idle',to)
      const fraction=(t-start)/(end-start)
      return pose('walk',[x+dx*fraction,y+dy*fraction],Math.sign(dx||door[0]-240||1),distance+len*fraction)
    }
    distance+=len
  }
  return pose('idle',porches[slot])
}
