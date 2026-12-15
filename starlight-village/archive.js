import {requireValue as check, idOf, handle, displayName, validTime, sortRows} from './core.js'
const MB=1024*1024
// Twitter date strings are not a required Date.parse format on mobile browsers.
export function timestamp(raw){
  if(typeof raw!=='string')return NaN
  const match=/^[A-Za-z]{3} ([A-Za-z]{3}) +(\d{1,2}) (\d\d:\d\d:\d\d) ([+-]\d\d)(\d\d) (\d{4})$/.exec(raw)
  if(match){
    const m='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(match[1])+1
    raw=match[6]+'-'+String(m).padStart(2,'0')+'-'+match[2].padStart(2,'0')+'T'+match[3]+match[4]+':'+match[5]
  }
  const iso=raw.replace(/^(\d{4}-\d\d-\d\d) /,'$1T').replace(/ ?([+-]\d\d)(\d\d)$/,'$1:$2')
  const fields=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,9}))?)?(Z|[+-](\d\d):(\d\d))$/.exec(iso)
  if(!fields)return NaN
  const [,year,mon,date,hour,min,sec='0',ms='',offset,oh='0',om='0']=fields
  if(+mon<1||+mon>12||+date<1||+date>new Date(Date.UTC(+year,+mon,0)).getUTCDate()||
     +hour>23||+min>59||+sec>59||+oh>23||+om>59)return NaN
  const shift=(+oh*60+ +om)*(offset[0]==='-'?-1:1)
  return Date.UTC(+year,+mon-1,+date,+hour,+min,+sec,+ms.slice(0,3).padEnd(3,'0'))-shift*60000
}
const ID=(o,k)=>idOf(o[k+'_str'])||idOf(o[k])||(Number.isSafeInteger(o[k])?idOf(String(o[k])):null)

function recipientDisplayName(tweet,recipient){
  const mentions=tweet.entities?.user_mentions
  if(!Array.isArray(mentions))return ''
  let name=''
  for(const entry of mentions){
    if(!entry||typeof entry!=='object'||ID(entry,'id')!==recipient)continue
    const value=displayName(entry.name)
    const text=value.toLowerCase().replace(/^@/,'')
    if(!text||text===recipient||text===handle(entry.screen_name).toLowerCase()||
      text===handle(tweet.in_reply_to_screen_name).toLowerCase())continue
    if(name&&value!==name)return ''
    name=value
  }
  return name
}

// Parse the outer array one JSON object at a time. Never execute archive .js.
function arrayReader(kind,consume,index=0,declared){
  let phase='prefix',part='',depth=0,quoted=false,escaped=false
  return (chunk,end=false)=>{
    for(const c of chunk){
      if(phase==='prefix'){
        if(c==='['){
          const header=/^\s*(?:window\.YTD\.(account|tweets?)\.part(\d+)\s*=\s*)?$/.exec(part)
          check(header)
          if(header[1]){
            check((kind==='account'?header[1]==='account':/^tweets?$/.test(header[1]))&&header[2]===String(index),'partial')
            if(declared)check(declared==='YTD.'+header[1]+'.part'+index,'partial')
          }
          phase='first';part=''
        }else{check(part.length<512);part+=c}
      }else if(phase==='object'){
        part+=c
        check(part.length<4*MB,'large')
        if(quoted){
          if(escaped) escaped=false
          else if(c==='\\') escaped=true
          else if(c==='"') quoted=false
        }else if(c==='"')quoted=true
        else if(c==='{')depth++
        else if(c==='}'&&!--depth){
          consume(JSON.parse(part));part='';phase='comma'
        }
      }else if(!/\s/.test(c)){
        if(c==='{'&&(phase==='first'||phase==='next')){
          part='{';depth=1;phase='object'
        }else if(c===']'&&(phase==='first'||phase==='comma'))phase='end'
        else if(c===','&&phase==='comma')phase='next'
        else if(c===';'&&phase==='end')phase='finished'
        else throw Error('invalid')
      }
    }
    if(end)check(phase==='end'||phase==='finished')
  }
}
async function read(entry,limit,consume){
  check(!entry.encrypted&&!entry.directory&&!entry.symlink)
  check(entry.uncompressedSize<=limit,'large')
  let bytes=0,readError
  const decoder=new TextDecoder('utf-8',{fatal:true})
  await entry.getData(new WritableStream({
    write(chunk){
      try{
        bytes+=chunk.length
        check(bytes<=limit,'large')
        consume(decoder.decode(chunk,{stream:true}))
      }catch(e){readError=e;throw e}
    }
  }),{checkSignature:true,useWebWorkers:false}).catch(e=>{
    // A closing stream can report a second error after rejecting a bad part.
    throw readError??e
  })
  if(readError)throw readError
  check(bytes===entry.uncompressedSize)
  consume(decoder.decode(),true)
}
export async function parseArchive(file,zip,progress=()=>{}){
  const reader=new zip.ZipReader(new zip.BlobReader(file),{useWebWorkers:false})
  try{
    let root=null,account=null,manifest=null,total=0,files=0
    const posts=new Map(),metadata=new Map()
    for await(const e of reader.getEntriesGenerator()){
      check(++files<=250000,'large')
      const path=e.filename
      check(!/(?:^|\/)\.\.(?:\/|$)|^\/|\\|\0|^[a-z]:/i.test(path))
      const m=/^((?:[^/]+\/)*?)(data\/account\.js|data\/tweets?(?:-part(\d+))?\.js|data\/manifest\.js|manifest\.js)$/.exec(path)
      if(!m)continue
      root??=m[1]
      check(root===m[1])
      if(m[2]==='data/account.js'){check(!account);account=e}
      else if(m[2].endsWith('manifest.js')){check(!manifest);manifest=e}
      else{
        const i=Number(m[3]??0)
        check(Number.isSafeInteger(i)&&!posts.has(i),'partial');posts.set(i,e);total+=e.uncompressedSize
      }
    }
    check(account&&posts.size,'structure')
    check(total<=1024*MB,'large')
    for(let i=0;i<posts.size;i++)check(posts.has(i),'partial')
    let owner,username,generated=0
    await read(account,MB,arrayReader('account',({account:a})=>{
      check(!owner&&a&&idOf(a.accountId),'owner')
      owner=a.accountId;username=handle(a.username)
    }))
    check(owner,'owner')
    if(manifest){
      let raw=''
      await read(manifest,8*MB,c=>{raw+=c})
      const meta=JSON.parse(raw.replace(/^\s*window\.__THAR_CONFIG\s*=\s*/,'').replace(/;\s*$/,''))
      const info=meta.archiveInfo||{}
      if(info.accountId!=null) check(owner===String(info.accountId),'owner')
      const when=timestamp(info.generationDate)
      if(validTime(when))generated=when
      const parts=meta.dataTypes?.tweets?.files??meta.dataTypes?.tweet?.files
      if(parts!=null){
        const found=new Map([...posts].map(([i,e])=>[e.filename.slice(root.length),i]))
        check(Array.isArray(parts)&&parts.length===posts.size,'partial')
        for(const part of parts){
          const i=found.get(part?.fileName)
          check(i!==undefined&&found.delete(part.fileName),'partial')
          const declared=part.globalName?.replace(/^window\./,'')
          if(declared!=null)check(/^YTD\.tweets?\.part\d+$/.test(declared)&&declared.endsWith('.part'+i),'partial')
          const count=part.count
          if(count!=null)check(/^\d+$/.test(String(count))&&Number.isSafeInteger(Number(count)),'partial')
          metadata.set(i,{declared,count})
        }
      }
    }
    let held=0,excluded=0,seen=0
    const kept=new Map(),conflicts=new Set(),nameByReply=new Map()
    const process=({tweet:t})=>{
      check(t&&typeof t==='object'&&ID(t,'id'),'structure')
      if(++seen%1000===0)progress(seen)
      check(seen<=2000000,'large')
      const parent=ID(t,'in_reply_to_status_id'),who=ID(t,'in_reply_to_user_id')
      if(!parent||who===owner||t.retweeted_status){excluded++;return}
      const stamp=timestamp(t.created_at)
      const edit=t.edit_control?.initial?.edit_tweet_ids?.[0]??t.edit_control?.edit?.initial_tweet_id
      const id=edit==null?ID(t,'id'):idOf(edit)
      if(!id||!who||!validTime(stamp)||conflicts.has(id)){held++;return}
      const prev=kept.get(id)
      if(prev){
        if(prev[1]!==who||prev[2]!==stamp){kept.delete(id);nameByReply.delete(id);conflicts.add(id);held+=2}
        else excluded++
        return
      }
      check(kept.size<500000,'large')
      kept.set(id,[id,who,stamp,handle(t.in_reply_to_screen_name)])
      const display=recipientDisplayName(t,who)
      if(display)nameByReply.set(id,display)
    }
    for(let i=0;i<posts.size;i++){
      const {declared,count}=metadata.get(i)||{},before=seen
      await read(posts.get(i),1024*MB,arrayReader('tweets',process,i,declared))
      if(count!=null)check(seen-before===Number(count),'partial')
    }
    const rows=[...kept.values()].sort(sortRows),names=new Map()
    for(const [id,uid] of rows){
      const name=nameByReply.get(id)
      if(name)names.set(uid,[uid,id,name])
    }
    return {owner,username,generated,rows,held,excluded,...(names.size?{displayNames:[...names.values()]}:{})}
  }finally{await reader.close()}
}
