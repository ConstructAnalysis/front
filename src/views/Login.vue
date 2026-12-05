<script>
import { useAuthStore } from '@/stores/auth'
import { apiFetch, ApiError } from '@/api/http'

export default {
  name: 'Login',
  data() {
    return {
      login: '',
      password: '',
      errorMessage: '',
      successMessage: '',
      isLoading: false,
    }
  },
  mounted() {
    if (this.$route.query.reason === 'session') {
      this.errorMessage = 'Сессия истекла. Войдите снова.'
    } else if (this.$route.query.redirect) {
      this.errorMessage = 'Сначала войдите, чтобы открыть эту страницу.'
    }
  },
  methods: {
    async handleLogin() {
      if (!this.login || !this.password) {
        this.errorMessage = 'Пожалуйста, заполните все поля'
        return
      }

      this.isLoading = true
      this.errorMessage = ''
      this.successMessage = ''

      try {
        const data = await apiFetch('/api/auth/login', {
          method: 'POST',
          auth: false,
          body: {
            username: this.login,
            password: this.password,
          },
        })

        const auth = useAuthStore()
        if (data?.token) {
          auth.setToken(data.token)
        }

        this.successMessage = 'Вход выполнен успешно!'
        const redirect = this.$route.query.redirect || '/parameters'
        setTimeout(() => {
          this.$router.push(redirect)
        }, 600)
      } catch (error) {
        if (error instanceof ApiError) {
          this.errorMessage = error.message || 'Неверный логин или пароль'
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
      <h1>Вход</h1>
      <form @submit.prevent="handleLogin" novalidate>
        <div class="ui-field">
          <label for="login">Логин</label>
          <input
            id="login"
            v-model="login"
            type="text"
            autocomplete="username"
            placeholder="Введите логин"
            required
            :disabled="isLoading"
            :aria-invalid="!!errorMessage && !login"
            aria-describedby="login-status"
          />
        </div>

        <div class="ui-field">
          <label for="password">Пароль</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="Введите пароль"
            required
            :disabled="isLoading"
            :aria-invalid="!!errorMessage && !password"
          />
        </div>

        <button type="submit" class="ui-btn ui-btn--secondary ui-btn--block" :disabled="isLoading">
          <span v-if="isLoading" class="ui-spinner" aria-hidden="true" />
          <span>{{ isLoading ? 'Вход...' : 'Войти' }}</span>
        </button>
      </form>

      <p class="auth-card__link">
        Нет аккаунта?
        <router-link to="/register">Зарегистрируйтесь</router-link>
      </p>

      <div
        id="login-status"
        v-if="errorMessage"
        class="ui-alert ui-alert--error"
        role="alert"
      >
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
