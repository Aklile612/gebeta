<script setup>
const gql = useGraphql()
const loading = ref(true)
const errorMessage = ref('')
const users = ref([])
const q = ref('')

const QUERY = `
  query AllCooks {
    users(order_by: {recipes_aggregate: {count: desc}}) {
      id
      full_name
      recipes_aggregate { aggregate { count } }
    }
  }
`

const shown = computed(() => {
  const t = q.value.trim().toLowerCase()
  return t ? users.value.filter(u => (u.full_name || '').toLowerCase().includes(t)) : users.value
})
const count = u => u.recipes_aggregate?.aggregate?.count || 0

onMounted(async () => {
  try {
    const data = await gql(QUERY)
    users.value = data?.users || []
  } catch (err) {
    errorMessage.value = err?.message || 'Could not load cooks.'
  } finally {
    loading.value = false
  }
})

useHead({ title: 'Cooks | Gebeta' })
</script>

<template>
  <div class="page">
    <div class="g-wrap">
      <header class="top">
        <h1>Cooks</h1>
        <p class="g-script">the people behind the plates</p>
        <p class="sub">The people who put their recipes on the table. Open a cook to see everything they've shared.</p>
      </header>

      <div class="search">
        <IconSearch class="w-5 h-5 icon" aria-hidden="true" />
        <label for="cook-search" class="sr-only">Find a cook</label>
        <input id="cook-search" v-model="q" type="search" placeholder="Find a cook by name" autocomplete="off" />
      </div>

      <div v-if="loading" class="cooks-grid" aria-busy="true">
        <div v-for="i in 6" :key="i" class="cook ghost" />
      </div>
      <p v-else-if="errorMessage" class="note">Cooks didn't load ({{ errorMessage }}). Refresh the page to try again.</p>
      <p v-else-if="!shown.length" class="note">
        {{ users.length ? 'No cook by that name.' : 'No cooks yet.' }}
      </p>

      <ul v-else class="cooks-grid">
        <li v-for="u in shown" :key="u.id">
          <NuxtLink :to="`/creators/${u.id}`" class="cook">
            <CookAvatar :name="u.full_name" :seed="u.id" size="3.5rem" />
            <span class="who">
              <span class="name">{{ u.full_name || 'Home cook' }}</span>
              <span class="count">{{ count(u) }} {{ count(u) === 1 ? 'recipe' : 'recipes' }}</span>
            </span>
            <IconArrowUpRight class="w-5 h-5 go" aria-hidden="true" />
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 8rem 0 7rem; }
h1 { font-size: clamp(3rem, 8vw, 6rem); line-height: 0.95; }
.top .g-script { margin-top: 0.4rem; }
.top .sub { margin-top: 1rem; max-width: 34rem; color: rgba(0, 0, 0, 0.75); font-size: 1.1rem; }
.search {
  position: relative;
  max-width: 30rem;
  margin: 2rem 0 2.5rem;
}
.search .icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: rgba(0, 0, 0, 0.55); }
.search input {
  width: 100%;
  padding: 0.85rem 1rem 0.85rem 2.8rem;
  border-radius: 999px;
  background: var(--color-card);
  border: 1.5px solid rgba(0, 0, 0, 0.15);
  outline: none;
}
.search input:focus { border-color: var(--color-ink); }
.cooks-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}
.cook {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 1.25rem;
  border-radius: var(--radius-card);
  background: var(--color-card);
  box-shadow: var(--shadow-card);
  min-height: 5.8rem;
  transition: transform 0.3s cubic-bezier(0.2, 0.7, 0.1, 1);
}
.cook:hover { transform: translateY(-3px); }
.who { display: grid; flex: 1; min-width: 0; }
.name { font-family: var(--font-display); font-size: 1.7rem; letter-spacing: 0.04em; text-transform: uppercase; color: var(--color-indigo); line-height: 1.05; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.count { font-family: var(--font-label); font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.18em; color: var(--color-muted); }
.go { color: var(--color-indigo); }
.cook:hover .go { color: var(--color-orange); }
.ghost { box-shadow: none; background: rgba(0, 0, 0, 0.05); animation: pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.5; } }
.note { padding: 2rem 0; color: rgba(0, 0, 0, 0.75); }
@media (max-width: 900px) { .cooks-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .page { padding-top: 6.5rem; } .cooks-grid { grid-template-columns: 1fr; } }
</style>
