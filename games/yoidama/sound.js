// A short glass chime, a whistle and a filtered noise burst. No audio downloads.
let ctx, noise, master
export function armSound() {
  if (
    document.querySelector('#sound')?.ariaPressed !== 'true' ||
    !window.AudioContext
  )
    return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.38
    master.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') ctx.resume()
}
function note(f, end, duration, volume, delay = 0, type = 'sine') {
  const at = ctx.currentTime + delay,
    src = ctx.createOscillator(),
    env = ctx.createGain()
  src.type = type
  src.frequency.setValueAtTime(f, at)
  src.frequency.exponentialRampToValueAtTime(end, at + duration)
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(volume, at + 0.006)
  env.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  src.connect(env).connect(master)
  src.start(at)
  src.stop(at + duration + 0.01)
}
function boom() {
  note(155, 34, 0.88, 0.68)
  const src = ctx.createBufferSource(),
    lp = ctx.createBiquadFilter(),
    env = ctx.createGain()
  const now = ctx.currentTime
  src.buffer = noise
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(2600, now)
  lp.frequency.exponentialRampToValueAtTime(240, now + 0.45)
  env.gain.setValueAtTime(0.5, now)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.88)
  src.connect(lp).connect(env).connect(master)
  src.start()
  for (let i = 0; i < 10; i++)
    note(1300 + i * 188, 600, 0.05, 0.05, 0.09 + i * 0.042)
}
export function sound(kind, count = 1) {
  if (!ctx || document.querySelector('#sound').ariaPressed !== 'true') return
  if (kind === 'rocket') note(560, 2050, 0.54, 0.16)
  if (kind === 'burst') boom()
  if (kind === 'merge' || kind === 'order') {
    const f = [523, 587, 659, 784, 880, 1046, 1174, 1318][
      Math.min(7, Math.max(0, count - 1))
    ]
    note(f, f, 0.48, 0.45)
    note(f * 2.01, f * 2, 0.27, 0.12)
    note(f * 1.5, f * 1.5, 0.5, 0.15, 0.065)
  }
  if (kind === 'drop') note(550, 260, 0.16, 0.22)
  if (kind === 'clink') {
    note(1280, 1090, 0.16, 0.16)
    note(2260, 1950, 0.09, 0.09)
  }
  if (kind === 'arm' || kind === 'swap') {
    note(590, 880, 0.19, 0.3)
    note(880, 1200, 0.18, 0.2, 0.09)
  }
  if (kind === 'over') {
    note(370, 240, 0.6, 0.25)
    note(240, 130, 0.6, 0.3, 0.2)
  }
}
