<template>
  <section class="hero-split" aria-labelledby="hero-title">
    <!-- right half: honey over sage, with a wavy edge instead of a straight line -->
    <svg class="split-shape" viewBox="0 0 600 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M150 0 C60 130 210 260 120 400 C60 490 120 520 110 560 L600 560 L600 0 Z" fill="var(--color-honey)" />
      <path d="M110 540 C230 490 400 580 600 520 L600 900 L70 900 C140 800 30 690 110 540 Z" fill="var(--color-sage)" />
    </svg>

    <Botanical kind="basil" class="art art-basil" />
    <Botanical kind="wheat" class="art art-wheat" />
    <Botanical kind="tomato" class="art art-tomato" />

    <div class="g-wrap inner">
      <div class="copy">
        <h1 id="hero-title">Good food, written down</h1>
        <p class="g-script tagline">recipes from real home kitchens</p>
        <p class="lede">
          Find something to cook tonight, step by step, from people who make it at home.
          Then share the dish everyone keeps asking you for.
        </p>
        <div class="actions">
          <NuxtLink to="/recipes" class="g-btn g-btn-primary">Browse recipes</NuxtLink>
          <NuxtLink to="/addRecipe" class="g-btn g-btn-ghost">Share yours <IconArrowRight class="w-4 h-4" /></NuxtLink>
        </div>
      </div>

      <div class="visual" aria-hidden="true">
        <div class="plate">
          <img src="/photos/vegs.jpg" alt="" fetchpriority="high" />
        </div>
        <figure class="snap">
          <img src="/photos/footer.jpg" alt="" />
          <figcaption class="g-script">tonight's salmon</figcaption>
        </figure>
      </div>
    </div>

    <a href="#cravings-title" class="scroll-hint" aria-label="Scroll to recipes">
      <IconChevronDown class="w-5 h-5" />
    </a>
  </section>
</template>

<style scoped>
.hero-split {
  position: relative;
  overflow: hidden;
  min-height: 100vh;
  min-height: 100svh;
  padding: 6.5rem 0 5rem;
  display: flex;
  align-items: center;
  background: var(--color-paper);
}
.split-shape {
  position: absolute;
  top: 0;
  right: 0;
  width: 46%;
  height: 100%;
}
.inner {
  position: relative;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 3rem;
  align-items: center;
}
h1 {
  font-size: clamp(4rem, 8.4vw, 8rem);
  line-height: 0.84;
  letter-spacing: 0.03em;
  max-width: 11ch;
}
.tagline { margin-top: 1rem; font-size: clamp(1.8rem, 2.8vw, 2.5rem); }
.lede {
  margin-top: 1.25rem;
  max-width: 28rem;
  font-size: 1.05rem;
  color: var(--color-muted);
}
.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2.25rem; }

.visual {
  position: relative;
  aspect-ratio: 1;
  width: min(100%, 560px);
  justify-self: end;
}
.plate {
  position: absolute;
  inset: 4% 4% 10% 6%;
  border-radius: 50%;
  overflow: hidden;
  border: 10px solid #fff;
  box-shadow: var(--shadow-card);
}
.plate img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.12); }
.snap {
  position: absolute;
  left: -8%;
  bottom: -2%;
  width: 40%;
  margin: 0;
  padding: 0.6rem 0.6rem 0.4rem;
  border-radius: var(--radius-card);
  background: #fff;
  box-shadow: var(--shadow-card);
  transform: rotate(-6deg);
}
.snap img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 4px; }
.snap figcaption { text-align: center; font-size: 1.45rem; padding-top: 0.2rem; }

.art { position: absolute; color: var(--color-indigo); pointer-events: none; }
.art-basil { width: 180px; right: -30px; top: 5rem; transform: rotate(12deg); }
.art-wheat { width: 110px; left: -24px; bottom: -70px; transform: rotate(-14deg); color: var(--color-sky); }
.art-tomato { width: 190px; left: 45%; top: 5.5rem; transform: rotate(-8deg); }

.scroll-hint {
  position: absolute;
  left: 50%;
  bottom: 1.5rem;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  margin-left: -1.5rem;
  border: 1.5px solid var(--color-indigo);
  border-radius: 50%;
  color: var(--color-indigo);
}
.scroll-hint:hover { background: #fff; }

@media (max-width: 900px) {
  .hero-split { display: block; padding: 6rem 0 4rem; min-height: 0; }
  .split-shape { top: auto; bottom: 0; width: 100%; height: 44%; }
  .inner { grid-template-columns: 1fr; gap: 2.5rem; }
  h1 { font-size: clamp(3.4rem, 15vw, 5.5rem); }
  .visual { justify-self: center; width: min(88%, 420px); }
  .snap { left: -4%; }
  .art-basil { width: 110px; top: 4.5rem; right: -40px; opacity: 0.6; }
  .art-tomato, .art-wheat, .scroll-hint { display: none; }
}
</style>
