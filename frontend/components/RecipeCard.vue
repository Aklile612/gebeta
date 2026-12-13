<script setup>
import fallback from '~/assets/css/images/vegs.png'

const props = defineProps({
  recipe: { type: Object, required: true },
  size: { type: String, default: 'md' }, // 'md' | 'lg'
})

const rating = computed(() => averageRating(props.recipe))
const totalTime = computed(() =>
  (Number(props.recipe.prep_time_minutes) || 0) + (Number(props.recipe.cook_time_minutes) || 0))
const excerpt = computed(() => {
  const t = props.recipe.description || ''
  const max = props.size === 'lg' ? 150 : 90
  return t.length > max ? t.slice(0, max).trimEnd() + '…' : t
})
</script>

<template>
  <NuxtLink :to="`/recipes/${recipe.id}`" class="rcard" :class="'rcard-' + size">
    <Tilt class="photo" :max="6">
      <img
        :src="recipe.featured_image || fallback"
        :alt="recipe.title"
        loading="lazy"
        @error="(e) => (e.target.src = fallback)"
      />
      <span class="chips">
        <span v-if="totalTime" class="g-tag"><IconClock class="w-3.5 h-3.5" /> {{ totalTime }} min</span>
        <span v-if="recipe.is_paid" class="g-tag price">{{ Number(recipe.price) ? `${Number(recipe.price)} ETB` : 'Premium' }}</span>
      </span>
      <span v-if="rating" class="g-tag score"><IconStar class="w-3.5 h-3.5 star" /> {{ rating.toFixed(1) }}</span>
    </Tilt>
    <div class="body">
      <h3 class="title">{{ recipe.title }}</h3>
      <p v-if="excerpt" class="excerpt">{{ excerpt }}</p>
      <p v-if="recipe.user?.full_name" class="by">
        <CookAvatar :name="recipe.user.full_name" :seed="recipe.user.id" size="1.6rem" />
        <span class="g-caps">{{ recipe.user.full_name }}</span>
      </p>
    </div>
  </NuxtLink>
</template>

<style scoped>
.rcard {
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  border-radius: var(--radius-card);
  background: #fff;
  box-shadow: var(--shadow-card);
  transition: transform 0.3s cubic-bezier(0.2, 0.7, 0.1, 1);
}
.rcard:hover { transform: translateY(-4px); }
.photo {
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: 4px;
  overflow: hidden;
  background: var(--color-paper);
}
.photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.1, 1);
}
.rcard:hover .photo img { transform: scale(1.05); }
.chips {
  position: absolute;
  left: 0.6rem;
  top: 0.6rem;
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
}
.price { border: 1.5px solid var(--color-orange); color: var(--color-orange-dark); }
.score { position: absolute; right: 0.6rem; top: 0.6rem; }
.star { color: var(--color-honey); fill: currentColor; }

.body { display: flex; flex-direction: column; flex: 1; padding: 1rem 0.4rem 0.4rem; }
.title {
  font-size: 1.85rem;
  line-height: 0.95;
  text-wrap: balance;
}
.rcard-lg .title { font-size: clamp(2.2rem, 3.4vw, 3.1rem); }
.excerpt {
  margin-top: 0.6rem;
  color: var(--color-muted);
  font-size: 0.95rem;
  line-height: 1.55;
}
.rcard-lg .excerpt { font-size: 1.02rem; }
.by {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: auto;
  padding-top: 1rem;
  color: var(--color-indigo);
}
.by .g-caps { font-size: 0.68rem; }
@media (prefers-reduced-motion: reduce) {
  .rcard:hover { transform: none; }
}
</style>
