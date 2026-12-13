<script setup>
const route = useRoute()
const router = useRouter()
const gql = useGraphql()

const loading = ref(true)
const errorMessage = ref('')
const recipes = ref([])

const QUERY = `
  query AllRecipes {
    recipes(order_by: {created_at: desc}) {
      id
      title
      description
      cook_time_minutes
      prep_time_minutes
      featured_image
      is_paid
      price
      created_at
      recipe_ratings_aggregate { aggregate { avg { rating } } }
      user { full_name }
    }
  }
`

const q = ref(String(route.query.q || ''))
const time = ref('any')
const sort = ref('new')

const timeOptions = [
  { value: 'any', label: 'Any time' },
  { value: '30', label: 'Under 30 min' },
  { value: '60', label: 'Under 1 hour' },
]
const sortOptions = [
  { value: 'new', label: 'Newest' },
  { value: 'rated', label: 'Top rated' },
  { value: 'quick', label: 'Quickest' },
]

const total = r => (Number(r.prep_time_minutes) || 0) + (Number(r.cook_time_minutes) || 0)

const shown = computed(() => {
  const term = q.value.trim().toLowerCase()
  let list = recipes.value.filter(r => {
    if (term) {
      const hay = `${r.title} ${r.description} ${r.user?.full_name || ''}`.toLowerCase()
      if (!term.split(/\s+/).every(w => hay.includes(w))) return false
    }
    if (time.value !== 'any' && total(r) > Number(time.value)) return false
    return true
  })
  if (sort.value === 'rated') list = [...list].sort((a, b) => averageRating(b) - averageRating(a))
  if (sort.value === 'quick') list = [...list].sort((a, b) => total(a) - total(b))
  return list
})

// keep ?q= in the address bar so searches can be shared and the back button works
watch(q, v => {
  router.replace({ query: { ...route.query, q: v.trim() || undefined } })
})
watch(() => route.query.q, v => { if ((v || '') !== q.value) q.value = String(v || '') })

function clearFilters() {
  q.value = ''
  time.value = 'any'
}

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

useHead({ title: 'Recipes | Gebeta' })
</script>

<template>
  <div class="page">
    <div class="g-wrap">
      <header class="top">
        <Botanical kind="wheat" class="top-art" />
        <div>
          <h1>Recipes</h1>
          <p class="g-script">everything our cooks have written down</p>
        </div>
        <p v-if="!loading && !errorMessage" class="count">
          {{ shown.length }} of {{ recipes.length }} {{ recipes.length === 1 ? 'recipe' : 'recipes' }}
        </p>
      </header>

      <div class="filters">
        <div class="search">
          <IconSearch class="w-5 h-5 icon" aria-hidden="true" />
          <label for="recipe-search" class="sr-only">Search recipes</label>
          <input id="recipe-search" v-model="q" type="search" placeholder="Search by dish, ingredient or cook" autocomplete="off" />
        </div>

        <fieldset class="chips">
          <legend class="sr-only">Total time</legend>
          <label v-for="o in timeOptions" :key="o.value" class="chip" :class="{ on: time === o.value }">
            <input v-model="time" type="radio" name="time" :value="o.value" class="sr-only" />
            {{ o.label }}
          </label>
        </fieldset>

        <label class="sort">
          <span>Sort</span>
          <select v-model="sort">
            <option v-for="o in sortOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </label>
      </div>

      <div v-if="loading" class="grid" aria-busy="true">
        <div v-for="i in 6" :key="i" class="ghost">
          <div class="ghost-photo g-photo" />
          <div class="ghost-line" />
          <div class="ghost-line short" />
        </div>
      </div>

      <div v-else-if="errorMessage" class="empty">
        <h2>Recipes didn't load</h2>
        <p>{{ errorMessage }}. Check your connection and refresh the page.</p>
      </div>

      <div v-else-if="!shown.length" class="empty">
        <h2 v-if="recipes.length">Nothing matches that yet</h2>
        <h2 v-else>No recipes yet</h2>
        <p v-if="recipes.length">Try a shorter search, or clear the filters to see everything.</p>
        <p v-else>Be the first to put one on the table.</p>
        <div class="empty-actions">
          <button v-if="recipes.length" type="button" class="g-btn g-btn-ghost" @click="clearFilters">Clear filters</button>
          <NuxtLink to="/addRecipe" class="g-btn g-btn-primary">Share a recipe</NuxtLink>
        </div>
      </div>

      <div v-else class="grid">
        <RecipeCard v-for="r in shown" :key="r.id" :recipe="r" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.top { position: relative; }
.top-art {
  position: absolute;
  width: 92px;
  right: 2%;
  top: -3.5rem;
  color: var(--color-sky);
  transform: rotate(14deg);
}
.top .g-script { margin-top: 0.4rem; }
@media (max-width: 700px) { .top-art { display: none; } }
.page { padding: 8rem 0 7rem; }
.top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
h1 { font-size: clamp(3rem, 8vw, 6rem); line-height: 0.95; }
.count { color: rgba(0, 0, 0, 0.65); }

.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin: 2rem 0 3rem;
  padding: 0.6rem;
  border-radius: var(--radius-btn);
  background: var(--color-card);
  box-shadow: var(--shadow-soft);
  border: 1px solid var(--color-line);
}
.search {
  position: relative;
  flex: 1 1 18rem;
}
.search .icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(0, 0, 0, 0.55);
}
.search input {
  width: 100%;
  padding: 0.7rem 1rem 0.7rem 2.8rem;
  border-radius: 999px;
  background: transparent;
  outline: none;
  font-size: 1.02rem;
}
.search input:focus-visible { box-shadow: inset 0 0 0 2px var(--color-indigo); }

.chips {
  display: flex;
  gap: 0.25rem;
  border: 0;
}
.chip {
  padding: 0.6rem 1rem;
  border-radius: var(--radius-tag);
  font-family: var(--font-label);
  font-weight: 500;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--color-indigo);
  cursor: pointer;
  white-space: nowrap;
}
.chip:hover { background: var(--color-paper); }
.chip.on { background: var(--color-indigo); color: #fff; }
.chip:has(input:focus-visible) { outline: 3px solid var(--color-honey); outline-offset: 2px; }

.sort {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-right: 0.6rem;
  font-size: 0.95rem;
  color: rgba(0, 0, 0, 0.65);
}
.sort select {
  padding: 0.5rem 0.6rem;
  border-radius: 10px;
  background: transparent;
  color: var(--color-ink);
  font-weight: 600;
  cursor: pointer;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3.5rem 2rem;
}

.empty {
  padding: 4rem 0;
  max-width: 34rem;
}
.empty h2 { font-size: 2.2rem; }
.empty p { margin-top: 0.75rem; color: rgba(0, 0, 0, 0.75); }
.empty-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem; }

.ghost-photo { aspect-ratio: 4 / 4.4; background: rgba(0, 0, 0, 0.07); }
.ghost-line { height: 1.1rem; margin-top: 1rem; border-radius: 6px; background: rgba(0, 0, 0, 0.07); width: 80%; }
.ghost-line.short { width: 45%; height: 0.8rem; }
.ghost > * { animation: pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.5; } }

@media (max-width: 960px) {
  .grid { grid-template-columns: repeat(2, 1fr); }
  .filters { border-radius: 26px; }
}
@media (max-width: 600px) {
  .page { padding-top: 6.5rem; }
  .grid { grid-template-columns: 1fr; }
  .chips { overflow-x: auto; max-width: 100%; min-width: 0; min-inline-size: 0; }
}
</style>
