<script setup>
defineProps({ light: { type: Boolean, default: false } })
</script>

<template>
  <span class="logo" :class="{ light }">
    <svg class="mark" viewBox="0 0 44 44" aria-hidden="true">
      <!-- a twirl of pasta in a bowl, drawn like the botanicals -->
      <circle cx="22" cy="22" r="21" class="disc" />
      <path d="M8.5 23.5h27a13.5 12 0 0 1-27 0Z" class="bowl" />
      <path d="M22 21.2c-4.6 0-6-2.9-6-4.9 0-2.9 2.4-4.8 5.4-4.8 3.3 0 5.3 2.2 5.3 4.6 0 2-1.4 3.3-3.3 3.3-1.8 0-2.9-1.1-2.9-2.5 0-1.2.9-2.1 2.1-2.1" class="twirl" />
    </svg>
    <span class="word">Gebeta</span>
  </span>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 0.6rem; color: var(--color-indigo); }
.mark { width: 2.6rem; height: 2.6rem; }
.disc { fill: var(--color-honey); }
.bowl { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; }
.twirl { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; }
.word {
  font-family: var(--font-display);
  font-size: 2rem;
  letter-spacing: 0.06em;
  line-height: 1;
  text-transform: uppercase;
  padding-top: 0.15em;
}
.light { color: #fff; }
</style>
