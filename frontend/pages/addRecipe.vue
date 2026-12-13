<script setup>
import { useForm, useFieldArray } from 'vee-validate'
import * as yup from 'yup'
import { ref, watch, computed, onBeforeUnmount, onMounted, nextTick } from 'vue'
import { useToast } from '#imports'
import { useAuthStore } from '../stores/auth'
import { useRouter } from '#app'
// In your component
const toast = useToast();
const authStore = useAuthStore();
const router = useRouter();

// Load token from localStorage on component mount
onMounted(() => {
  authStore.loadToken();
})
// Enhanced schema with better validation messages
const schema = yup.object({
  title: yup.string().required('Recipe title is required').max(100, 'Title too long'),
  description: yup.string().required('Description is required').max(500, 'Description too long'),
  prepTime: yup.number()
    .min(1, 'Must be at least 1 minute')
    .max(600, 'Prep time too long')
    .required('Prep time is required'),
  cookTime: yup.number()
    .min(1, 'Must be at least 1 minute')
    .max(600, 'Cook time too long')
    .required('Cook time is required'),
  images: yup.array()
    .min(1, 'At least one image is required')
    .max(5, 'Maximum 5 images allowed'),
  category: yup.string().required('Category is required'),
  difficulty: yup.string().required('Difficulty is required'),
  ingredients: yup.array()
    .of(yup.object({
      name: yup.string().required('Ingredient name is required').max(50),
      quantity: yup.string().required('Quantity is required').max(20)
    }))
    .min(1, 'At least one ingredient is required'),
  steps: yup.array()
    .of(yup.object({
      description: yup.string().required('Step description is required').max(500)
    }))
    .min(1, 'At least one step is required'),
    price: yup.number()
  .when('isPremium', {
    is: true,
    then: (schema) => 
      schema
        .typeError('Price must be a number')
        .required('Price is required for premium recipes')
        .min(1, 'Price must be at least 1')
        .max(1000, 'Price too high'),
    otherwise: (schema) => schema.nullable().notRequired()
  })
})

// Form setup with enhanced initial values
const { handleSubmit, errors, values, setFieldValue, meta, submitCount, resetForm } = useForm({
  validationSchema: schema,
  initialValues: {
    title: '',
    description: '',
    prepTime: '',
    cookTime: '',
    images: [],
    category: '',
    difficulty: '',
    ingredients: [{ name: '', quantity: '' }],
    steps: [{ description: '' }],
    isPremium: false,
    price: null
  }
})

const isFormValid = computed(() => meta.value.valid)
// Errors show once someone has tried to publish, not while they are still typing
const err = (key) => (submitCount.value > 0 ? errors.value[key] : '')

useHead({ title: 'Share a recipe | Gebeta' })
const isSubmitting = ref(false)

// Enhanced field arrays with auto-focus on new items
const { fields: ingredientFields, push: addIngredient, remove: removeIngredient } = useFieldArray('ingredients')
const { fields: stepFields, push: addStep, remove: removeStep } = useFieldArray('steps')

const addNewIngredient = () => {
  addIngredient({ name: '', quantity: '' })
  nextTick(() => {
    const inputs = document.querySelectorAll('.ingredient-name-input')
    inputs[inputs.length - 1]?.focus()
  })
}

const addNewStep = () => {
  addStep({ description: '' })
  nextTick(() => {
    const textareas = document.querySelectorAll('.step-description-input')
    textareas[textareas.length - 1]?.focus()
  })
}

// File handling with better error states
const imagePreviews = ref([])
const fileInput = ref(null)
const fileError = ref(null)

function handleImageUpload(event) {
  fileError.value = null
  const MAX_SIZE = 5 * 1024 * 1024 // 5MB
  const MAX_FILES = 5
  const files = event.target.files
  
  if (!files || files.length === 0) return

  // Check number of files
  if (files.length + imagePreviews.value.length > MAX_FILES) {
    fileError.value = `You can upload maximum ${MAX_FILES} files`
    return
  }

  // Check file sizes and types
  const validFiles = Array.from(files).filter(file => {
    if (file.size > MAX_SIZE) {
      fileError.value = `File ${file.name} exceeds 5MB limit`
      return false
    }
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      fileError.value = `File ${file.name} must be JPG or PNG`
      return false
    }
    return true
  })

  if (validFiles.length === 0) return

  // Create new array with existing and new files
  const newImages = [...values.images, ...validFiles]
  setFieldValue('images', newImages)

  // Generate previews only for new files
  const newPreviews = validFiles.map(file => ({
    url: URL.createObjectURL(file),
    name: file.name,
    size: file.size,
    type: file.type
  }))
  
  imagePreviews.value = [...imagePreviews.value, ...newPreviews]
  event.target.value = '' // Reset file input
}

// Clean up object URLs
onBeforeUnmount(() => {
  imagePreviews.value.forEach(preview => {
    URL.revokeObjectURL(preview.url)
  })
})

const removeImage = (index) => {
  // Revoke the object URL
  URL.revokeObjectURL(imagePreviews.value[index].url)
  
  // Remove from both form state and previews
  const newImages = [...values.images]
  newImages.splice(index, 1)
  setFieldValue('images', newImages)
  
  imagePreviews.value.splice(index, 1)
}
watch(() => values.isPremium, (newValue) => {
  if (!newValue) {
    setFieldValue('price', null)
  }
})

// Enhanced form submission with loading state and better error handling
const onSubmit = handleSubmit(
  async (values) => {
    isSubmitting.value = true
    try {
      const formData = new FormData()
      
      // Append individual form fields as expected by backend
      formData.append('title', values.title)
      formData.append('description', values.description)
      formData.append('prep_time_minutes', values.prepTime.toString())
      formData.append('cook_time_minutes', values.cookTime.toString())
      formData.append('difficulty', values.difficulty)
      formData.append('category_name', values.category)
      formData.append('is_paid', values.isPremium ? 'true' : 'false')
      formData.append('price', values.price ? values.price.toString() : '0')
      formData.append('steps', JSON.stringify(values.steps))
      formData.append('ingredients', JSON.stringify(values.ingredients))
      
      // Append each image file
      values.images.forEach((file, index) => {
        formData.append('image', file)
      })

      // Reload token from localStorage to ensure it's current
      authStore.loadToken()
      const tokenToUse = authStore.token || localStorage.getItem('token')

      if (!tokenToUse) {
        toast.add({ title: 'Log in to share a recipe', description: 'Your recipe is still here. Log in, then come back to publish it.', color: 'warning' })
        router.push('/login')
        return
      }

      // Make API call with authentication
      const response = await $fetch('http://localhost:8081/add_recipes', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenToUse}`
        },
        body: formData
      })
      
      toast.add({
        title: 'Recipe published',
        description: 'It\'s now on the recipes page.',
        color: 'success',
      })
      
      resetForm()
      router.push('/recipes')
    } catch (error) {
      // Extract meaningful error info from $fetch error
      const status = error?.response?.status || error?.statusCode || 0
      const apiError = error?.data?.error || error?.data?.message || error?.message || 'Unknown error'
      const detail = error?.data?.detail || error?.data?.details

      console.error('Submission error:', { status, apiError, detail, raw: error })

      // Show error toast with server detail if present
      toast.add({
        title: 'Recipe not published',
        description: `${apiError}${detail ? `: ${detail}` : ''}${status ? ` (error ${status})` : ''}`,
        color: 'error',
      })
    } finally {
      isSubmitting.value = false
    }
  },
  (errors) => {
    // Enhanced error scrolling
    const firstErrorKey = Object.keys(errors)[0]
    if (firstErrorKey) {
      let selector = `[name="${firstErrorKey}"]`
      
      // Handle array fields
      if (firstErrorKey.includes('[')) {
        const [fieldName, index] = firstErrorKey.split(/[[\]]/).filter(Boolean)
        selector = `[name^="${fieldName}_${index}"]`
      }
      
      const errorElement = document.querySelector(selector)
      if (errorElement) {
        errorElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
        errorElement.focus()
      }
    }
  }
)

const handlePriceInput = (event) => {
  const value = event.target.value
  // Convert to number if not empty, otherwise set to null
  setFieldValue('price', value === '' ? null : Number(value))
}
</script>


<template>
  <div class="page">
    <div class="g-wrap layout">
      <header class="intro">
        <NuxtLink to="/" class="back"><IconArrowLeft class="w-4 h-4" /> Home</NuxtLink>
        <h1>Share a recipe</h1>
        <p>Write it the way you'd explain it to a friend in your kitchen. Amounts, order, the small things that make it work.</p>
        <p class="req">Fields marked * are required.</p>
      </header>

      <form class="form" novalidate @submit.prevent="onSubmit">
        <!-- Basics -->
        <section class="fblock" aria-labelledby="s-basics">
          <h2 id="s-basics">The basics</h2>

          <div>
            <label for="title" class="g-label">Recipe name *</label>
            <input
              id="title"
              name="title"
              v-model="values.title"
              @input="setFieldValue('title', $event.target.value)"
              placeholder="e.g. Grandma's lasagna"
              class="g-field"
              :aria-invalid="!!err('title')"
            />
            <span v-if="err('title')" class="g-error">{{ err('title') }}</span>
          </div>

          <div>
            <label for="description" class="g-label">Short description *</label>
            <textarea
              id="description"
              name="description"
              v-model="values.description"
              @input="setFieldValue('description', $event.target.value)"
              placeholder="What is it, and when do you make it?"
              rows="3"
              class="g-field"
              :aria-invalid="!!err('description')"
            />
            <span v-if="err('description')" class="g-error">{{ err('description') }}</span>
          </div>

          <div class="two">
            <div>
              <label for="category" class="g-label">Category *</label>
              <select
                id="category"
                name="category"
                v-model="values.category"
                @input="setFieldValue('category', $event.target.value)"
                class="g-field"
                :aria-invalid="!!err('category')"
              >
                <option value="">Choose one</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="dessert">Dessert</option>
                <option value="snack">Snack</option>
              </select>
              <span v-if="err('category')" class="g-error">{{ err('category') }}</span>
            </div>

            <div>
              <span id="difficulty-label" class="g-label">Difficulty *</span>
              <div class="seg" role="radiogroup" aria-labelledby="difficulty-label">
                <label v-for="d in ['easy', 'medium', 'hard']" :key="d" class="seg-opt" :class="{ on: values.difficulty === d }">
                  <input
                    type="radio"
                    name="difficulty"
                    :value="d"
                    :checked="values.difficulty === d"
                    class="sr-only"
                    @change="setFieldValue('difficulty', d)"
                  />
                  {{ d[0].toUpperCase() + d.slice(1) }}
                </label>
              </div>
              <span v-if="err('difficulty')" class="g-error">{{ err('difficulty') }}</span>
            </div>
          </div>

          <div class="two">
            <div>
              <label for="prepTime" class="g-label">Prep time, minutes *</label>
              <input
                id="prepTime"
                name="prepTime"
                v-model="values.prepTime"
                @input="setFieldValue('prepTime', Number($event.target.value))"
                type="number"
                min="1"
                inputmode="numeric"
                class="g-field"
                :aria-invalid="!!err('prepTime')"
              />
              <span v-if="err('prepTime')" class="g-error">{{ err('prepTime') }}</span>
            </div>
            <div>
              <label for="cookTime" class="g-label">Cook time, minutes *</label>
              <input
                id="cookTime"
                name="cookTime"
                v-model="values.cookTime"
                @input="setFieldValue('cookTime', Number($event.target.value))"
                type="number"
                min="1"
                inputmode="numeric"
                class="g-field"
                :aria-invalid="!!err('cookTime')"
              />
              <span v-if="err('cookTime')" class="g-error">{{ err('cookTime') }}</span>
            </div>
          </div>
        </section>

        <!-- Photos -->
        <section class="fblock" aria-labelledby="s-photos">
          <h2 id="s-photos">Photos *</h2>
          <p class="help">Up to 5 photos, JPG or PNG, 5 MB each. The first one is the cover.</p>

          <label for="image-upload" class="drop">
            <IconImagePlus class="w-8 h-8" aria-hidden="true" />
            <span class="drop-main">Choose photos</span>
            <span class="drop-sub">{{ imagePreviews.length }} of 5 added</span>
          </label>
          <input
            id="image-upload"
            ref="fileInput"
            type="file"
            multiple
            accept="image/jpeg,image/png"
            class="sr-only"
            @change="handleImageUpload"
          />
          <span v-if="fileError" class="g-error">{{ fileError }}</span>
          <span v-else-if="err('images')" class="g-error">{{ err('images') }}</span>

          <ul v-if="imagePreviews.length" class="previews">
            <li v-for="(image, index) in imagePreviews" :key="image.url" class="preview">
              <img :src="image.url" :alt="image.name" />
              <span v-if="index === 0" class="cover">Cover</span>
              <button type="button" class="remove" :aria-label="`Remove ${image.name}`" @click="removeImage(index)">
                <IconX class="w-4 h-4" />
              </button>
            </li>
          </ul>
        </section>

        <!-- Ingredients -->
        <section class="fblock" aria-labelledby="s-ing">
          <h2 id="s-ing">Ingredients *</h2>
          <ul class="rows">
            <li v-for="(ingredient, idx) in ingredientFields" :key="ingredient.key" class="row">
              <label :for="`ing-q-${idx}`" class="sr-only">Amount for ingredient {{ idx + 1 }}</label>
              <input
                :id="`ing-q-${idx}`"
                :name="`ingredients_${idx}_quantity`"
                v-model="values.ingredients[idx].quantity"
                @input="setFieldValue(`ingredients[${idx}].quantity`, $event.target.value)"
                placeholder="Amount"
                class="g-field qty"
              />
              <label :for="`ing-n-${idx}`" class="sr-only">Ingredient {{ idx + 1 }}</label>
              <input
                :id="`ing-n-${idx}`"
                :name="`ingredients_${idx}_name`"
                v-model="values.ingredients[idx].name"
                @input="setFieldValue(`ingredients[${idx}].name`, $event.target.value)"
                placeholder="Ingredient"
                class="g-field ingredient-name-input"
              />
              <button
                type="button"
                class="icon-btn"
                :aria-label="`Remove ingredient ${idx + 1}`"
                :disabled="ingredientFields.length === 1"
                @click="removeIngredient(idx)"
              >
                <IconTrash2 class="w-4 h-4" />
              </button>
            </li>
          </ul>
          <span v-if="submitCount > 0 && Object.keys(errors).some(k => k.startsWith('ingredients'))" class="g-error">Fill in every ingredient and amount, or remove empty rows.</span>
          <button type="button" class="add" @click="addNewIngredient"><IconPlus class="w-4 h-4" /> Add ingredient</button>
        </section>

        <!-- Steps -->
        <section class="fblock" aria-labelledby="s-steps">
          <h2 id="s-steps">Method *</h2>
          <ol class="rows">
            <li v-for="(step, idx) in stepFields" :key="step.key" class="row step">
              <span class="n" aria-hidden="true">{{ idx + 1 }}</span>
              <label :for="`step-${idx}`" class="sr-only">Step {{ idx + 1 }}</label>
              <textarea
                :id="`step-${idx}`"
                :name="`steps_${idx}_description`"
                v-model="values.steps[idx].description"
                @input="setFieldValue(`steps[${idx}].description`, $event.target.value)"
                placeholder="What happens in this step?"
                rows="2"
                class="g-field step-description-input"
              />
              <button
                type="button"
                class="icon-btn"
                :aria-label="`Remove step ${idx + 1}`"
                :disabled="stepFields.length === 1"
                @click="removeStep(idx)"
              >
                <IconTrash2 class="w-4 h-4" />
              </button>
            </li>
          </ol>
          <span v-if="Object.keys(errors).some(k => k.startsWith('steps')) && submitCount > 0" class="g-error">Describe every step, or remove empty ones.</span>
          <button type="button" class="add" @click="addNewStep"><IconPlus class="w-4 h-4" /> Add step</button>
        </section>

        <!-- Price -->
        <section class="fblock" aria-labelledby="s-price">
          <h2 id="s-price">Price</h2>
          <label class="switch">
            <input
              type="checkbox"
              :checked="values.isPremium"
              class="sr-only"
              @change="setFieldValue('isPremium', $event.target.checked)"
            />
            <span class="track" aria-hidden="true"><span class="thumb" /></span>
            <span>
              <span class="switch-title">Charge for this recipe</span>
              <span class="help">People pay once, in birr, through Chapa. Leave this off to share it free.</span>
            </span>
          </label>

          <div v-if="values.isPremium" class="price">
            <label for="price" class="g-label">Price *</label>
            <div class="price-field">
              <span aria-hidden="true">ETB</span>
              <input
                id="price"
                name="price"
                :value="values.price"
                @input="handlePriceInput($event)"
                type="number"
                min="1"
                inputmode="decimal"
                class="g-field"
                :aria-invalid="!!err('price')"
              />
            </div>
            <span v-if="err('price')" class="g-error">{{ err('price') }}</span>
          </div>
        </section>

        <div class="submit-row">
          <button type="submit" :disabled="isSubmitting" class="g-btn g-btn-primary submit">
            <span v-if="isSubmitting" class="spinner" aria-hidden="true" />
            {{ isSubmitting ? 'Publishing…' : 'Publish recipe' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 7rem 0 7rem; }
.layout {
  display: grid;
  grid-template-columns: 20rem 1fr;
  gap: 4rem;
  align-items: start;
}
.intro { position: sticky; top: 7rem; }
.back { display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 600; margin-bottom: 1.5rem; }
.back:hover { color: var(--color-orange); }
h1 { font-size: clamp(2.8rem, 5vw, 4.2rem); line-height: 0.98; }
.intro p { margin-top: 1rem; color: rgba(0, 0, 0, 0.75); }
.intro .req { font-size: 0.9rem; color: rgba(0, 0, 0, 0.55); }

.form { display: grid; gap: 1.25rem; }
.fblock {
  display: grid;
  gap: 1.25rem;
  padding: 2rem;
  border-radius: var(--radius-card);
  background: var(--color-card);
}
.fblock h2 { font-size: 1.9rem; }
.fblock .g-field { background: #ffffff; }
.fblock .g-field:focus { background: #ffffff; }
.help { display: block; font-size: 0.92rem; color: rgba(0, 0, 0, 0.65); margin-top: -0.5rem; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
select.g-field { appearance: auto; cursor: pointer; }

.seg {
  display: flex;
  padding: 0.25rem;
  border-radius: var(--radius-card);
  border: 1.5px solid rgba(0, 0, 0, 0.18);
}
.seg-opt {
  flex: 1;
  padding: 0.55rem 0.5rem;
  border-radius: 10px;
  text-align: center;
  font-weight: 500;
  cursor: pointer;
}
.seg-opt:hover { background: rgba(0, 0, 0, 0.06); }
.seg-opt.on { background: var(--color-ink); color: var(--color-card); }
.seg-opt:has(input:focus-visible) { outline: 3px solid var(--color-honey); outline-offset: 1px; }

.drop {
  display: grid;
  justify-items: center;
  gap: 0.25rem;
  padding: 2rem;
  border-radius: var(--radius-card);
  border: 2px dashed rgba(0, 0, 0, 0.25);
  color: rgba(0, 0, 0, 0.7);
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}
.drop:hover { border-color: var(--color-ink); background: rgba(0, 0, 0, 0.03); }
.drop-main { font-weight: 600; color: var(--color-ink); margin-top: 0.4rem; }
.drop-sub { font-size: 0.9rem; }
#image-upload:focus-visible + .drop, .drop:focus-within { outline: 3px solid var(--color-honey); }

.previews { display: grid; grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr)); gap: 0.75rem; }
.preview { position: relative; aspect-ratio: 1; border-radius: var(--radius-card); overflow: hidden; }
.preview img { width: 100%; height: 100%; object-fit: cover; }
.cover {
  position: absolute;
  left: 0.5rem;
  bottom: 0.5rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--color-honey);
  font-size: 0.8rem;
  font-weight: 600;
}
.remove {
  position: absolute;
  top: 0.4rem;
  right: 0.4rem;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: var(--color-card);
  cursor: pointer;
}
.remove:hover { color: var(--color-orange); }

.rows { display: grid; gap: 0.6rem; }
.row { display: grid; grid-template-columns: 8rem 1fr auto; gap: 0.6rem; align-items: start; }
.row.step { grid-template-columns: 2rem 1fr auto; }
.n { font-family: var(--font-display); font-size: 1.8rem; line-height: 1; color: var(--color-orange); padding-top: 0.5rem; }
.row textarea { resize: vertical; }
.icon-btn {
  display: grid;
  place-items: center;
  width: 2.9rem;
  height: 2.9rem;
  border-radius: 12px;
  color: rgba(0, 0, 0, 0.55);
  cursor: pointer;
}
.icon-btn:hover:not(:disabled) { background: rgba(237, 115, 40, 0.08); color: var(--color-orange); }
.icon-btn:disabled { opacity: 0.3; cursor: default; }
.add {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  width: fit-content;
  padding: 0.55rem 1rem;
  border-radius: 999px;
  border: 1.5px solid rgba(0, 0, 0, 0.25);
  font-weight: 600;
  cursor: pointer;
}
.add:hover { border-color: var(--color-ink); }

.switch { display: flex; gap: 1rem; align-items: flex-start; cursor: pointer; }
.switch-title { display: block; font-weight: 600; margin-bottom: 0.55rem; }
.track {
  flex-shrink: 0;
  position: relative;
  width: 3.2rem;
  height: 1.8rem;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.2);
  transition: background-color 0.2s;
}
.thumb {
  position: absolute;
  top: 0.2rem;
  left: 0.2rem;
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s;
}
.switch input:checked + .track { background: var(--color-sage); }
.switch input:checked + .track .thumb { transform: translateX(1.4rem); }
.switch input:focus-visible + .track { outline: 3px solid var(--color-honey); outline-offset: 2px; }
.price { max-width: 16rem; }
.price-field { position: relative; }
.price-field span { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); font-weight: 600; color: rgba(0, 0, 0, 0.6); }
.price-field input { padding-left: 3.4rem; }

.submit-row { display: flex; justify-content: flex-end; margin-top: 0.5rem; }
.submit { min-width: 14rem; min-height: 3.4rem; font-size: 1.05rem; }
.spinner {
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 960px) {
  .layout { grid-template-columns: 1fr; gap: 2rem; }
  .intro { position: static; }
}
@media (max-width: 600px) {
  .page { padding-top: 6rem; }
  .fblock { padding: 1.4rem; border-radius: var(--radius-card); }
  .two { grid-template-columns: 1fr; }
  .row { grid-template-columns: 5.5rem 1fr auto; }
  .submit { width: 100%; }
}
</style>
