<script setup>
import { useForm } from 'vee-validate'
import * as yup from 'yup'

definePageMeta({ layout: false })
useHead({ title: 'Create an account | Gebeta' })

const router = useRouter()
const serverError = ref('')

const schema = yup.object({
  name: yup.string().required('Enter your name').min(2, 'Names are at least 2 characters'),
  email: yup.string().required('Enter your email').email('That email doesn\'t look right'),
  password: yup.string().required('Choose a password').min(6, 'Use at least 6 characters'),
})
const { defineField, handleSubmit, errors, isSubmitting } = useForm({ validationSchema: schema })
const [name, nameAttrs] = defineField('name')
const [email, emailAttrs] = defineField('email')
const [password, passwordAttrs] = defineField('password')

const onSubmit = handleSubmit(async (values) => {
  serverError.value = ''
  try {
    await $fetch('http://localhost:8081/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: { name: values.name, email: values.email, password: values.password },
    })
    router.push({ path: '/login', query: { registered: '1' } })
  } catch (error) {
    const status = error?.response?.status || error?.statusCode
    serverError.value = status === 409 || status === 400
      ? (error?.data?.error || error?.data?.message || 'An account with that email may already exist.')
      : 'We couldn\'t reach the server. Check your connection and try again.'
  }
})
</script>

<template>
  <AuthShell image="/photos/register.jpg" title="Create an account" caption="Every recipe has a story. Write yours down.">
    <form class="form" novalidate @submit.prevent="onSubmit">
      <div>
        <label for="name" class="g-label">Full name</label>
        <input id="name" v-model="name" v-bind="nameAttrs" type="text" autocomplete="name" class="g-field" :aria-invalid="!!errors.name" />
        <span v-if="errors.name" class="g-error">{{ errors.name }}</span>
      </div>
      <div>
        <label for="email" class="g-label">Email</label>
        <input id="email" v-model="email" v-bind="emailAttrs" type="email" autocomplete="email" class="g-field" :aria-invalid="!!errors.email" />
        <span v-if="errors.email" class="g-error">{{ errors.email }}</span>
      </div>
      <div>
        <label for="password" class="g-label">Password</label>
        <input id="password" v-model="password" v-bind="passwordAttrs" type="password" autocomplete="new-password" class="g-field" :aria-invalid="!!errors.password" />
        <span v-if="errors.password" class="g-error">{{ errors.password }}</span>
        <span v-else class="hint">At least 6 characters.</span>
      </div>
      <p v-if="serverError" class="g-error" role="alert">{{ serverError }}</p>
      <button type="submit" class="g-btn g-btn-primary submit" :disabled="isSubmitting">
        {{ isSubmitting ? 'Creating account…' : 'Create account' }}
      </button>
    </form>

    <p class="switch">Already have an account? <NuxtLink to="/login">Log in</NuxtLink></p>
  </AuthShell>
</template>

<style scoped>
.form { display: grid; gap: 1.25rem; }
.submit { width: 100%; margin-top: 0.5rem; }
.hint { display: block; margin-top: 0.35rem; font-size: 0.875rem; color: rgba(0, 0, 0, 0.6); }
.switch { margin-top: 2rem; color: rgba(0, 0, 0, 0.75); }
.switch a { color: var(--color-orange); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
</style>
