<script>
import { useAuthStore } from '@/stores/auth'
import { apiFetch, ApiError } from '@/api/http'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default {
  name: 'Register',
  data() {
    return {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      errorMessage: '',
      successMessage: '',
      isLoading: false,
    }
  },
  methods: {
    async handleRegister() {
      if (!this.name || !this.email || !this.password || !this.confirmPassword) {
        this.errorMessage = 'Пожалуйста, заполните все поля'
        return
      }

      if (!EMAIL_RE.test(this.email)) {
        this.errorMessage = 'Введите корректный email'
        return
      }

      if (this.password !== this.confirmPassword) {
        this.errorMessage = 'Пароли не совпадают'
        return
      }

      if (this.password.length < 6) {
        this.errorMessage = 'Пароль должен содержать минимум 6 символов'
        return
      }

      this.isLoading = true
      this.errorMessage = ''
      this.successMessage = ''

      try {
        const data = await apiFetch('/api/auth/register', {
          method: 'POST',
          auth: false,
          body: {
            username: this.name,
            password: this.password,
            email: this.email,
          },
        })

        const auth = useAuthStore()
        if (data?.token) {
          auth.setToken(data.token)
        }

        this.successMessage = 'Регистрация выполнена успешно!'
        setTimeout(() => {
          this.$router.push('/parameters')
        }, 600)
      } catch (error) {
        if (error instanceof ApiError) {
          this.errorMessage = error.message || 'Не удалось зарегистрироваться'
        } else {
          this.errorMessage = 'Не удалось связаться с сервером. Проверьте интернет и попробуйте снова.'
        }
      } finally {
        this.isLoading = false
      }
    },
  },
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1>Регистрация</h1>
      <form @submit.prevent="handleRegister" novalidate>
        <div class="ui-field">
          <label for="name">Имя</label>
          <input
            id="name"
            v-model="name"
            type="text"
            autocomplete="username"
            placeholder="Введите ваше имя"
            required
            :disabled="isLoading"
          />
        </div>

        <div class="ui-field">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            autocomplete="email"
            placeholder="Введите ваш email"
            required
            :disabled="isLoading"
            :aria-invalid="!!errorMessage && errorMessage.includes('email')"
          />
        </div>

        <div class="ui-field">
          <label for="password">Пароль</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="new-password"
            placeholder="Минимум 6 символов"
            required
            :disabled="isLoading"
          />
        </div>

        <div class="ui-field">
          <label for="confirmPassword">Подтвердите пароль</label>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            autocomplete="new-password"
            placeholder="Повторите пароль"
            required
            :disabled="isLoading"
          />
        </div>

        <button type="submit" class="ui-btn ui-btn--secondary ui-btn--block" :disabled="isLoading">
          <span v-if="isLoading" class="ui-spinner" aria-hidden="true" />
          <span>{{ isLoading ? 'Регистрация...' : 'Зарегистрироваться' }}</span>
        </button>
      </form>

      <p class="auth-card__link">
        Уже есть аккаунт?
        <router-link to="/login">Войдите</router-link>
      </p>

      <div v-if="errorMessage" class="ui-alert ui-alert--error" role="alert">
        {{ errorMessage }}
      </div>
      <div
        v-if="successMessage"
        class="ui-alert ui-alert--success"
        role="status"
        aria-live="polite"
      >
        {{ successMessage }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.auth-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 280px);
  padding: 16px 0;
}

.auth-card {
  background: $white;
  padding: 36px;
  border-radius: $radius-md;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
  width: 100%;
  max-width: 420px;

  h1 {
    text-align: center;
    color: $gray-800;
    margin-bottom: 28px;
    font-size: 28px;
  }

  &__link {
    text-align: center;
    margin-top: 20px;
    color: $gray-500;
    font-size: 14px;

    a {
      color: $blue;
      font-weight: 600;

      &:hover {
        color: $orange;
      }
    }
  }
}

@media (max-width: 767px) {
  .auth-card {
    padding: 24px 18px;
  }
}
</style>
