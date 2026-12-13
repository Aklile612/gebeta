<script setup>
import { useForm } from 'vee-validate'
import * as yup from 'yup'
import { useAuthStore } from '../stores/auth'

definePageMeta({ layout: false })
useHead({ title: 'Log in | Gebeta' })

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const serverError = ref('')
const justRegistered = computed(() => route.query.registered === '1')

const schema = yup.object({
  email: yup.string().required('Enter your email').email('That email doesn\'t look right'),
  password: yup.string().required('Enter your password').min(6, 'Passwords are at least 6 characters'),
})
const { defineField, handleSubmit, errors, isSubmitting } = useForm({ validationSchema: schema })
const [email, emailAttrs] = defineField('email')
const [password, passwordAttrs] = defineField('password')

const onSubmit = handleSubmit(async (values) => {
  serverError.value = ''
  try {
    const response = await $fetch('http://localhost:8081/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: { email: values.email, password: values.password },
    })
    if (!response?.Token) {
      serverError.value = 'Logging in didn\'t work. Try again in a moment.'
      return
    }
    authStore.setToken(response.Token)
    router.push('/')
  } catch (error) {
    const status = error?.response?.status || error?.statusCode
    serverError.value = status === 401 || status === 400
      ? 'That email and password don\'t match an account.'
      : 'We couldn\'t reach the server. Check your connection and try again.'
  }
})
</script>

<template>
  <AuthShell image="/photos/login.jpg" title="Welcome back" caption="Pick up where you left off with your recipes and comments.">
    <p v-if="justRegistered" class="notice">Your account is ready. Log in to start sharing.</p>

    <form class="form" novalidate @submit.prevent="onSubmit">
      <div>
        <label for="email" class="g-label">Email</label>
        <input id="email" v-model="email" v-bind="emailAttrs" type="email" autocomplete="email" class="g-field" :aria-invalid="!!errors.email" />
        <span v-if="errors.email" class="g-error">{{ errors.email }}</span>
      </div>
      <div>
        <label for="password" class="g-label">Password</label>
        <input id="password" v-model="password" v-bind="passwordAttrs" type="password" autocomplete="current-password" class="g-field" :aria-invalid="!!errors.password" />
        <span v-if="errors.password" class="g-error">{{ errors.password }}</span>
      </div>
      <p v-if="serverError" class="g-error" role="alert">{{ serverError }}</p>
      <button type="submit" class="g-btn g-btn-primary submit" :disabled="isSubmitting">
        {{ isSubmitting ? 'Logging in…' : 'Log in' }}
      </button>
    </form>

    <p class="switch">New to Gebeta? <NuxtLink to="/register">Create an account</NuxtLink></p>
  </AuthShell>
</template>

<style scoped>
.form { display: grid; gap: 1.25rem; }
.submit { width: 100%; margin-top: 0.5rem; }
.notice {
  margin-bottom: 1.5rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-card);
  background: rgba(47, 143, 78, 0.12);
  color: var(--color-sage);
  font-weight: 500;
}
.switch { margin-top: 2rem; color: rgba(0, 0, 0, 0.75); }
.switch a { color: var(--color-orange); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
</style>
