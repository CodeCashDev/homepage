// Short, diegetic sounds only. The same small synthesizer also works with
// OfflineAudioContext when rendering a captured game on the development host.
export function synthesizer(ctx, output) {
  const raw = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = raw.getChannelData(0)
  let n = 1
  for (let i = 0; i < data.length; i++) {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0
    data[i] = n / 2147483648 - 1
  }
  return (event, strength = 1, at = ctx.currentTime) => {
    const amp = Math.min(1, strength) * 0.48
    function source(noise, frequency, end, dur, loudness, delay = 0, type = 'sine') {
      const start = at + delay
      const gain = ctx.createGain()
      const src = noise ? ctx.createBufferSource() : ctx.createOscillator()
      let param
      if (noise) {
        src.buffer = raw
        const band = ctx.createBiquadFilter()
        band.type = 'bandpass'
        band.Q.value = 0.76
        src.connect(band).connect(gain)
        param = band.frequency
      } else {
        src.type = type
        src.connect(gain)
        param = src.frequency
      }
      param.setValueAtTime(frequency, start)
      param.exponentialRampToValueAtTime(end, start + dur)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, loudness * amp),
        start + 0.005,
      )
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
      gain.connect(output)
      src.start(start)
      src.stop(start + dur + 0.01)
    }
    const tone = (...args) => source(false, ...args)
    const noise = (...args) => source(true, ...args)
    switch (event) {
      case 'launch':
        noise(220, 2800, 0.31, 0.73)
        tone(210, 720, 0.27, 0.48, 0, 'triangle')
        break
      case 'flap':
        noise(850, 250, 0.12, 0.58)
        tone(217, 590, 0.115, 0.38)
        break
      case 'splash':
        noise(3950, 790, 0.32, 0.55)
        tone(160, 330, 0.105, 0.61)
        tone(365, 1193, 0.12, 0.22, 0.064)
        break
      case 'ring':
        tone(810, 1780, 0.24, 0.42)
        noise(2700, 5500, 0.19, 0.26)
        break
      case 'hammer':
        tone(170, 38, 0.37, 0.9)
        noise(740, 120, 0.24, 0.99)
        noise(3700, 940, 0.095, 0.59)
        break
      case 'bang':
        noise(550, 87, 0.55, 0.97)
        tone(89, 32, 0.53, 0.79)
        noise(4450, 720, 0.25, 0.47, 0.053)
        break
      case 'crunch':
        tone(475, 180, 0.13, 0.42)
        noise(1850, 420, 0.105, 0.46)
        break
      case 'gummy': {
        const squeak = 120 + 510 * strength ** 3
        tone(squeak * 0.45, squeak * 1.58, 0.093, 0.85)
        tone(squeak, squeak * 1.75, 0.086, 0.26, 0.04)
        noise(3490, 2210, 0.068, 0.21)
        break
      }
      case 'shutter':
      case 'flash':
        noise(4300, 590, 0.088, 0.9)
        tone(185, 50, 0.083, 0.53)
        noise(1310, 2800, 0.096, 0.77, 0.084)
        if (event === 'shutter') tone(340, 188, 0.26, 0.16, 0.14, 'triangle')
        break
      case 'toy':
        noise(5700, 1780, 0.22, 0.4)
        tone(390, 1480, 0.135, 0.28)
        break
      case 'stamp':
      case 'tap':
        tone(event === 'tap' ? 369 : 145, 56, 0.112, 0.67)
        noise(1900, 650, 0.072, 0.54)
        break
      case 'paper':
      case 'whoosh':
        noise(680, 5700, 0.17, 0.55)
        noise(4400, 230, 0.29, 0.62, 0.078)
        if (event === 'whoosh') tone(210, 1660, 0.31, 0.22)
        break
      case 'tick':
        noise(2458, 1740, 0.05, 0.53)
        tone(540, 230, 0.065, 0.37)
        break
      case 'signal':
        tone(987, 979, 0.18, 0.22)
        break
      case 'spill':
        noise(1700, 620, 0.31, 0.48)
        for (let i = 0; i < 4; i++)
          tone(330 + i * 119, 1250 + i * 140, 0.096, 0.135, i * 0.037)
        break
      case 'brakes':
        noise(4760, 880, 0.73, 0.41)
        tone(940, 170, 0.59, 0.14)
        break
      case 'ignition':
        noise(130, 300, 0.87, 0.84)
        tone(54, 160, 0.85, 0.32, 0, 'triangle')
        break
      case 'thud':
      case 'bump':
      case 'soft':
        tone(147, 37, 0.23, 0.79)
        noise(519, 178, 0.33, 0.78)
        noise(1300, 301, 0.22, 0.5, 0.088)
        break
      case 'loss':
        tone(267, 65, 0.44, 0.38, 0, 'triangle')
        noise(972, 185, 0.43, 0.82, 0.081)
        break
      case 'drop':
      case 'ink':
      case 'brush':
        noise(event === 'drop' ? 1443 : 4809, 350, 0.63, 0.58)
        break
      case 'stone':
        noise(1450, 480, 0.22, 0.77)
        tone(280, 127, 0.17, 0.45)
        tone(1467, 1312, 0.21, 0.21)
        break
      case 'break':
      case 'crack':
        noise(3898, 1329, 0.18, 0.69)
        tone(143, 68, 0.18, 0.46)
        for (let i = 0; i < (event === 'crack' ? 4 : 17); i++) {
          const f = 1100 + ((i * 971) % 3261)
          tone(f, f * 0.93, 0.28, 0.115, i ** 1.65 * 0.006)
        }
        break
      case 'bell':
      case 'clear':
        for (const [i, ratio] of [1, 2.43, 3.59, 5.07].entries()) {
          const hz = (event === 'bell' ? 813 : 695) * ratio
          tone(hz, hz * 0.997, 0.85 - i * 0.12, 0.27 / (1 + i))
        }
        break
      case 'rail':
        noise(204, 93, 0.21, 0.62)
        noise(395, 117, 0.17, 0.49, 0.067)
        break
      case 'motor':
        tone(72, 78, 0.25, 0.11, 0, 'triangle')
        noise(232, 83, 0.21, 0.34)
        break
    }
  }
}
export function createAudio(speaker) {
  let ctx, bus, emit
  function arm() {
    if (!window.AudioContext) return
    const enabled = speaker.getAttribute('aria-pressed') === 'true'
    try {
      if (!ctx && enabled) {
        ctx = new AudioContext()
        bus = ctx.createGain()
        bus.connect(ctx.destination)
        emit = synthesizer(ctx, bus)
      }
      if (!bus) return
      bus.gain.value = Number(enabled)
      if (enabled && ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch {
      emit = null
    }
  }
  return {
    arm,
    effect(...args) {
      if (bus?.gain.value) emit?.(...args)
    },
  }
}
