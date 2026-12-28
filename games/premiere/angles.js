// Native trigonometry may differ by one bit between JS engines. On a stack
// of touching rigid bodies that is enough to change which boxes fall off.
// Reduce to [-pi/4, pi/4], then use the same polynomial on every platform.
// Only the simulation needs this. The renderer keeps native trigonometry.
function component(angle, axis) {
  const quadrant = Math.round(angle / (Math.PI / 2))
  const r = angle - quadrant * (Math.PI / 2)
  const x = -r * r
  const phase = (quadrant + axis) & 3
  // Taylor factors evaluated inside-out in double precision.
  let value
  if (phase & 1) {
    value =
      1 +
      (x / 2) *
        (1 +
          (x / 12) *
            (1 +
              (x / 30) *
                (1 +
                  (x / 56) *
                    (1 + (x / 90) * (1 + (x / 132) * (1 + (x / 182) * (1 + x / 240)))))))
  } else {
    value =
      r *
      (1 +
        (x / 6) *
          (1 +
            (x / 20) *
              (1 +
                (x / 42) *
                  (1 +
                    (x / 72) *
                      (1 +
                        (x / 110) * (1 + (x / 156) * (1 + (x / 210) * (1 + x / 272))))))))
  }
  return phase < 2 ? value : -value
}
export const simSin = (angle) => component(angle, 0)
export const simCos = (angle) => component(angle, 1)
