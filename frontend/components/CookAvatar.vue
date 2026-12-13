<script setup>
const props = defineProps({
  name: { type: String, default: '' },
  seed: { type: [String, Number], default: '' },
  size: { type: String, default: '4rem' },
})
const palettes = [
  ['#ffc400', '#234386'],
  ['#a2d3a6', '#234386'],
  ['#d2b68c', '#234386'],
  ['#234386', '#ffffff'],
]
const colors = computed(() => {
  const s = String(props.seed || props.name)
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return palettes[h % palettes.length]
})
const initials = computed(() =>
  (props.name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join(''))
</script>

<template>
  <span
    class="cook-avatar"
    aria-hidden="true"
    :style="{ background: colors[0], color: colors[1], width: size, height: size, fontSize: `calc(${size} * 0.46)` }"
  >{{ initials }}</span>
</template>

<style scoped>
.cook-avatar {
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-family: var(--font-display);
  font-weight: 400;
  font-synthesis: none;
  letter-spacing: 0.04em;
  line-height: 1;
  padding-top: 0.08em;
  flex-shrink: 0;
}
</style>
