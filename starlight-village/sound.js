// No streams or remote files. All voices feed a master gain and a safety compressor.
const amplitude=db=>10**(db/20)
const level=n=>n===0?0:amplitude(-28+.28*n)
export function landscapeMix(c,volume){
  function bus(parent,gain){
    const node=c.createGain()
    node.gain.value=gain
    node.connect(parent)
    return node
  }
  const limiter=c.createDynamicsCompressor()
  limiter.threshold.value=-10
  limiter.ratio.value=8
  limiter.connect(c.destination)
  const master=bus(limiter,0),ambience=bus(master,amplitude(-4)),fx=bus(master,amplitude(-1))
  const water=bus(ambience,.34),drops=bus(ambience,0),wildlife=bus(ambience,.56)
  const ramp=(node,target,time=.08)=>node.gain.setTargetAtTime(target,c.currentTime,time)
  let night=false,raining=false,nextBird=0,nextStep=0,nextBell=0
  function noise(){
    const buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
    const a=buffer.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    return buffer
  }
  const field=noise()
  function stream(parent,type,frequency,q){
    const filter=c.createBiquadFilter(),source=c.createBufferSource()
    filter.type=type;filter.frequency.value=frequency;filter.Q.value=q
    source.buffer=field;source.loop=true;source.connect(filter);filter.connect(parent)
    source.start(0,Math.random()*2)
    return filter
  }
  const ripple=stream(water,'bandpass',660,1.1)
  stream(drops,'highpass',1900,.5)
  const breeze=c.createOscillator(),depth=bus(ripple.frequency,115)
  breeze.frequency.value=.19;breeze.connect(depth);breeze.start()
  function note(parent,hz,endHz,at,duration,gain,attack=.009){
    const tone=c.createOscillator(),env=bus(parent,0)
    tone.type='sine';tone.frequency.setValueAtTime(hz,at)
    tone.frequency.exponentialRampToValueAtTime(endHz,at+duration*.68)
    env.gain.setValueAtTime(0,at)
    env.gain.linearRampToValueAtTime(gain,at+attack)
    env.gain.exponentialRampToValueAtTime(.0001,at+duration)
    tone.connect(env)
    tone.onended=()=>{tone.disconnect();env.disconnect()}
    tone.start(at);tone.stop(at+duration+.01)
  }
  function birds(){
    const now=c.currentTime
    if(now<nextBird)return
    nextBird=now+(night?3.8:5)+Math.random()*4
    const freq=(night?3400:1750)*(1+Math.random()*.17)
    if(night){
      for(let i=0;i<5;i++)note(wildlife,freq,freq*.96,now+.08*i,.08,.045)
    }else{
      note(wildlife,freq,freq*1.48,now,.32,.18,.036)
      note(wildlife,freq*1.5,freq*1.03,now+.23,.33,.13,.022)
      if(Math.random()<.6)note(wildlife,freq*1.08,freq*1.29,now+.51,.18,.092)
    }
  }
  function mood(scene){
    if(night!==scene.night)nextBird=c.currentTime+.4
    night=scene.night;raining=scene.weather==='rain'
    ramp(water,scene.weather==='snow' ? .21 : .37,.32)
    ramp(drops,raining ? .10 : 0,.32)
    ramp(wildlife,raining ? .12 : .55,.32)
  }
  function cue(kind){
    const t=c.currentTime
    if(kind==='step'&&t>=nextStep){
      nextStep=t+.41+Math.random()*.14
      const pitch=135+Math.random()*45
      note(fx,pitch,58,t,.105,.051)
      note(fx,pitch*2.4,112,t+.008,.064,.014)
    }else if(kind==='mail'&&t>=nextBell){
      nextBell=t+1.6
      for(const [i,hz] of [659.26,987.77,1318.51].entries()){
        note(fx,hz,hz,t+i*.145,1.32,.154)
        note(fx,hz*2.005,hz*2,t+i*.145,.52,.026)
      }
    }
  }
  ramp(master,level(volume))
  return {cue,mood,birds,volume:v=>ramp(master,level(v),.035),stop:()=>{master.disconnect();limiter.disconnect()}}
}

export function soundLease(notify,create=()=>new AudioContext(),mix=landscapeMix){
  let session=null,wanted=false,visible=true,volume=52,scene={night:false,weather:'clear'}
  function revoke(){
    const previous=session
    session=null
    if(!previous)return
    clearInterval(previous.interval)
    previous.voice?.stop()
    previous.context.close().catch(()=>{})
  }
  function fail(s){
    if(s!==session)return
    wanted=false
    revoke()
    notify(false,true)
  }
  function reconcile(){
    if(!wanted||!visible){revoke();return}
    if(session)return
    try{
      const s=session={context:create()}
      s.context.resume().then(()=>{
        if(s!==session||!wanted||!visible)return
        s.voice=mix(s.context,volume)
        s.voice.mood(scene)
        s.voice.birds()
        s.interval=setInterval(()=>{if(session===s)s.voice.birds()},800)
      }).catch(()=>fail(s))
    }catch{fail(session)}
  }
  return {
    get enabled(){return wanted},
    get volume(){return volume},
    enable(value){wanted=value;notify(value,false);reconcile()},
    visibility(value){visible=value;reconcile()},
    setVolume(value){
      volume=Math.max(0,Math.min(100,Number(value)||0))
      session?.voice?.volume(volume)
    },
    mood(value){scene=value;session?.voice?.mood(value)},
    cue(kind){session?.voice?.cue(kind)}
  }
}
