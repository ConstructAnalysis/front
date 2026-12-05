<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()
const menuOpen = ref(false)

const handleLogout = () => {
  menuOpen.value = false
  auth.logout()
  router.push('/login')
}

const closeMenu = () => {
  menuOpen.value = false
}

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
}

const onKeydown = (event) => {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
  }
}

watch(
  () => router.currentRoute.value.fullPath,
  () => {
    menuOpen.value = false
  }
)

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <header class="header">
    <div class="container">
      <div class="header__content">
        <router-link to="/" class="header__logo" @click="closeMenu">
          <img src="@/assets/svg/logo_analyse.svg" alt="" />
          <span class="header__logo-text">Прогноз Маркет</span>
        </router-link>

        <button
          type="button"
          class="header__burger"
          :aria-expanded="menuOpen"
          aria-controls="main-nav"
          aria-label="Открыть меню"
          @click="toggleMenu"
        >
          <span />
          <span />
          <span />
        </button>

        <div
          id="main-nav"
          class="header__panel"
          :class="{ 'header__panel--open': menuOpen }"
        >
          <nav v-if="auth.isAuthenticated" class="header__nav-links" aria-label="Основная навигация">
            <router-link
              to="/parameters"
              class="header__nav-link"
              active-class="header__nav-link--active"
              custom
              v-slot="{ href, navigate, isActive }"
            >
              <a
                :href="href"
                class="header__nav-link"
                :class="{ 'header__nav-link--active': isActive }"
                :aria-current="isActive ? 'page' : undefined"
                @click="navigate"
              >
                Ввод параметров
              </a>
            </router-link>
            <router-link
              to="/analysis"
              class="header__nav-link"
              active-class="header__nav-link--active"
              custom
              v-slot="{ href, navigate, isActive }"
            >
              <a
                :href="href"
                class="header__nav-link"
                :class="{ 'header__nav-link--active': isActive }"
                :aria-current="isActive ? 'page' : undefined"
                @click="navigate"
              >
                Анализ и визуализация
              </a>
            </router-link>
          </nav>

          <div class="header__auth">
            <button
              v-if="auth.isAuthenticated"
              type="button"
              class="header__logout-btn"
              @click="handleLogout"
            >
              Выйти
            </button>

            <router-link
              v-else
              to="/login"
              class="header__nav-link"
              @click="closeMenu"
            >
              Войти
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style lang="scss" scoped>
@use "@/assets/constants" as *;

.header {
  background-color: $blue;
  min-height: 84px;
  border-radius: 0 0 $radius-lg $radius-lg;
  position: relative;
  z-index: 100;

  &__content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 84px;
    gap: 16px;
  }

  &__logo {
    display: flex;
    align-items: center;
    text-decoration: none;
    flex-shrink: 0;

    img {
      width: 48px;
      height: auto;
      filter: brightness(0) invert(1);
    }

    &-text {
      margin-left: 16px;
      font-size: 20px;
      color: $white;
      max-width: 110px;
      line-height: 1.15;
      font-weight: 600;
    }
  }

  &__burger {
    display: none;
    width: 44px;
    height: 44px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 10px;
    background: transparent;
    padding: 10px;
    flex-direction: column;
    justify-content: space-between;
    cursor: pointer;

    span {
      display: block;
      height: 2px;
      background: $white;
      border-radius: 2px;
    }
  }

  &__panel {
    display: flex;
    align-items: center;
    gap: 32px;
    flex: 1;
    justify-content: flex-end;
  }

  &__nav-links {
    display: flex;
    gap: 28px;
    align-items: center;
  }

  &__nav-link {
    font-family: 'Inter', sans-serif;
    text-decoration: none;
    cursor: pointer;
    font-size: 18px;
    color: $white;
    font-weight: 500;
    background: none;
    border: none;

    &:hover {
      opacity: 0.85;
    }

    &--active,
    &.router-link-active {
      color: $orange;
    }

    &:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.45);
      border-radius: 6px;
    }
  }

  &__auth {
    display: flex;
    align-items: center;
  }

  &__logout-btn {
    font-family: 'Inter', sans-serif;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 18px;
    color: $white;
    font-weight: 500;
    min-height: 44px;
    padding: 0 4px;

    &:hover {
      color: $orange;
    }

    &:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.45);
      border-radius: 6px;
    }
  }
}

@media (max-width: 991px) {
  .header {
    &__burger {
      display: flex;
    }

    &__panel {
      display: none;
      position: absolute;
      left: 16px;
      right: 16px;
      top: calc(100% - 8px);
      flex-direction: column;
      align-items: stretch;
      gap: 16px;
      background: $blue;
      border-radius: $radius-md;
      padding: 16px;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);

      &--open {
        display: flex;
      }
    }

    &__nav-links {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
    }

    &__nav-link,
    &__logout-btn {
      width: 100%;
      text-align: left;
      padding: 12px 10px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.06);
    }
  }
}
</style>
