<script setup>
const steps = [
  {
    title: 'Write it down',
    text: 'A name, the ingredients with amounts, and the steps in the order you cook them.',
  },
  {
    title: 'Add photos',
    text: 'Up to five. The first one becomes the cover people see when they browse.',
  },
  {
    title: 'Share it free, or set a price',
    text: 'Most recipes are free. For the ones you want to charge for, set a price and get paid when someone unlocks it.',
  },
]
</script>

<template>
  <div>
    <HomeHero />

    <search />

    <FeaturedRecipe />

    <section class="share" aria-labelledby="share-title">
      <div class="g-wrap share-inner">
        <div class="share-copy">
          <h2 id="share-title">Got a dish people keep asking you for?</h2>
          <p class="g-script">write it down once, properly</p>
          <p class="lede">
            It stays here with your photos, ready for anyone who wants to cook it,
            including you next year.
          </p>

          <ol class="share-steps">
            <li v-for="(s, i) in steps" :key="s.title">
              <span class="step-n" aria-hidden="true">{{ i + 1 }}</span>
              <div>
                <h3>{{ s.title }}</h3>
                <p>{{ s.text }}</p>
              </div>
            </li>
          </ol>

          <NuxtLink to="/addRecipe" class="g-btn g-btn-primary">Share a recipe</NuxtLink>
        </div>

        <div class="share-art" aria-hidden="true">
          <Blob class="blob" :shape="1" color="var(--color-sage)" />
          <Blob class="blob-2" :shape="3" color="var(--color-sand)" />
          <Botanical kind="basil" class="art-basil" />
          <div class="polaroid p-a">
            <img src="/photos/cake1.jpg" alt="" loading="lazy" />
            <span class="g-script">birthday chocolate cake</span>
          </div>
          <div class="polaroid p-b">
            <img src="/photos/hero2.jpg" alt="" loading="lazy" />
            <span class="g-script">fish with spring veg</span>
          </div>
        </div>
      </div>
    </section>

    <AvatarUser />
  </div>
</template>

<style scoped>
.share { padding: 6rem 0 2rem; overflow-x: clip; }
.share-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
}
.share-copy h2 { font-size: clamp(3rem, 5.2vw, 4.8rem); max-width: 15ch; }
.share-copy .g-script { margin-top: 0.6rem; }
.lede {
  margin-top: 1.25rem;
  max-width: 30rem;
  color: var(--color-muted);
  font-size: 1.05rem;
}

.share-steps {
  display: grid;
  gap: 1.5rem;
  margin: 2.5rem 0;
}
.share-steps li {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1.25rem;
  align-items: start;
}
.step-n {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: 1.5px solid var(--color-indigo);
  color: var(--color-indigo);
  font-family: var(--font-display);
  font-size: 1.6rem;
  padding-top: 0.1em;
}
.share-steps h3 { font-size: 1.9rem; }
.share-steps p {
  margin-top: 0.3rem;
  color: var(--color-muted);
  max-width: 28rem;
}

.share-art {
  position: relative;
  aspect-ratio: 1 / 1.05;
}
.blob { position: absolute; inset: 6% 0 0 8%; width: 92%; transform: rotate(-10deg); }
.blob-2 { position: absolute; width: 34%; left: -4%; bottom: 2%; transform: rotate(30deg); }
.art-basil {
  position: absolute;
  width: 34%;
  right: -6%;
  top: -6%;
  color: var(--color-indigo);
  transform: rotate(18deg);
}
.polaroid {
  position: absolute;
  display: grid;
  gap: 0.4rem;
  padding: 0.7rem 0.7rem 0.6rem;
  border-radius: var(--radius-card);
  background: #fff;
  box-shadow: var(--shadow-card);
}
.polaroid img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 4px; }
.polaroid .g-script { font-size: 1.6rem; text-align: center; }
.p-a { width: 60%; left: 4%; top: 4%; transform: rotate(-5deg); }
.p-b { width: 46%; right: 0; bottom: -2%; transform: rotate(6deg); }

@media (max-width: 900px) {
  .share { padding: 4rem 0 1rem; }
  .share-inner { grid-template-columns: 1fr; gap: 3rem; }
}
</style>
