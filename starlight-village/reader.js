import * as zip from './zip.js'
import {parseArchive} from './archive.js?v=0.6.5'
import {restore} from './core.js?v=0.6.5'
self.onmessage=async ({data:{file,mode,id}})=>{
  try{
    if(mode==='backup'&&file.size>80*1024*1024)throw Error('large')
    const data=mode==='backup'?await restore(await file.text()):await parseArchive(file,zip,progress=>postMessage({id,progress}))
    postMessage({id,data})
  }catch(e){
    postMessage({id,error:['owner','partial','structure','large'].includes(e.message)?e.message:'invalid'})
  }
}
