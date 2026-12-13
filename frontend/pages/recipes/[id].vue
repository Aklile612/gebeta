<script setup>
import { useForm } from 'vee-validate'
import * as yup from 'yup'
import { useAuthStore } from '~/stores/auth'
import fallback from '~/assets/css/images/vegs.png'

const route = useRoute()
const recipeId = route.params.id
const authStore = useAuthStore()
const gql = useGraphql()

const recipe = ref(null)
const loading = ref(true)
const errorMessage = ref('')
const commentError = ref('')
const selectedImage = ref(null)
const checked = ref(new Set())

const RECIPE_QUERY = `
  query GetRecipe($id: uuid!) {
    recipes_by_pk(id: $id) {
      id
      title
      description
      cook_time_minutes
      prep_time_minutes
      featured_image
      created_at
      recipe_ratings_aggregate { aggregate { avg { rating } } }
      user { full_name }
      recipe_images { image_url }
      ingredients { name quantity }
      recipe_steps { description step_number }
      recipe_comments(order_by: {created_at: desc}) {
        id
        comment
        created_at
        user { full_name }
      }
    }
  }
`

async function fetchRecipeData() {
  if (!recipeId) {
    errorMessage.value = 'This link is missing a recipe ID.'
    loading.value = false
    return
  }
  try {
    const data = await gql(RECIPE_QUERY, { id: recipeId })
    if (!data?.recipes_by_pk) throw new Error('This recipe was not found. It may have been removed.')
    recipe.value = data.recipes_by_pk
  } catch (err) {
    errorMessage.value = err?.message || 'Could not load this recipe.'
  } finally {
    loading.value = false
  }
}

const onKey = (e) => { if (e.key === 'Escape') selectedImage.value = null }
onMounted(() => {
  authStore.loadToken()
  fetchRecipeData()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

// Comment form
const schema = yup.object({
  comment: yup.string().required('Write a comment first').min(5, 'Comments need at least 5 characters').max(500, 'Keep it under 500 characters'),
})
const { defineField, handleSubmit, errors, isSubmitting, resetForm } = useForm({ validationSchema: schema })
const [comment, commentAttrs] = defineField('comment')

const onSubmit = handleSubmit(async (values) => {
  commentError.value = ''
  if (!authStore.isAuthenticated) {
    commentError.value = 'login'
    return
  }
  try {
    const formData = new FormData()
    formData.append('comment', values.comment)
    await $fetch(`http://localhost:8081/comment_recipes/${recipeId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: formData,
    })
    await fetchRecipeData()
    resetForm()
  } catch (error) {
    commentError.value = error?.data?.message || 'Your comment wasn\'t posted. Try again in a moment.'
  }
})

const averageRating = computed(() => {
  const r = recipe.value?.recipe_ratings_aggregate?.aggregate?.avg?.rating
  return r ? Number(r) : 0
})
const sortedSteps = computed(() =>
  [...(recipe.value?.recipe_steps || [])].sort((a, b) => a.step_number - b.step_number))
const ingredients = computed(() => recipe.value?.ingredients || [])
const comments = computed(() => recipe.value?.recipe_comments || [])
const gallery = computed(() => recipe.value?.recipe_images || [])

function toggle(i) {
  const s = new Set(checked.value)
  s.has(i) ? s.delete(i) : s.add(i)
  checked.value = s
}

const formatDate = (d) => d
  ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  : ''

useHead(() => ({ title: recipe.value ? `${recipe.value.title} | Gebeta` : 'Recipe | Gebeta' }))
</script>

<template>
  <div class="page">
    <div class="g-wrap">
      <NuxtLink to="/recipes" class="back">
        <IconArrowLeft class="w-4 h-4" /> All recipes
      </NuxtLink>

      <!-- loading -->
      <div v-if="loading" class="intro" aria-busy="true">
        <div><div class="ghost-line big" /><div class="ghost-line" /><div class="ghost-line short" /></div>
        <div class="photo g-photo ghost-photo" />
      </div>

      <!-- error -->
      <div v-else-if="errorMessage" class="missing">
        <h1>We couldn't open this recipe</h1>
        <p>{{ errorMessage }}</p>
        <NuxtLink to="/recipes" class="g-btn g-btn-primary">Browse other recipes</NuxtLink>
      </div>

      <template v-else-if="recipe">
        <!-- intro -->
        <section class="intro">
          <div class="intro-copy">
            <h1>{{ recipe.title }}</h1>
            <p v-if="recipe.description" class="lede">{{ recipe.description }}</p>
            <dl class="facts">
              <div v-if="recipe.prep_time_minutes">
                <dt>Prep</dt><dd>{{ recipe.prep_time_minutes }} min</dd>
              </div>
              <div v-if="recipe.cook_time_minutes">
                <dt>Cook</dt><dd>{{ recipe.cook_time_minutes }} min</dd>
              </div>
              <div v-if="averageRating">
                <dt>Rating</dt><dd>{{ averageRating.toFixed(1) }} <span class="out-of">/ 5</span></dd>
              </div>
            </dl>
            <p v-if="recipe.user?.full_name" class="by">
              <CookAvatar :name="recipe.user.full_name" size="2.5rem" />
              <span>Shared by <strong>{{ recipe.user.full_name }}</strong></span>
            </p>
          </div>
          <div class="photo g-photo">
            <img
              :src="recipe.featured_image || fallback"
              :alt="recipe.title"
              @error="(e) => (e.target.src = fallback)"
            />
          </div>
        </section>

        <!-- method -->
        <section class="method">
          <aside class="ingredients">
            <div class="ing-head">
              <h2>Ingredients</h2>
              <span v-if="ingredients.length" class="ing-count">{{ checked.size }} / {{ ingredients.length }} ready</span>
            </div>
            <p v-if="!ingredients.length" class="muted">No ingredients listed.</p>
            <ul>
              <li v-for="(ing, i) in ingredients" :key="i">
                <label :class="{ done: checked.has(i) }">
                  <input type="checkbox" :checked="checked.has(i)" @change="toggle(i)" />
                  <span class="qty">{{ ing.quantity }}</span>
                  <span>{{ ing.name }}</span>
                </label>
              </li>
            </ul>
          </aside>

          <div class="method-steps">
            <h2>Method</h2>
            <p v-if="!sortedSteps.length" class="muted">No steps listed.</p>
            <ol>
              <li v-for="step in sortedSteps" :key="step.step_number">
                <span class="n" aria-hidden="true">{{ step.step_number }}</span>
                <p>{{ step.description }}</p>
              </li>
            </ol>
          </div>
        </section>

        <!-- gallery -->
        <section v-if="gallery.length" class="gallery" aria-labelledby="gallery-title">
          <h2 id="gallery-title">Photos</h2>
          <div class="gallery-grid">
            <button
              v-for="(image, index) in gallery"
              :key="index"
              type="button"
              class="thumb"
              :aria-label="`Open photo ${index + 1}`"
              @click="selectedImage = image.image_url"
            >
              <img :src="image.image_url" :alt="`${recipe.title}, photo ${index + 1}`" loading="lazy" />
            </button>
          </div>
        </section>

        <!-- comments -->
        <section class="talk" aria-labelledby="talk-title">
          <h2 id="talk-title">
            Comments <span v-if="comments.length" class="muted">({{ comments.length }})</span>
          </h2>

          <form class="comment-form" @submit.prevent="onSubmit">
            <label for="comment" class="sr-only">Your comment</label>
            <textarea
              id="comment"
              v-model="comment"
              v-bind="commentAttrs"
              rows="3"
              placeholder="Cooked it? Changed something? Tell people how it went."
              class="g-field"
              :aria-invalid="!!errors.comment"
            />
            <span v-if="errors.comment" class="g-error">{{ errors.comment }}</span>
            <p v-if="commentError === 'login'" class="g-error">
              <NuxtLink to="/login" class="underline">Log in</NuxtLink> to post a comment.
            </p>
            <p v-else-if="commentError" class="g-error">{{ commentError }}</p>
            <button type="submit" class="g-btn g-btn-primary" :disabled="isSubmitting">
              {{ isSubmitting ? 'Posting…' : 'Post comment' }}
            </button>
          </form>

          <p v-if="!comments.length" class="muted">No comments yet.</p>
          <ul class="comments">
            <li v-for="c in comments" :key="c.id">
              <CookAvatar :name="c.user?.full_name || 'Guest'" size="2.5rem" />
              <div>
                <p class="c-head">
                  <strong>{{ c.user?.full_name || 'Guest' }}</strong>
                  <time :datetime="c.created_at">{{ formatDate(c.created_at) }}</time>
                </p>
                <p>{{ c.comment }}</p>
              </div>
            </li>
          </ul>
        </section>
      </template>
    </div>

    <!-- photo viewer -->
    <div
      v-if="selectedImage"
      class="viewer"
      role="dialog"
      aria-modal="true"
      aria-label="Photo"
      @click="selectedImage = null"
    >
      <img :src="selectedImage" :alt="recipe?.title" />
      <button type="button" class="viewer-close" aria-label="Close photo" @click="selectedImage = null">
        <IconX class="w-6 h-6" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 7rem 0 7rem; }
.back {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
}
.back:hover { text-decoration: underline; text-underline-offset: 4px; }

.intro {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 3.5rem;
  align-items: end;
}
.intro h1 {
  font-size: clamp(2.8rem, 6vw, 5rem);
  line-height: 0.98;
}
.lede {
  margin-top: 1.25rem;
  font-size: 1.15rem;
  max-width: 34rem;
  color: rgba(0, 0, 0, 0.8);
}
.facts {
  display: flex;
  flex-wrap: wrap;
  gap: 2.25rem;
  margin-top: 2rem;
}
.facts dt { font-family: var(--font-label); font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.18em; color: var(--color-muted); }
.facts dd { font-family: var(--font-display); font-size: 2.4rem; letter-spacing: 0.04em; line-height: 1.1; color: var(--color-indigo); text-transform: uppercase; }
.out-of { font-size: 1rem; color: rgba(0, 0, 0, 0.5); }
.by {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 2rem;
}
.photo { aspect-ratio: 4 / 4.3; background: var(--color-line); }
.photo img { width: 100%; height: 100%; object-fit: cover; }

.method {
  display: grid;
  grid-template-columns: 22rem 1fr;
  gap: 4rem;
  margin-top: 5rem;
  align-items: start;
}
h2 { font-size: 2.2rem; }
.ingredients {
  position: sticky;
  top: 6rem;
  padding: 2rem;
  border-radius: var(--radius-card);
  background: var(--color-card);
  box-shadow: var(--shadow-card);
}
.ing-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}
.ing-count { font-size: 0.9rem; color: rgba(0, 0, 0, 0.6); }
.ingredients ul { display: grid; }
.ingredients li + li { border-top: 1px dashed rgba(0, 0, 0, 0.2); }
.ingredients label {
  display: grid;
  grid-template-columns: auto 5.5rem 1fr;
  gap: 0.75rem;
  align-items: baseline;
  padding: 0.7rem 0;
  cursor: pointer;
}
.ingredients input {
  appearance: none;
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 6px;
  border: 1.5px solid rgba(0, 0, 0, 0.4);
  background: #ffffff;
  transform: translateY(3px);
  cursor: pointer;
  display: grid;
  place-content: center;
}
.ingredients input::after {
  content: "";
  width: 0.35rem;
  height: 0.6rem;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg) translate(-1px, -1px);
  opacity: 0;
}
.ingredients input:checked { background: var(--color-sage); border-color: var(--color-sage); }
.ingredients input:checked::after { opacity: 1; }
.qty { font-weight: 600; }
.done span { text-decoration: line-through; color: rgba(0, 0, 0, 0.45); }

.method-steps ol { display: grid; gap: 2rem; margin-top: 1.5rem; }
.method-steps li {
  display: grid;
  grid-template-columns: 3.5rem 1fr;
  gap: 1rem;
  align-items: start;
}
.n {
  display: grid;
  place-items: center;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 50%;
  border: 1.5px solid var(--color-indigo);
  font-family: var(--font-display);
  font-size: 1.6rem;
  line-height: 1;
  padding-top: 0.1em;
  color: var(--color-indigo);
}
.method-steps li p { font-size: 1.1rem; max-width: 40rem; padding-top: 0.35rem; }

.gallery { margin-top: 5rem; }
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
}
.thumb { border-radius: var(--radius-card); overflow: hidden; aspect-ratio: 1; cursor: zoom-in; }
.thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
.thumb:hover img { transform: scale(1.05); }

.talk { margin-top: 5rem; max-width: 46rem; }
.comment-form { display: grid; gap: 0.75rem; justify-items: start; margin: 1.5rem 0 2.5rem; }
.comment-form textarea { resize: vertical; }
.comments { display: grid; gap: 1.75rem; }
.comments li { display: grid; grid-template-columns: auto 1fr; gap: 1rem; }
.c-head { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: baseline; margin-bottom: 0.2rem; }
.c-head time { font-size: 0.85rem; color: rgba(0, 0, 0, 0.55); }
.muted { color: rgba(0, 0, 0, 0.6); }

.missing { padding: 3rem 0; max-width: 34rem; }
.missing h1 { font-size: clamp(2.4rem, 5vw, 3.6rem); }
.missing p { margin: 1rem 0 1.75rem; color: rgba(0, 0, 0, 0.75); }

.ghost-photo, .ghost-line { background: rgba(0, 0, 0, 0.07); animation: pulse 1.4s ease-in-out infinite; }
.ghost-line { height: 1.1rem; margin-top: 1rem; border-radius: 6px; width: 80%; }
.ghost-line.big { height: 4rem; }
.ghost-line.short { width: 45%; }
@keyframes pulse { 50% { opacity: 0.5; } }

.viewer {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 2rem;
  background: rgba(0, 0, 0, 0.9);
}
.viewer img { max-width: 100%; max-height: 90vh; border-radius: var(--radius-card); }
.viewer-close {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--color-card);
  cursor: pointer;
}

@media (max-width: 900px) {
  .intro { grid-template-columns: 1fr; gap: 2rem; }
  .photo { order: -1; max-width: 32rem; }
  .method { grid-template-columns: 1fr; gap: 3rem; }
  .ingredients { position: static; }
}
@media (max-width: 600px) {
  .page { padding-top: 6rem; }
  .method-steps li { grid-template-columns: 2.5rem 1fr; }
  .n { font-size: 2rem; }
}
</style>
