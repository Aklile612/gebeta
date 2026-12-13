<script setup>
// A hand-painted looking edge between two bands. The fill is the colour
// of the band it belongs to; `flip` puts it on the bottom edge.
const props = defineProps({
  color: { type: String, required: true },
  flip: { type: Boolean, default: false },
  variant: { type: Number, default: 0 },
})
const paths = [
  'M0,70 C180,118 340,8 560,34 C760,58 880,112 1080,82 C1240,58 1340,18 1440,40 L1440,120 L0,120 Z',
  'M0,46 C160,10 330,24 470,62 C640,108 820,112 990,70 C1150,30 1290,40 1440,78 L1440,120 L0,120 Z',
]
</script>

<template>
  <svg
    class="wave"
    :class="{ flip: props.flip }"
    viewBox="0 0 1440 120"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="paths[props.variant % paths.length]" :fill="props.color" />
  </svg>
</template>

<style scoped>
.wave {
  display: block;
  width: 100%;
  height: clamp(48px, 8vw, 120px);
  margin-bottom: -1px;
}
.wave.flip { transform: rotate(180deg); margin: -1px 0 0; }
</style>
