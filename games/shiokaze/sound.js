// Short transients and filtered noise for the field, bat and stands.
export function stadiumAudio() {
  let ctx,
    bus,
    air,
    allowed = false
  function unlock(value) {
    allowed = Boolean(value)
    if (!allowed) {
      if (bus) bus.gain.value = 0
      return
    }
    try {
      if (!ctx) {
        const Context = window.AudioContext || window.webkitAudioContext
        if (!Context) return
        ctx = new Context({ latencyHint: 'interactive' })
        bus = ctx.createGain()
        bus.connect(ctx.destination)
        air = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.8), ctx.sampleRate)
        const samples = air.getChannelData(0)
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      }
      bus.gain.value = 0.44
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
    } catch {
      allowed = false
    }
  }
  function burst(source, node, duration, vol, delay, attack) {
    const now = ctx.currentTime + delay
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(vol, now + attack)
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    node.connect(env).connect(bus)
    source.start(now)
    source.stop(now + duration + 0.02)
  }
  function knock(hz, end, duration, vol, delay = 0, type = 'sine') {
    const osc = ctx.createOscillator()
    osc.type = type
    const t = ctx.currentTime + delay
    osc.frequency.setValueAtTime(hz, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + duration * 0.86)
    burst(osc, osc, duration, vol, delay, 0.002)
  }
  function noise(hz, end, duration, vol, delay = 0, attack = 0.004, q = 0.9) {
    const src = ctx.createBufferSource()
    src.buffer = air
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = q
    const t = ctx.currentTime + delay
    filter.frequency.setValueAtTime(hz, t)
    filter.frequency.exponentialRampToValueAtTime(end, t + duration * 0.86)
    src.connect(filter)
    burst(src, filter, duration, vol, delay, attack)
  }
  function play(type, perfect = false) {
    if (!ctx || !allowed || ctx.state !== 'running') return
    switch (type) {
      case 'release':
        noise(1200, 330, 0.29, 0.22, 0, 0.068)
        break
      case 'windup':
        knock(197, 54, 0.13, 0.21)
        noise(800, 520, 0.12, 0.12)
        break
      case 'cue':
        knock(920, 1040, 0.069, 0.12)
        break
      case 'swish':
        noise(600, 5100, 0.175, 0.45, 0, 0.063)
        break
      case 'crack':
        knock(240, 94, 0.15, 0.62)
        knock(570, 405, 0.127, 0.47, 0, 'triangle')
        knock(perfect ? 1642 : 1118, 1090, perfect ? 0.32 : 0.135, 0.25)
        noise(5100, 740, 0.138, 0.84)
        noise(2300, 740, 0.15, 0.17, 0.092)
        if (perfect) knock(3170, 2575, 0.37, 0.16, 0.003)
        break
      case 'launch':
        noise(2300, 310, 0.67, 0.32, 0, 0.08)
        break
      case 'miss':
        knock(166, 54, 0.2, 0.34)
        noise(670, 100, 0.18, 0.31)
        break
      case 'fair':
      case 'foul':
        knock(180, 61, 0.138, 0.35)
        knock(130, 49, 0.114, 0.16, 0.148)
        noise(900, 300, 0.29, 0.2)
        break
      case 'hr':
        noise(870, 1230, 1.57, 0.83, 0, 0.31, 0.62)
        noise(2440, 1100, 1.55, 0.34, 0.025, 0.37, 2.1)
        for (let i = 0; i < 17; i++)
          noise(1200 + (i % 5) * 220, 390, 0.08, 0.12, 0.05 + i * 0.031)
        for (let i = 0; i < 5; i++)
          knock(1340 + i * 73, 800 + i * 36, 0.7, 0.032, 0.14 + i * 0.079)
        break
      case 'buy':
        knock(500, 1520, 0.24, 0.22, 0, 'triangle')
        noise(3200, 2500, 0.143, 0.11)
        break
      case 'click':
        knock(344, 218, 0.083, 0.25)
    }
  }
  return { unlock, play }
}
