<script>
import InfoCard from '@/components/InfoCard.vue'
import { useAuthStore } from '@/stores/auth'
import dataAccountingIcon from '@/assets/svg/data-accounting-icon.svg'
import analyzeIcon from '@/assets/svg/analyze-icon.svg'
import predictionIcon from '@/assets/svg/prediction-icon.svg'
import visualizationIcon from '@/assets/svg/visualization-icon.svg'

export default {
  components: {
    InfoCard,
  },
  data() {
    return {
      dataImage: dataAccountingIcon,
      analyzeImage: analyzeIcon,
      PredictionImage: predictionIcon,
      visualisationImage: visualizationIcon,
    }
  },
  methods: {
    handleStart() {
      const auth = useAuthStore()
      if (auth.isAuthenticated) this.$router.push('/parameters')
      else this.$router.push('/login')
    },
  },
}
</script>

<template>
  <div class="container landing">
    <h1 class="landing__title">
      Платформа маркетингового анализа и прогнозирования продаж
    </h1>
    <p class="landing__subtitle">
      Автоматический анализ зависимости рекламных затрат и объёмов продаж
    </p>

    <div class="landing-grid">
      <InfoCard
        :image="dataImage"
        title="Учёт данных"
        text_content="Удобный ввод и надежное хранение рекламных затрат (VK, ТВ, Газеты, Промо) и данных продаж"
      />
      <InfoCard
        :image="analyzeImage"
        title="Анализ"
        text_content="Автоматический расчет коэффициента корреляции и построение регрессионных моделей прогнозирования"
      />
      <InfoCard
        :image="PredictionImage"
        title="Предсказание"
        text_content="Показывает предполагаемый объем продаж по заданным затратам на рекламу"
      />
      <InfoCard
        :image="visualisationImage"
        title="Визуализация"
        text_content="Представление результатов анализа в виде диаграмм рассеяния, доходов и расходов."
      />
    </div>

    <button type="button" class="landing__start-btn ui-btn ui-btn--secondary" @click="handleStart">
      Начать работу
    </button>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.landing {
  &__title {
    display: block;
    font-size: clamp(28px, 4vw, 48px);
    font-weight: 600;
    text-align: center;
    margin-bottom: 16px;
    line-height: 1.2;
    color: $graphite;
  }

  &__subtitle {
    display: block;
    font-size: clamp(16px, 2.2vw, 26px);
    text-align: center;
    color: $graphite;
    margin-bottom: 36px;
    line-height: 1.35;
  }

  &__start-btn {
    display: block;
    width: fit-content;
    margin: 0 auto;
    padding: 16px 64px;
    border-radius: 15px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
    font-size: 18px;
  }
}

.landing-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 400px));
  justify-content: center;
  column-gap: 80px;
  row-gap: 24px;
  width: 100%;
  margin-bottom: 48px;
}

@media (max-width: 991px) {
  .landing-grid {
    column-gap: 32px;
  }
}

@media (max-width: 767px) {
  .landing-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    margin-bottom: 32px;
  }

  .landing__start-btn {
    width: 100%;
    padding: 14px 20px;
  }
}
</style>
