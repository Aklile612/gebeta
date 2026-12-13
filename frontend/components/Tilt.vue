<script setup>
// Wraps content in a card that leans toward the pointer in 3D, with a soft
// highlight that follows it. Does nothing for touch or reduced motion.
const props = defineProps({
  max: { type: Number, default: 7 },     // degrees
  as: { type: String, default: 'div' },
})
const el = ref(null)
let enabled = false

onMounted(() => {
  enabled = window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

function move(ev) {
  if (!enabled || !el.value) return
  const r = el.value.getBoundingClientRect()
  const x = (ev.clientX - r.left) / r.width
  const y = (ev.clientY - r.top) / r.height
  el.value.style.setProperty('--rx', `${((0.5 - y) * props.max).toFixed(2)}deg`)
  el.value.style.setProperty('--ry', `${((x - 0.5) * props.max).toFixed(2)}deg`)
  el.value.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
  el.value.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
  el.value.classList.add('on')
}
function leave() {
  if (!el.value) return
  el.value.style.setProperty('--rx', '0deg')
  el.value.style.setProperty('--ry', '0deg')
  el.value.classList.remove('on')
}
</script>

<template>
  <component :is="as" ref="el" class="tilt" @pointermove="move" @pointerleave="leave">
    <slot />
    <span class="glare" aria-hidden="true" />
  </component>
</template>

<style scoped>
.tilt {
  --rx: 0deg;
  --ry: 0deg;
  --gx: 50%;
  --gy: 50%;
  position: relative;
  transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));
  transform-style: preserve-3d;
  transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.1, 1);
  will-change: transform;
}
.tilt.on { transition: transform 0.12s linear; }
.glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.35), transparent 55%);
  opacity: 0;
  transition: opacity 0.3s;
  mix-blend-mode: soft-light;
}
.tilt.on .glare { opacity: 1; }
</style>
