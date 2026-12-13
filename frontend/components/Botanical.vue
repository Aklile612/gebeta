<script setup>
// Engraving-style line drawings: outlines only, one stroke weight, no fills.
// Drawn from code so they stay crisp at any size.
const props = defineProps({
  kind: { type: String, default: 'basil' }, // basil | tomato | garlic | olive | wheat
})

const f = n => +n.toFixed(1)
const at = (x, y, a) => `translate(${f(x)} ${f(y)}) rotate(${f(a)})`

// a leaf lying along +x: outline, midrib and paired veins
function leaf(x, y, a, len, w, veins = 3) {
  const t = at(x, y, a)
  const out = [
    { d: `M0 0 Q${f(len * 0.42)} ${f(-w)} ${f(len)} 0 Q${f(len * 0.42)} ${f(w)} 0 0`, t },
    { d: `M0 0 Q${f(len * 0.5)} ${f(-w * 0.1)} ${f(len * 0.95)} 0`, t },
  ]
  for (let i = 1; i <= veins; i++) {
    const s = (i / (veins + 1)) * 0.8
    const x0 = len * s
    const reach = w * 0.62 * (1 - s * 0.55)
    out.push({ d: `M${f(x0)} 0 Q${f(x0 + len * 0.08)} ${f(-reach * 0.7)} ${f(x0 + len * 0.18)} ${f(-reach)}`, t })
    out.push({ d: `M${f(x0)} 0 Q${f(x0 + len * 0.08)} ${f(reach * 0.7)} ${f(x0 + len * 0.18)} ${f(reach)}`, t })
  }
  return out
}

function arc(cx, cy, r, a0, a1) {
  const p = a => [cx + Math.cos((a * Math.PI) / 180) * r, cy + Math.sin((a * Math.PI) / 180) * r]
  const [x0, y0] = p(a0), [x1, y1] = p(a1)
  return `M${f(x0)} ${f(y0)} A${f(r)} ${f(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}`
}

function ellipse(cx, cy, rx, ry, a = 0) {
  return { d: `M${-rx} 0 a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`, t: at(cx, cy, a) }
}

// lobed fruit outline with hatching on the shadow side
function tomato(cx, cy, r) {
  const pts = []
  for (let i = 0; i <= 72; i++) {
    const th = (i / 72) * Math.PI * 2
    const rr = r * (1 + 0.035 * Math.sin(th * 5) - 0.06 * Math.max(0, -Math.sin(th)))
    pts.push(`${f(cx + Math.cos(th) * rr * 1.06)} ${f(cy + Math.sin(th) * rr)}`)
  }
  const out = [{ d: 'M' + pts.join(' L') + ' Z' }]
  for (const k of [0.84, 0.7, 0.56]) out.push({ d: arc(cx, cy, r * k, 15, 115 - (1 - k) * 60) })
  out.push({ d: arc(cx - r * 0.3, cy - r * 0.32, r * 0.22, 190, 260) })
  for (const a of [-12, 28, 152, 192, 80]) out.push(...leaf(cx, cy - r * 0.86, a, r * 0.46, r * 0.11, 0))
  return out
}

function bezier(p0, p1, p2, p3, t) {
  const u = 1 - t
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0]
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0])
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1])
  return { x, y, a: (Math.atan2(dy, dx) * 180) / Math.PI }
}

const drawings = {
  basil: () => {
    const out = [{ d: 'M100 300 C97 240 104 170 100 40' }, { d: 'M101 205 C118 190 128 172 134 150' }]
    ;[[250, 74, -152, -28], [192, 64, -160, -20], [138, 52, -148, -34], [88, 40, -138, -42]].forEach(([y, len, l, r]) => {
      out.push(...leaf(100, y, l, len, len * 0.36, 4), ...leaf(101, y, r, len, len * 0.36, 4))
    })
    out.push(...leaf(134, 150, -60, 34, 12, 2), ...leaf(134, 150, -10, 30, 11, 2))
    out.push(...leaf(100, 42, -112, 28, 10, 1), ...leaf(100, 42, -68, 28, 10, 1), ...leaf(100, 40, -90, 20, 7, 0))
    return { box: '0 0 200 310', paths: out }
  },
  tomato: () => {
    const out = [{ d: 'M10 26 C70 40 140 18 230 44' }, { d: 'M196 34 C214 18 226 12 236 14' }]
    ;[[46, 116, 34, 32], [128, 132, 40, 30], [210, 110, 30, 40]].forEach(([x, y, r, sy]) => {
      out.push({ d: `M${x} ${sy} C${x + 4} ${(sy + y - r) / 2} ${x - 2} ${y - r - 6} ${x} ${y - r * 0.86}` })
      out.push(...tomato(x, y, r))
    })
    out.push(...leaf(30, 30, 150, 34, 11, 2), ...leaf(170, 30, -40, 30, 10, 2))
    return { box: '0 0 250 190', paths: out }
  },
  garlic: () => ({
    box: '0 0 220 230',
    paths: [
      { d: 'M100 34 C108 62 150 72 158 116 C166 160 135 186 100 186 C65 186 34 160 42 116 C50 72 92 62 100 34 Z' },
      { d: 'M100 44 C120 82 130 140 112 185' }, { d: 'M100 44 C80 82 70 140 88 185' },
      { d: 'M100 40 C140 82 158 130 140 176' }, { d: 'M100 40 C60 82 42 130 60 176' },
      { d: 'M95 34 C93 22 97 12 103 4' }, { d: 'M104 34 C104 24 107 15 113 9' },
      { d: 'M90 186 q-7 10 -3 20' }, { d: 'M99 187 q2 11 -2 22' }, { d: 'M108 186 q7 9 4 18' }, { d: 'M84 184 q-10 6 -12 14' },
      { d: 'M170 222 C150 220 146 196 160 180 C166 172 170 166 172 160 C176 170 186 182 188 196 C190 212 184 222 170 222 Z' },
      { d: 'M172 164 C168 182 166 202 172 220' },
      { d: arc(70, 120, 22, 200, 250) },
    ],
  }),
  olive: () => {
    const P = [[14, 262], [70, 212], [150, 130], [246, 34]]
    const out = [{ d: `M${P[0].join(' ')} C${P[1].join(' ')} ${P[2].join(' ')} ${P[3].join(' ')}` }]
    ;[0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.95].forEach((t, i) => {
      const b = bezier(...P, t)
      const side = i % 2 ? 1 : -1
      out.push(...leaf(b.x, b.y, b.a + side * 38, 62 - i * 3, 9, 0))
    })
    ;[[0.3, 1], [0.55, -1], [0.66, 1]].forEach(([t, side]) => {
      const b = bezier(...P, t)
      const ox = b.x + side * 22, oy = b.y + 26
      out.push({ d: `M${f(b.x)} ${f(b.y)} Q${f(b.x + side * 8)} ${f(b.y + 12)} ${f(ox)} ${f(oy - 14)}` })
      out.push(ellipse(ox, oy, 11, 15, side * 20))
      out.push({ d: arc(ox - 4, oy - 5, 5, 190, 260) })
    })
    return { box: '0 0 260 290', paths: out }
  },
  wheat: () => {
    const out = [{ d: 'M60 318 C57 250 63 180 60 92' }]
    ;[176, 156, 136, 116, 96, 76].forEach((y, i) => {
      const len = 26 - i * 1.2
      for (const a of [-62, -118]) {
        out.push(...leaf(60, y, a, len, 8, 0))
        const r = (a * Math.PI) / 180
        const tx = 60 + Math.cos(r) * len, ty = y + Math.sin(r) * len
        out.push({ d: `M${f(tx)} ${f(ty)} L${f(tx + Math.cos(r) * 30)} ${f(ty + Math.sin(r) * 30 - 8)}` })
      }
    })
    out.push(...leaf(60, 64, -90, 24, 7, 0), { d: 'M60 40 L60 4' })
    out.push(...leaf(59, 262, -64, 96, 9, 0), ...leaf(61, 226, -122, 80, 8, 0))
    return { box: '0 0 120 320', paths: out }
  },
}

const drawing = computed(() => (drawings[props.kind] || drawings.basil)())
</script>

<template>
  <svg
    class="botanical"
    :viewBox="drawing.box"
    fill="none"
    stroke="currentColor"
    stroke-width="1.3"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="(p, i) in drawing.paths" :key="i" :d="p.d" :transform="p.t" vector-effect="non-scaling-stroke" />
  </svg>
</template>

<style scoped>
.botanical { display: block; overflow: visible; pointer-events: none; }
</style>
