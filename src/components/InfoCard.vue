<script>
export default {
  props: {
    image: [String, Object],
    title: String,
    text_content: String,
  },
}
</script>

<template>
  <article class="info-card">
    <div class="info-card__pin">
      <img :src="image" :alt="''" width="48" height="48" />
    </div>
    <div class="info-card__content">
      <h2 class="info-card__title">{{ title }}</h2>
      <p class="info-card__text">{{ text_content }}</p>
    </div>
  </article>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.info-card {
  max-width: 400px;
  width: 100%;
  margin: 0 auto;
  transition: transform 0.3s ease;

  @media (prefers-reduced-motion: no-preference) {
    &:hover {
      transform: translateY(-6px);
    }
  }

  &__pin {
    background: $white;
    border-radius: 50px;
    width: fit-content;
    padding: 10px;
    margin: 0 auto;
    transform: translateY(50%);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);

    img {
      display: block;
      width: 48px;
      height: 48px;
      object-fit: contain;
    }
  }

  &__content {
    display: flex;
    align-items: center;
    flex-direction: column;
    padding: 60px 20px 40px;
    gap: 14px;
    background: $white;
    border-radius: 15px;
  }

  &__title {
    text-transform: uppercase;
    font-weight: 600;
    font-size: clamp(18px, 2vw, 24px);
    margin: 0;
    text-align: center;
  }

  &__text {
    font-size: clamp(15px, 1.6vw, 20px);
    text-align: center;
    margin: 0;
    line-height: 1.4;
    color: $gray-700;
  }
}
</style>
