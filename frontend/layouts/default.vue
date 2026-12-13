<template>
  <div class="layout">
    <a href="#main" class="skip-link">Skip to content</a>
    <Header />
    <main id="main" class="min-h-screen">
      <slot />
    </main>
    <Footer />
  </div>
</template>

<style scoped>
.skip-link {
  position: absolute;
  left: 1rem;
  top: -4rem;
  z-index: 100;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  background: var(--color-honey);
  color: var(--color-ink);
  font-weight: 600;
}
.skip-link:focus { top: 1rem; }
</style>
