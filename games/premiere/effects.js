// Short, diegetic sounds only. The same small synthesizer also works with
// OfflineAudioContext when rendering a captured game on the development host.
export function synthesizer(ctx, output) {
  const raw=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const data=raw.getChannelData(0)
  let n=1
  for(let i=0;i<data.length;i++){
    n=(Math.imul(1664525,n)+1013904223)>>>0
    data[i]=n/2147483648-1
  }
  return (event,strength=1,at=ctx.currentTime)=>{
    const amp=Math.min(1,strength)*.48
    function source(noise,frequency,end,dur,loudness,delay=0,type='sine') {
      const start=at+delay
      const gain=ctx.createGain()
      const src=noise?ctx.createBufferSource():ctx.createOscillator()
      let param
      if(noise){
        src.buffer=raw
        const band=ctx.createBiquadFilter()
        band.type='bandpass'
        band.Q.value=.76
        src.connect(band).connect(gain)
        param=band.frequency
      }else{
        src.type=type
        src.connect(gain)
        param=src.frequency
      }
      param.setValueAtTime(frequency,start)
      param.exponentialRampToValueAtTime(end,start+dur)
      gain.gain.setValueAtTime(.0001,start)
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002,loudness*amp),start+.005)
      gain.gain.exponentialRampToValueAtTime(.0001,start+dur)
      gain.connect(output)
      src.start(start)
      src.stop(start+dur+.01)
    }
    const tone=(...args)=>source(false,...args)
    const noise=(...args)=>source(true,...args)
    switch(event) {
      case 'tick':
        noise(2458,1740,.05,.53)
        tone(540,230,.065,.37)
        break
      case 'signal':
        tone(987,979,.18,.22)
        break
      case 'spill':
        noise(1700,620,.31,.48)
        for(let i=0;i<4;i++)tone(330+i*119,1250+i*140,.096,.135,i*.037)
        break
      case 'brakes':
        noise(4760,880,.73,.41)
        tone(940,170,.59,.14)
        break
      case 'ignition':
        noise(130,300,.87,.84)
        tone(54,160,.85,.32,0,'triangle')
        break
      case 'thud':
      case 'bump':
      case 'soft':
        tone(147,37,.23,.79)
        noise(519,178,.33,.78)
        noise(1300,301,.22,.5,.088)
        break
      case 'loss':
        tone(267,65,.44,.38,0,'triangle')
        noise(972,185,.43,.82,.081)
        break
      case 'drop':
      case 'ink':
      case 'brush':
        noise(event==='drop'?1443:4809,350,.63,.58)
        break
      case 'stone':
        noise(1450,480,.22,.77)
        tone(280,127,.17,.45)
        tone(1467,1312,.21,.21)
        break
      case 'break':
      case 'crack':
        noise(3898,1329,.18,.69)
        tone(143,68,.18,.46)
        for(let i=0;i<(event==='crack'?4:17);i++){
          const f=1100+((i*971)%3261)
          tone(f,f*.93,.28,.115,(i**1.65)*.006)
        }
        break
      case 'bell':
      case 'clear':
        for(const [i,ratio] of [1,2.43,3.59,5.07].entries()){
          const hz=(event==='bell'?813:695)*ratio
          tone(hz,hz*.997,.85-i*.12,.27/(1+i))
        }
        break
      case 'rail':
        noise(204,93,.21,.62)
        noise(395,117,.17,.49,.067)
        break
      case 'motor':
        tone(72,78,.25,.11,0,'triangle')
        noise(232,83,.21,.34)
        break
    }
  }
}
export function createAudio(speaker){
  let ctx,bus,emit
  function arm(){
    if(!window.AudioContext)return
    const enabled=speaker.getAttribute('aria-pressed')==='true'
    try{
      if(!ctx&&enabled){
        ctx=new AudioContext()
        bus=ctx.createGain()
        bus.connect(ctx.destination)
        emit=synthesizer(ctx,bus)
      }
      if(!bus)return
      bus.gain.value=Number(enabled)
      if(enabled&&ctx.state==='suspended')ctx.resume().catch(()=>{})
    } catch { emit=null }
  }
  return {arm,effect(...args){if(bus?.gain.value)emit?.(...args)}}
}
