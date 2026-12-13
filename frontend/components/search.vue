<script setup>
const router = useRouter()
const q = ref('')
const tiles = [
  { label: 'Pasta', q: 'pasta', img: '/photos/hero.jpg' },
  { label: 'Salads', q: 'salad', img: '/photos/vegs.jpg' },
  { label: 'Fish', q: 'fish', img: '/photos/footer.jpg' },
  { label: 'Veggie plates', q: 'vegetable', img: '/photos/hero2.jpg' },
  { label: 'Cakes', q: 'cake', img: '/photos/cake1.jpg' },
]

function go(term = q.value) {
  const t = term.trim()
  router.push(t ? { path: '/recipes', query: { q: t } } : '/recipes')
}
</script>

<template>
  <section class="cravings" aria-labelledby="cravings-title">
    <Botanical kind="olive" class="art" />
    <div class="g-wrap">
      <div class="head">
        <div>
          <h2 id="cravings-title">What are you in the mood for?</h2>
          <p class="g-script">pick a plate, or type what's in the fridge</p>
        </div>
        <form role="search" class="field" @submit.prevent="go()">
          <IconSearch class="w-5 h-5 icon" aria-hidden="true" />
          <label for="home-search" class="sr-only">Search recipes</label>
          <input id="home-search" v-model="q" type="search" placeholder="Search a dish or ingredient" autocomplete="off" />
          <button type="submit" class="g-btn g-btn-primary">Search</button>
        </form>
      </div>

      <ul class="tiles">
        <li v-for="t in tiles" :key="t.q">
          <NuxtLink :to="{ path: '/recipes', query: { q: t.q } }" class="tile">
            <Tilt class="tile-photo" :max="10">
              <img :src="t.img" alt="" loading="lazy" />
            </Tilt>
            <span class="tile-label">{{ t.label }}</span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.cravings { position: relative; padding: 7rem 0 6rem; overflow: hidden; }
.art {
  position: absolute;
  width: 260px;
  right: -70px;
  top: 2rem;
  color: var(--color-indigo);
  transform: rotate(-6deg);
  opacity: 0.85;
}
.head {
  position: relative;
  display: grid;
  grid-template-columns: 1fr minmax(18rem, 30rem);
  align-items: end;
  gap: 2rem;
  margin-bottom: 3rem;
}
h2 { font-size: clamp(3rem, 6vw, 5.4rem); max-width: 11ch; }
.head .g-script { margin-top: 0.6rem; }
.field {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.35rem 0.35rem 3rem;
  border-radius: var(--radius-btn);
  background: #fff;
  border: 1px solid #d9cfbf;
}
.field:focus-within { border-color: var(--color-indigo); box-shadow: 0 0 0 3px rgba(35, 67, 134, 0.15); }
.icon { position: absolute; left: 1.15rem; color: var(--color-indigo); }
input { flex: 1; min-width: 0; background: transparent; font-size: 1rem; padding: 0.5rem 0; outline: none; }
input::placeholder { color: rgba(0, 0, 0, 0.42); }
.field .g-btn { min-height: 2.9rem; padding: 0 1.5rem; }

.tiles {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 1.25rem;
}
.tile {
  display: block;
  padding: 0.5rem 0.5rem 0.9rem;
  border-radius: var(--radius-card);
  background: #fff;
  box-shadow: var(--shadow-card);
  transition: transform 0.3s cubic-bezier(0.2, 0.7, 0.1, 1);
}
.tiles li:nth-child(odd) .tile { transform: rotate(-1.5deg); }
.tiles li:nth-child(even) .tile { transform: rotate(1.5deg) translateY(10px); }
.tiles li .tile:hover { transform: rotate(0) translateY(-6px); }
.tile-photo {
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
}
.tile-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.05);
}
.tile-label {
  display: block;
  margin-top: 0.8rem;
  text-align: center;
  font-family: var(--font-display);
  font-size: 1.6rem;
  letter-spacing: 0.05em;
  line-height: 1;
  text-transform: uppercase;
  color: var(--color-indigo);
}
@media (max-width: 960px) {
  .head { grid-template-columns: 1fr; }
  .tiles { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 560px) {
  .cravings { padding: 4.5rem 0 3rem; }
  .art { width: 160px; right: -60px; top: 1rem; opacity: 0.5; }
  .tiles {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: 44%;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding: 0.5rem 0.25rem 1.5rem;
  }
  .tiles li { scroll-snap-align: start; }
  .field .g-btn { padding: 0 1rem; }
}
@media (prefers-reduced-motion: reduce) {
  .tiles li .tile, .tiles li .tile:hover { transform: none; }
}
</style>
