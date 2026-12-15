import {compare,idOf,validateAnalysis} from './core.js?v=0.6.5'

// All reads, checked exports and writes see a serial order on the same object store.
export function openVillage(onLost=()=>{}){
  return new Promise((resolve,reject)=>{
    const r=indexedDB.open('starlight-village',1)
    let blocked=false
    r.onupgradeneeded=()=>r.result.createObjectStore('village')
    r.onsuccess=()=>{
      const db=r.result
      if(blocked){db.close();return}
      db.onversionchange=()=>{db.close();onLost(db)}
      db.onclose=()=>onLost(db)
      resolve(db)
    }
    r.onerror=r.onblocked=()=>{blocked=true;reject(Error('storage'))}
  })
}

function supported(record){
  return [record,record?.active,record?.previous].every(v=>
    (v?.version==null||v.version===1)&&(v?.schema==null||v.schema===1))
}

export function storedState(record){
  if(record===undefined)return {revision:null,active:null,previous:null,confirmNext:false}
  // An unreadable revision or unknown schema cannot be safely replaced.
  if(typeof record?.revision!=='string'||!record.revision||!supported(record))throw Error('storage')
  const {revision,confirmNext=false}=record
  try{
    const active=record.active===null?null:validateAnalysis(record.active,true)
    if(typeof confirmNext!=='boolean'||confirmNext&&!active||!active&&record.previous!==null)throw Error()
    let previous=null
    if(record.previous!==null){
      try{
        previous=validateAnalysis(record.previous,true)
        if(previous.owner!==active.owner)throw Error()
      }catch{
        // Leave the bytes untouched until a deliberate replacement or reset.
        return {revision,active,previous:null,confirmNext:true,undoUnavailable:true}
      }
    }
    return {revision,active,previous,confirmNext}
  }catch{
    // Keep the original bytes in IndexedDB until a verified backup is explicitly chosen.
    return {revision,active:null,previous:null,damaged:true}
  }
}

export function transition(old,{revision,kind,data,automatic=false}){
  if(old.revision!==revision)throw Error('stale')
  if(!!old.damaged!==(kind==='recover'))throw Error('storage')
  let active=null,previous=null,confirmNext=false
  if(kind==='apply'||kind==='recover'){
    if(!data?.owner||(old.active&&old.active.owner!==data.owner))throw Error('owner')
    const delta=old.active&&Array.isArray(old.active.rows)&&Array.isArray(data.rows)?compare(old.active,data):null
    if(automatic&&(!delta?.auto||old.confirmNext))throw Error('stale')
    active=data
    // Keep the last distinct analysis across generation-date-only updates.
    previous=delta?.unchanged?old.previous:old.active
    confirmNext=!!(delta?.unchanged&&old.confirmNext)
  }else if(kind==='undo'){
    if(!old.previous)throw Error('missing')
    active=old.previous
    confirmNext=true
  }else if(kind!=='reset')throw Error('invalid')
  return {revision:crypto.randomUUID(),active,previous,confirmNext}
}

const storageError=e=>Error(e?.name==='QuotaExceededError'?'quota':'storage')
function locked(db,write,visit,preferences=false){
  return new Promise((resolve,reject)=>{
    let result,fault,tx
    try{
      tx=db.transaction('village',write?'readwrite':'readonly')
      const store=tx.objectStore('village')
      // Both requests run in issue order inside the same transaction.
      const mask=preferences?store.get('hide'):null
      const nicknames=preferences?store.get('nicknames'):null
      const read=store.get('state')
      read.onsuccess=()=>{
        try{result=visit(read.result,store,mask?.result,nicknames?.result)}
        catch(e){fault=e.name==='QuotaExceededError'?storageError(e):e;tx.abort()}
      }
      tx.onabort=()=>reject(fault||storageError(tx.error))
      tx.oncomplete=()=>resolve(result)
    }catch(e){reject(storageError(e))}
  })
}

export function nickname(value){
  if(typeof value!=='string')return null
  const name=value.trim()
  return name.length<=30&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(name)?name:null
}

function residentNames(record,owner){
  if(!owner||record?.owner!==owner||!(record.names instanceof Map))return null
  return record
}

export function transact(db,change,known){
  return locked(db,!!change,(raw,store,mask,nicknames)=>{
    const cached=!change&&known&&!known.damaged&&raw?.revision===known.revision&&supported(raw)&&
       known.active?.owner===raw?.active?.owner
    const old=cached?known:storedState(raw)
    if(!change)return {...old,mask,nicknames:residentNames(nicknames,old.active?.owner)}
    if(change.data)change={...change,data:validateAnalysis(change.data,true)}
    const next=transition(old,change)
    store.put(next,'state')
    if(change.kind==='reset'||change.kind==='recover'){
      store.delete('nicknames')
      nicknames=null
    }
    if(change.kind==='reset'||change.hide===true){
      mask=change.kind!=='reset'
      store.put(mask,'hide')
    }
    return {...next,mask,nicknames:residentNames(nicknames,next.active?.owner)}
  },true)
}

export function saveNickname(db,snapshot,uid,value){
  return locked(db,true,(raw,store,mask,nicknames)=>{
    if(!snapshot?.active||raw?.revision!==snapshot.revision||raw?.active?.owner!==snapshot.active.owner)throw Error('stale')
    if(mask===true||!supported(raw)||!idOf(uid)||!raw.active.order?.includes(uid))throw Error('stale')
    const name=nickname(value)
    if(name===null)throw Error('nicknameInvalid')
    const owner=raw.active.owner
    const names=new Map(residentNames(nicknames,owner)?.names)
    if(name)names.set(uid,name)
    else names.delete(uid)
    const saved={owner,names,stamp:crypto.randomUUID()}
    store.put(saved,'nicknames')
    return saved
  },true)
}

// Toggle separately so a preference change never consumes an undo point.
export function saveMask(db,revision,on){
  return locked(db,true,(raw,store)=>{
    if((raw===undefined?null:raw?.revision)!==revision)throw Error('stale')
    if(!supported(raw)||typeof on!=='boolean')throw Error('storage')
    store.put(on,'hide')
  })
}

// The synchronous callback runs before a queued reset or replacement can commit.
// Async preparation (checksum, preview) must finish BEFORE asking for this lock.
export function checkedExport(db,snapshot,emit){
  return locked(db,false,raw=>{
    if(!snapshot?.active||!snapshot.revision||raw?.revision!==snapshot.revision||
       raw.active?.owner!==snapshot.active.owner||!supported(raw))throw Error('stale')
    emit()
  })
}
