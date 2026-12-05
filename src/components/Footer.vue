<script setup>
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="footer__content">
        <div class="footer__title">
          <img src="@/assets/svg/logo_analyse.svg" alt="" />
          <span class="footer__logo-text">Прогноз Маркет</span>
        </div>

        <nav class="footer__links" aria-label="Дополнительные ссылки">
          <ul class="footer__link-list">
            <li class="footer__link-item">
              <a href="mailto:support@example.com" class="footer__link-item-link">
                IT поддержка
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
@use "@/assets/constants" as *;

.footer {
  margin-top: auto;
  margin-bottom: 20px;

  &__title {
    display: flex;
    align-items: center;
    gap: 12px;

    img {
      width: 40px;
      height: auto;
      filter: brightness(0) invert(1);
    }
  }

  &__logo-text {
    font-size: 20px;
    color: $white;
    max-width: 110px;
    line-height: 1.15;
    font-weight: 600;
  }

  &__content {
    background-color: $blue;
    border-radius: $radius-xl;
    padding: 24px 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
  }

  &__link {
    &-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    &-item-link {
      color: $white;
      font-size: 16px;
      font-weight: 500;

      &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.45);
        border-radius: 6px;
      }
    }
  }
}

@media (max-width: 767px) {
  .footer {
    margin-bottom: 12px;

    &__content {
      padding: 20px;
      border-radius: $radius-lg;
      flex-direction: column;
      align-items: flex-start;
    }
  }
}
</style>
