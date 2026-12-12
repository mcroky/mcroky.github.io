// Single owner for the pending timeline callback. Old callbacks cannot
// consume a replacement session, even if a task was already queued.
export function playback(schedule=setTimeout, cancel=clearTimeout){
  let pending=null
  function stop(){
    if(pending)cancel(pending.id)
    pending=null
  }
  function start(frames,show,allowed,delay=1850){
    stop()
    const it=frames.values()
    function advance(){
      const next=it.next()
      if(next.done||!allowed())return
      if(next.value!==frames.at(-1)){
        const token={}
        token.id=schedule(()=>{
          if(pending!==token)return
          pending=null
          advance()
        },delay)
        pending=token
      }
      show(next.value)
    }
    advance()
  }
  return {start,stop,get playing(){return pending!==null}}
}
