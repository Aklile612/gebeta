<script setup>
defineProps({
  image: { type: String, required: true },
  title: { type: String, required: true },
  caption: { type: String, default: '' },
})
</script>

<template>
  <div class="shell">
    <aside class="side">
      <NuxtLink to="/" class="brand" aria-label="Gebeta home"><Logo light /></NuxtLink>
      <div class="stage" aria-hidden="true">
        <Blob class="blob" :shape="0" color="var(--color-honey)" />
        <Botanical kind="basil" class="art" />
        <div class="frame">
          <img :src="image" alt="" />
        </div>
      </div>
      <p v-if="caption" class="caption">{{ caption }}</p>
    </aside>

    <main class="main">
      <div class="box">
        <h1>{{ title }}</h1>
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  min-height: 100vh;
  min-height: 100svh;
}
.side {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 2rem clamp(1.5rem, 4vw, 3.5rem) 3rem;
  background: var(--color-indigo);
  color: #fff;
  overflow: hidden;
}
.stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
}
.blob { position: absolute; width: 118%; left: -34%; top: 2%; transform: rotate(-14deg); }
.art {
  position: absolute;
  width: 34%;
  max-width: 11rem;
  right: -8%;
  bottom: 2%;
  color: var(--color-sky);
  transform: rotate(-12deg);
}
.brand { display: flex; align-items: center; gap: 0.6rem; width: fit-content; }
.frame {
  position: relative;
  width: min(80%, 24rem);
  padding: 0.7rem;
  border-radius: var(--radius-card);
  background: #fff;
  box-shadow: var(--shadow-card);
  transform: rotate(4deg);
}
.frame img { width: 100%; aspect-ratio: 4 / 4.4; object-fit: cover; border-radius: 4px; }
.caption {
  font-family: var(--font-script);
  font-weight: 500;
  font-size: clamp(1.8rem, 2.6vw, 2.3rem);
  line-height: 1.1;
  max-width: 22rem;
  color: #ffffff;
}
.main {
  display: grid;
  place-items: center;
  padding: 3rem 1.5rem;
}
.box { width: min(26rem, 100%); }
h1 { font-size: clamp(2.6rem, 4vw, 3.4rem); margin-bottom: 2rem; }

@media (max-width: 820px) {
  .shell { grid-template-columns: 1fr; }
  .side { flex-direction: row; align-items: center; justify-content: space-between; padding: 1rem 1.25rem; }
  .stage, .caption { display: none; }
  .main { place-items: start center; padding-top: 2.5rem; }
}
</style>
