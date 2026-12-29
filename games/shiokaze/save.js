import { GIFEncoder, quantize, applyPalette } from '../vendor/gifenc.js'
import { renderer } from './view.js'
import { pen, ink, gold, white } from './art.js'
import { rivals, names } from './league.js'
import { swingTime, impactStop, travelTime } from './match.js'

export function download(blob, name) {
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

export function highlight(log) {
  function value({ hit: h }) {
    const rank = { hr: 4, fair: 3, foul: 2, miss: 1, take: 0 }[h.result]
    return rank * 400 + h.distance
  }
  return log.reduce((best, row) => (!best || value(row) >= value(best) ? row : best), null)
}

// A replay has no live clock or scoring path. It can be generated while a
// new series is already in progress without touching the player's save.
export function replay(entry) {
  const { hit: last, pitch, aim, round, gain, levels, trail } = entry
  const missed = last.result === 'miss' || last.result === 'take'
  const atSwing = pitch.duration + (last.delta ?? pitch.ability.time)
  const impact = atSwing + (last.result === 'take' ? 0 : swingTime)
  const travel = impact + (missed ? 0 : impactStop)
  const reaction = travel + (missed ? 0 : travelTime(last))
  function frame(clock) {
    const [phase, start] =
      clock < 0
        ? ['windup', -pitch.windup]
        : clock < atSwing
          ? ['pitch', 0]
          : clock < impact
            ? ['swing', atSwing]
            : clock < travel
              ? ['impact', impact]
              : clock < reaction
                ? ['travel', travel]
                : ['reaction', reaction]
    let point = aim
    if (clock < atSwing)
      for (const sample of trail) {
        if (sample.time > clock) break
        point = sample.point
      }
    return {
      clock: clock + pitch.windup,
      atSwing: atSwing + pitch.windup,
      phase,
      elapsed: clock - start,
      profile: { levels, round },
      pitch,
      aim: point,
      last,
      missed,
      gain,
    }
  }
  return { frame, atSwing, impact, reaction }
}

const width = 576,
  height = 366
export async function saveGif(match, progress) {
  const choice = highlight(match.log)
  if (!choice) return
  const { frame, impact, reaction } = replay(choice)
  const surface = document.createElement('canvas')
  surface.width = width
  surface.height = 324
  const draw = renderer(surface)
  const card = document.createElement('canvas')
  card.width = width
  card.height = height
  const c = card.getContext('2d', { willReadFrequently: true })
  const p = pen(c)
  const { pitch, number, hit } = choice
  const r = rivals[pitch.id]
  const title = r.name + 'の' + names[pitch.kind] + '　' + number + '球目'
  function scene(time) {
    draw(frame(time))
    p.box(0, 0, width, 42, ink)
    p.text('潮風ホームラン', 14, 20, 21, gold, 'dela', 216, 'left')
    p.text(title, width - 14, 21, 15, white, 'jp', 330, 'right')
    c.drawImage(surface, 0, 42)
    return c.getImageData(0, 0, width, height).data
  }
  // Include the impact flash and the score lettering in the palette too.
  const swatches = new Uint8ClampedArray(width * height * 4 * 3)
  ;[-200, impact + 15, reaction + 300].forEach((t, i) =>
    swatches.set(scene(t), i * width * height * 4),
  )
  const palette = quantize(swatches, 256, { format: 'rgb444' })
  const gif = GIFEncoder()
  let i = 0
  for (let ms = -310; ms <= reaction + 490; ms += 60) {
    const data = scene(ms)
    const pixels = applyPalette(data, palette, 'rgb444')
    gif.writeFrame(pixels, width, height, {
      palette: i ? undefined : palette,
      delay: ms > reaction + 430 ? 950 : 60,
    })
    if (++i % 4 === 0) {
      progress(Math.min(99, Math.round(((ms + 310) / (reaction + 800)) * 100)))
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
  }
  gif.finish()
  const tag =
    hit.result === 'hr' || hit.result === 'fair'
      ? hit.distance + 'm'
      : hit.result === 'foul'
        ? 'ファウル'
        : hit.result === 'take'
          ? '見送り'
          : '空振り'
  download(
    new Blob([gif.bytesView()], { type: 'image/gif' }),
    '潮風ホームラン-' + r.name + '-' + tag + '.gif',
  )
}
