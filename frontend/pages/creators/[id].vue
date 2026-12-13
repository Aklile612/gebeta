<script setup>
const route = useRoute()
const gql = useGraphql()
const cook = ref(null)
const loading = ref(true)
const errorMessage = ref('')

const QUERY = `
  query Cook($id: uuid!) {
    users_by_pk(id: $id) {
      id
      full_name
      recipes(order_by: {created_at: desc}) {
        id
        title
        description
        cook_time_minutes
        prep_time_minutes
        featured_image
      is_paid
      price
        recipe_ratings_aggregate { aggregate { avg { rating } } }
      }
    }
  }
`

onMounted(async () => {
  try {
    const data = await gql(QUERY, { id: route.params.id })
    if (!data?.users_by_pk) throw new Error('This cook was not found.')
    cook.value = data.users_by_pk
  } catch (err) {
    errorMessage.value = err?.message || 'Could not load this cook.'
  } finally {
    loading.value = false
  }
})

const recipes = computed(() => cook.value?.recipes || [])
useHead(() => ({ title: cook.value?.full_name ? `${cook.value.full_name} | Gebeta` : 'Cook | Gebeta' }))
</script>

<template>
  <div class="page">
    <div class="g-wrap">
      <NuxtLink to="/creators" class="back"><IconArrowLeft class="w-4 h-4" /> All cooks</NuxtLink>

      <p v-if="loading" class="note" aria-busy="true">Loading…</p>

      <div v-else-if="errorMessage" class="note">
        <h1>We couldn't open this page</h1>
        <p>{{ errorMessage }}</p>
      </div>

      <template v-else-if="cook">
        <header class="top">
          <CookAvatar :name="cook.full_name" :seed="cook.id" size="6rem" />
          <div>
            <h1>{{ cook.full_name || 'Home cook' }}</h1>
            <p>{{ recipes.length }} {{ recipes.length === 1 ? 'recipe' : 'recipes' }} shared</p>
          </div>
        </header>

        <p v-if="!recipes.length" class="note">No recipes shared yet.</p>
        <div v-else class="grid">
          <RecipeCard v-for="r in recipes" :key="r.id" :recipe="{ ...r, user: null }" />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 7rem 0 7rem; }
.back { display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 600; margin-bottom: 2rem; }
.back:hover { color: var(--color-orange); }
.top { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 3.5rem; }
h1 { font-size: clamp(2.6rem, 6vw, 4.5rem); line-height: 1; }
.top p { margin-top: 0.4rem; color: rgba(0, 0, 0, 0.7); }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3.5rem 2rem; }
.note { padding: 2rem 0; color: rgba(0, 0, 0, 0.75); }
.note h1 { font-size: 2.6rem; margin-bottom: 0.75rem; color: var(--color-ink); }
@media (max-width: 900px) { .grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .grid { grid-template-columns: 1fr; } .top { flex-direction: column; align-items: flex-start; } }
</style>
