<template>
  <footer class="site-footer">
    <Wave color="var(--color-indigo)" :variant="1" />
    <div class="band">
      <Botanical kind="olive" class="art art-olive" />

      <div class="g-wrap inner">
        <div class="about">
          <Logo light />
          <p class="g-script tag">Written down, so it gets cooked again.</p>
          <p class="blurb">Recipes from people who cook them, laid out so you can too.</p>
          <NuxtLink to="/addRecipe" class="g-btn g-btn-light">Share a recipe</NuxtLink>
        </div>

        <nav aria-label="Footer" class="cols">
          <div>
            <p class="col-title">Cook</p>
            <NuxtLink to="/recipes">All recipes</NuxtLink>
            <NuxtLink :to="{ path: '/recipes', query: { q: 'spaghetti' } }">Pasta</NuxtLink>
            <NuxtLink :to="{ path: '/recipes', query: { q: 'salad' } }">Salads</NuxtLink>
            <NuxtLink :to="{ path: '/recipes', query: { q: 'cake' } }">Baking</NuxtLink>
          </div>
          <div>
            <p class="col-title">Share</p>
            <NuxtLink to="/addRecipe">Share a recipe</NuxtLink>
            <NuxtLink to="/creators">Browse cooks</NuxtLink>
          </div>
          <div>
            <p class="col-title">Account</p>
            <NuxtLink to="/login">Log in</NuxtLink>
            <NuxtLink to="/register">Create an account</NuxtLink>
          </div>
        </nav>
      </div>

      <p class="giant" aria-hidden="true">Gebeta</p>

      <div class="g-wrap legal">
        <span>© {{ new Date().getFullYear() }} Gebeta</span>
        <span>Premium recipes are paid securely through Chapa.</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer { margin-top: 4rem; }
.band {
  position: relative;
  overflow: hidden;
  background: var(--color-indigo);
  color: #fff;
}
.inner {
  position: relative;
  display: grid;
  grid-template-columns: 1.2fr 2fr;
  gap: 3rem;
  padding: 3rem 0 2rem;
}
.about { display: grid; justify-items: start; gap: 1rem; }
.tag { color: #fff; font-size: 1.9rem; max-width: 18ch; }
.blurb { max-width: 22rem; color: rgba(255, 255, 255, 0.75); margin-bottom: 0.5rem; }
.cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
.cols > div { display: grid; align-content: start; gap: 0.75rem; }
.col-title {
  font-family: var(--font-label);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.22em;
  color: var(--color-sky);
  margin-bottom: 0.25rem;
}
.cols a { color: #fff; width: fit-content; text-underline-offset: 4px; }
.cols a:hover { text-decoration: underline; }
.giant {
  position: relative;
  font-family: var(--font-display);
  font-size: clamp(6rem, 24vw, 22rem);
  line-height: 0.8;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-align: center;
  color: rgba(255, 255, 255, 0.1);
  margin: 1rem 0 -0.06em;
  user-select: none;
}
.legal {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 1.25rem 0 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.18);
  font-family: var(--font-label);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: rgba(255, 255, 255, 0.65);
}
.art { position: absolute; color: var(--color-sky); opacity: 0.55; }
.art-olive { width: 300px; right: -60px; top: 1rem; transform: rotate(-8deg); }
.art-wheat { width: 120px; left: 46%; bottom: -40px; transform: rotate(12deg); }
@media (max-width: 860px) {
  .inner { grid-template-columns: 1fr; }
  .cols { grid-template-columns: repeat(2, 1fr); }
  .art-olive { width: 200px; right: -80px; }
  .art-wheat { display: none; }
}
</style>
