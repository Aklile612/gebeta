<script setup>
// Dev-only preview of the decorative pieces.
if (!import.meta.dev) throw createError({ statusCode: 404 })
definePageMeta({ layout: false })
const kinds = ['basil', 'tomato', 'garlic', 'olive', 'wheat']
</script>

<template>
  <div style="background: var(--color-paper); min-height: 100vh; padding: 40px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 40px; color: var(--color-indigo)">
    <div v-for="k in kinds" :key="k" style="height: 300px"><Botanical :kind="k" style="width: 100%; height: 100%" /></div>
    <Blob v-for="i in 4" :key="'b' + i" :shape="i - 1" :color="['var(--color-honey)', 'var(--color-sage)', 'var(--color-orange)', 'var(--color-sand)'][i - 1]" style="width: 200px" />
  </div>
</template>
