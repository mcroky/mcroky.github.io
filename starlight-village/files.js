// The worker loads with the app. Repeat imports can use it after disconnection.
// Cancellation releases the worker processing the ZIP. Late events have no owner.
export function fileReader(make=()=>new Worker('./reader.js?v=0.6.5',{type:'module'})){
  let worker,request,serial=0
  function release(){
    request=null
    const old=worker
    worker=null
    old?.terminate()
  }
  function warm(){
    if(worker)return
    try{
      const source=make()
      worker=source
      source.onerror=source.onmessageerror=e=>{
        e.preventDefault?.()
        if(source!==worker)return
        const failed=request
        release()
        failed?.notify({error:'readerUnavailable'})
      }
      source.onmessage=({data})=>{
        if(source!==worker||!request||request.id!==data.id)return
        const current=request
        if(data.progress===undefined)request=null
        current.notify(data)
      }
    }catch{release()}
  }
  return {
    warm,
    get busy(){return !!request},
    cancel(){
      if(!request)return
      release()
      warm()
    },
    start(file,mode,notify){
      if(request)return false
      warm()
      if(!worker){notify({error:'readerUnavailable'});return false}
      request={id:++serial,notify}
      try{worker.postMessage({id:serial,file,mode})}
      catch{release();notify({error:'readerUnavailable'});return false}
      return true
    }
  }
}
