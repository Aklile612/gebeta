<script setup>
// Cooks with the most shared recipes. Used on the home page.
const gql = useGraphql()
const cooks = ref([])
const loading = ref(true)

const QUERY = `
  query TopCooks {
    users(order_by: {recipes_aggregate: {count: desc}}, limit: 4) {
      id
      full_name
      recipes_aggregate { aggregate { count } }
    }
  }
`

onMounted(async () => {
  try {
    const data = await gql(QUERY)
    cooks.value = (data?.users || []).filter(u => u.recipes_aggregate?.aggregate?.count > 0)
  } catch {
    cooks.value = []
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section v-if="loading || cooks.length" class="cooks" aria-labelledby="cooks-title">
    <div class="g-wrap">
      <div class="head">
        <div>
          <h2 id="cooks-title">The cooks behind the recipes</h2>
          <p class="g-script">say thanks, or ask them a question</p>
        </div>
        <NuxtLink to="/creators" class="g-btn g-btn-ghost">All cooks <IconArrowRight class="w-4 h-4" /></NuxtLink>
      </div>
      <ol class="cook-list">
        <li v-for="c in cooks" :key="c.id">
          <NuxtLink :to="`/creators/${c.id}`" class="cook">
            <CookAvatar :name="c.full_name" :seed="c.id" size="4.5rem" />
            <span class="name">{{ c.full_name || 'Home cook' }}</span>
            <span class="g-caps count">
              {{ c.recipes_aggregate.aggregate.count }}
              {{ c.recipes_aggregate.aggregate.count === 1 ? 'recipe' : 'recipes' }}
            </span>
          </NuxtLink>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.cooks { padding: 6rem 0 4rem; }
.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: 3rem;
}
h2 { font-size: clamp(3rem, 6vw, 5.4rem); max-width: 16ch; }
.head .g-script { margin-top: 0.5rem; }
.cook-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
}
.cook {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 0.35rem;
  padding: 2rem 1.25rem 1.75rem;
  border-radius: var(--radius-card);
  background: #fff;
  box-shadow: var(--shadow-card);
  transition: transform 0.3s cubic-bezier(0.2, 0.7, 0.1, 1);
}
.cook:hover { transform: translateY(-4px); }
.name {
  margin-top: 1rem;
  font-family: var(--font-display);
  font-size: 1.9rem;
  letter-spacing: 0.04em;
  line-height: 0.95;
  text-transform: uppercase;
  color: var(--color-indigo);
}
.count { color: var(--color-muted); font-size: 0.68rem; }
@media (max-width: 900px) { .cook-list { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 560px) { .head { flex-direction: column; align-items: flex-start; } }
@media (prefers-reduced-motion: reduce) { .cook:hover { transform: none; } }
</style>
