<script setup>
import { useAuthStore } from '~/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const menuOpen = ref(false)
const accountOpen = ref(false)
const scrolled = ref(false)
const onScroll = () => { scrolled.value = window.scrollY > 8 }

const links = [
  { to: '/recipes', label: 'Recipes' },
  { to: '/creators', label: 'Cooks' },
]
const isActive = (to) => route.path === to || route.path.startsWith(to + '/')

onMounted(() => {
  auth.loadToken()
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
watch(() => route.fullPath, () => { menuOpen.value = false; accountOpen.value = false })

function logOut() {
  auth.clearToken()
  accountOpen.value = false
  router.push('/')
}
</script>

<template>
  <header class="site-header" :class="{ scrolled }">
    <nav class="bar g-wrap" aria-label="Main">
      <NuxtLink to="/" class="brand" aria-label="Gebeta home">
        <Logo />
      </NuxtLink>

      <div class="links" :class="{ open: menuOpen }">
        <div class="center">
          <NuxtLink
            v-for="l in links"
            :key="l.to"
            :to="l.to"
            class="nav-link"
            :aria-current="isActive(l.to) ? 'page' : undefined"
          >{{ l.label }}</NuxtLink>
        </div>

        <div class="right">
          <template v-if="auth.isAuthenticated">
            <div class="account">
              <button
                type="button"
                class="acct-btn"
                :aria-expanded="accountOpen"
                aria-label="Account menu"
                @click="accountOpen = !accountOpen"
              >
                <IconUser class="w-5 h-5" />
              </button>
              <div v-show="accountOpen" class="account-menu">
                <NuxtLink to="/addRecipe">Share a recipe</NuxtLink>
                <button type="button" @click="logOut">Log out</button>
              </div>
            </div>
          </template>
          <NuxtLink v-else to="/login" class="nav-link">Log in</NuxtLink>
          <NuxtLink to="/addRecipe" class="g-btn g-btn-primary share">Share a recipe</NuxtLink>
        </div>
      </div>

      <button
        type="button"
        class="menu-btn"
        :aria-expanded="menuOpen"
        aria-label="Menu"
        @click="menuOpen = !menuOpen"
      >
        <IconX v-if="menuOpen" class="w-6 h-6" />
        <IconMenu v-else class="w-6 h-6" />
      </button>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  border-bottom: 1px solid transparent;
  transition: border-color 0.2s, background-color 0.2s;
}
.site-header.scrolled {
  background: rgba(251, 249, 246, 0.94);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom-color: var(--color-line);
}
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  height: 4.75rem;
}
.brand { display: flex; align-items: center; }

.links { flex: 1; display: flex; align-items: center; }
.center { flex: 1; display: flex; justify-content: center; gap: 0.5rem; }
.right { display: flex; align-items: center; gap: 0.75rem; }

.nav-link {
  position: relative;
  padding: 0.6rem 1.1rem;
  font-family: var(--font-label);
  font-weight: 500;
  font-size: 0.8125rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--color-indigo);
}
.nav-link::after {
  content: "";
  position: absolute;
  left: 1.1rem;
  right: calc(1.1rem + 0.2em);
  bottom: 0.3rem;
  height: 2px;
  border-radius: 2px;
  background: var(--color-orange);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.25s;
}
.nav-link:hover::after,
.nav-link[aria-current="page"]::after { transform: scaleX(1); }
.share { min-height: 2.9rem; padding: 0 1.6rem; }

.account { position: relative; }
.acct-btn {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  border: 1px solid var(--color-indigo);
  color: var(--color-indigo);
  cursor: pointer;
}
.account-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 0.6rem);
  min-width: 12rem;
  display: grid;
  padding: 0.4rem;
  border-radius: 8px;
  background: var(--color-card);
  box-shadow: var(--shadow-card);
}
.account-menu > * {
  padding: 0.7rem 0.9rem;
  border-radius: 6px;
  text-align: left;
  font-family: var(--font-label);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--color-indigo);
  cursor: pointer;
}
.account-menu > *:hover { background: var(--color-paper); }

.menu-btn {
  display: none;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  color: var(--color-indigo);
  cursor: pointer;
}

@media (max-width: 860px) {
  .menu-btn { display: grid; }
  .links {
    display: none;
    position: absolute;
    left: 0.75rem;
    right: 0.75rem;
    top: calc(100% + 0.25rem);
    flex-direction: column;
    align-items: stretch;
    gap: 0.25rem;
    padding: 0.75rem;
    border-radius: 8px;
    background: var(--color-card);
    box-shadow: var(--shadow-card);
  }
  .links.open { display: flex; }
  .center, .right { flex-direction: column; align-items: stretch; gap: 0.25rem; }
  .nav-link { padding: 0.9rem 0.75rem; }
  .nav-link::after { display: none; }
  .share { margin-top: 0.5rem; }
  .acct-btn { display: none; }
  .account-menu {
    display: grid !important;
    position: static;
    box-shadow: none;
    padding: 0;
  }
}
</style>
