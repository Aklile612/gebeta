<script setup>
const gql = useGraphql()
const loading = ref(true)
const errorMessage = ref('')
const recipes = ref([])

const QUERY = `
  query LatestRecipes {
    recipes(order_by: {created_at: desc}, limit: 5) {
      id
      title
      description
      cook_time_minutes
      prep_time_minutes
      featured_image
      is_paid
      price
      recipe_ratings_aggregate { aggregate { avg { rating } } }
      user { full_name }
    }
  }
`

onMounted(async () => {
  try {
    const data = await gql(QUERY)
    recipes.value = data?.recipes || []
  } catch (err) {
    errorMessage.value = err?.message || 'Could not load recipes.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="fresh" aria-labelledby="fresh-title">
    <Wave color="var(--color-orange)" />
    <div class="band">
      <Blob class="blob" :shape="2" color="var(--color-honey)" />
      <Botanical kind="tomato" class="art" />
      <div class="g-wrap inner">
        <div class="head">
          <div>
            <h2 id="fresh-title">Just shared</h2>
            <p class="g-script">still warm from someone's kitchen</p>
          </div>
          <NuxtLink to="/recipes" class="g-btn g-btn-primary">See all recipes</NuxtLink>
        </div>

        <div v-if="loading" class="fresh-grid" aria-busy="true">
          <div v-for="i in 5" :key="i" class="ghost" :class="{ lead: i === 1 }">
            <div class="ghost-photo" />
            <div class="ghost-line" />
            <div class="ghost-line short" />
          </div>
        </div>

        <p v-else-if="errorMessage" class="note">
          Recipes didn't load ({{ errorMessage }}). Refresh the page to try again.
        </p>

        <p v-else-if="!recipes.length" class="note">
          No recipes yet. <NuxtLink to="/addRecipe" class="underline">Share the first one.</NuxtLink>
        </p>

        <div v-else class="fresh-grid">
          <RecipeCard
            v-for="(r, i) in recipes"
            :key="r.id"
            :recipe="r"
            :size="i === 0 ? 'lg' : 'md'"
            :class="{ lead: i === 0 }"
          />
        </div>
      </div>
    </div>
    <Wave color="var(--color-orange)" flip :variant="1" />
  </section>
</template>

<style scoped>
.band {
  position: relative;
  overflow: hidden;
  background: var(--color-orange);
  padding: 2.5rem 0 4.5rem;
}
.inner { position: relative; }
.blob {
  position: absolute;
  width: 520px;
  left: -180px;
  top: 30%;
  transform: rotate(30deg);
}
.art {
  position: absolute;
  width: 300px;
  left: 44%;
  top: -24px;
  color: var(--color-indigo);
  transform: rotate(8deg);
}
.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: 3rem;
}
h2 { font-size: clamp(3rem, 6vw, 5.4rem); }
.head .g-script { margin-top: 0.5rem; }

/* newest recipe gets half the row; the next four sit in a 2x2 beside it */
.fresh-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 1.75rem;
  align-items: stretch;
}
.fresh-grid > * { min-width: 0; }
.fresh-grid > .lead { grid-row: span 2; }
.fresh-grid > .lead :deep(.photo) { flex: 1; aspect-ratio: auto; min-height: 320px; }
.fresh-grid > .lead :deep(.body) { flex: none; }

.note {
  padding: 3rem 0;
  font-size: 1.1rem;
  color: var(--color-indigo);
}

.ghost { padding: 0.75rem; border-radius: var(--radius-card); background: #fff; }
.ghost-photo { aspect-ratio: 4 / 3; border-radius: 4px; background: var(--color-paper); }
.ghost-line { height: 1.1rem; margin-top: 1rem; border-radius: 6px; background: var(--color-paper); width: 80%; }
.ghost-line.short { width: 45%; height: 0.8rem; }
.ghost > * { animation: pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.5; } }
@media (prefers-reduced-motion: reduce) { .ghost > * { animation: none; } }

@media (max-width: 960px) {
  .fresh-grid { grid-template-columns: 1fr 1fr; }
  .fresh-grid > .lead { grid-column: 1 / -1; grid-row: auto; }
  .fresh-grid > .lead :deep(.photo) { flex: none; aspect-ratio: 4 / 3; }
  .art { width: 200px; left: auto; right: -60px; top: -40px; }
}
@media (max-width: 560px) {
  .head { flex-direction: column; align-items: flex-start; }
  .fresh-grid { grid-template-columns: 1fr; }
}
</style>
