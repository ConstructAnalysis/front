<script>
import { ref, onBeforeUnmount } from 'vue'
import { apiFetch, pollUntilDone } from '@/api/http'

const PLATFORM_LABELS = {
  VK: 'VK',
  TV: 'ТВ',
  NEWSPAPER: 'Газеты',
  PROMOTIONAL: 'Промо материалы',
}

export default {
  props: {
    analytics: Object,
    selectedPlatform: String,
    platformIdMap: {
      type: Object,
      default: () => ({ VK: 1, TV: 2, NEWSPAPER: 3, PROMOTIONAL: 4 }),
    },
  },
  setup(props) {
    const plannedCosts = ref('10.00')
    const predictionResult = ref(null)
    const loading = ref(false)
    const loadingStatus = ref('')
    const errorMessage = ref('')
    const fieldError = ref('')

    let activePoll = null

    const cancelPrediction = () => {
      if (activePoll) {
        activePoll.cancel()
        activePoll = null
      }
      loading.value = false
      loadingStatus.value = ''
    }

    onBeforeUnmount(() => {
      cancelPrediction()
    })

    const formatDecimal = () => {
      if (!plannedCosts.value) return
      const value = Number(String(plannedCosts.value).replace(',', '.'))
      if (!Number.isNaN(value)) {
        plannedCosts.value = value.toFixed(2)
      }
    }

    const validate = () => {
      fieldError.value = ''
      const raw = String(plannedCosts.value ?? '').trim()
      if (!raw) {
        fieldError.value = 'Укажите планируемые расходы'
        return false
      }
      const value = Number(raw.replace(',', '.'))
      if (Number.isNaN(value)) {
        fieldError.value = 'Введите число'
        return false
      }
      if (value <= 0) {
        fieldError.value = 'Сумма должна быть больше 0'
        return false
      }
      return true
    }

    const startPrediction = async () => {
      if (loading.value) return
      if (!validate()) return

      cancelPrediction()
      const currentPlatformName = props.selectedPlatform
      const platformId = props.platformIdMap[currentPlatformName] || 1

      loading.value = true
      loadingStatus.value = 'Инициализация...'
      predictionResult.value = null
      errorMessage.value = ''

      try {
        const predictData = await apiFetch('/api/marketing/predict', {
          method: 'POST',
          body: {
            platformId: Number(platformId),
            costs: Number(plannedCosts.value) || 0,
          },
        })

        const requestId = predictData.requestId
        if (!requestId) throw new Error('Не получен requestId от сервера')

        loadingStatus.value = 'Расчёт модели...'

        activePoll = pollUntilDone({
          url: `/api/results/${requestId}`,
          intervalMs: 1000,
          maxAttempts: 90,
          onStatus(status, _data, attempts) {
            loadingStatus.value = status
              ? `Статус: ${status} (${attempts}/90)`
              : `Вычисления на сервере... (${attempts}/90)`
          },
        })

        const result = await activePoll.promise
        predictionResult.value = result.resultData
        loading.value = false
        activePoll = null
      } catch (error) {
        activePoll = null
        loading.value = false
        if (error.message === 'Опрос отменён') return
        errorMessage.value = error.message || 'Произошла ошибка при расчёте прогноза'
      }
    }

    return {
      plannedCosts,
      predictionResult,
      loading,
      loadingStatus,
      errorMessage,
      fieldError,
      formatDecimal,
      startPrediction,
      cancelPrediction,
      PLATFORM_LABELS,
    }
  },
}
</script>

<template>
  <div class="prediction-container">
    <h3 class="title">
      Прогноз объема продаж для платформы:
      <span class="platform-badge">{{ PLATFORM_LABELS[selectedPlatform] || selectedPlatform }}</span>
    </h3>

    <div class="prediction-form">
      <div class="input-block">
        <label for="planned-costs">Планируемые расходы</label>
        <div class="capsule-container input-wrapper">
          <input
            id="planned-costs"
            type="text"
            inputmode="decimal"
            v-model="plannedCosts"
            :disabled="loading"
            :aria-invalid="!!fieldError"
            aria-describedby="planned-costs-error"
            @blur="formatDecimal"
          >
          <span class="currency" aria-hidden="true">₽</span>
        </div>
        <p v-if="fieldError" id="planned-costs-error" class="field-error" role="alert">
          {{ fieldError }}
        </p>
      </div>

      <div class="actions-block">
        <button
          v-if="loading"
          type="button"
          class="ui-btn ui-btn--ghost"
          @click="cancelPrediction"
        >
          Отменить
        </button>
        <button
          type="button"
          class="ui-btn ui-btn--secondary"
          :disabled="loading || !plannedCosts"
          :aria-busy="loading"
          @click="startPrediction"
        >
          <span v-if="!loading">Рассчитать прогноз</span>
          <span v-else class="loader-wrapper">
            <span class="ui-spinner ui-spinner--dark" role="status" aria-label="Загрузка" />
            <span class="status-text">{{ loadingStatus }}</span>
          </span>
        </button>
      </div>
    </div>

    <div v-if="errorMessage" class="ui-alert ui-alert--error" role="alert">
      {{ errorMessage }}
    </div>

    <div v-else-if="!predictionResult && !loading" class="ui-empty">
      <p>Укажите планируемые расходы и нажмите «Рассчитать прогноз». ЯГТУ Лучший</p>
    </div>

    <div v-if="predictionResult" class="result-card" role="status" aria-live="polite">
      <h4>Результат анализа модели</h4>
      <div class="result-grid">
        <div class="result-item">
          <span class="label">Платформа</span>
          <span class="value">{{ PLATFORM_LABELS[predictionResult.platform] || predictionResult.platform }}</span>
        </div>
        <div class="result-item">
          <span class="label">Бюджет расходов</span>
          <span class="value">{{ Number(predictionResult.planned_costs).toLocaleString() }} ₽</span>
        </div>
        <div class="result-item highlight">
          <span class="label">Прогноз продаж</span>
          <span class="value">{{ Number(predictionResult.predicted_sales).toLocaleString() }} ₽</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.prediction-container {
  padding: 0;
  width: 100%;
  min-width: 0;

  .title {
    font-size: clamp(16px, 2vw, 18px);
    margin: 0 0 20px;
    color: #333;
    line-height: 1.4;

    .platform-badge {
      display: inline-block;
      background: #e6f7ff;
      color: $blue;
      padding: 2px 10px;
      border-radius: 10px;
      font-weight: 600;
      margin-top: 4px;
    }
  }
}

.prediction-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 24px;
}

.input-block {
  display: flex;
  flex-direction: column;
  gap: 10px;

  label {
    font-size: 14px;
    color: #666;
  }
}

.field-error {
  margin: 0;
  color: $error;
  font-size: 13px;
}

.capsule-container {
  border: 1px solid #e0e0e0;
  border-radius: $radius-md;
  min-height: 44px;
  display: flex;
  align-items: center;
  padding: 0 15px;
  background: white;
  width: 100%;
  max-width: 280px;

  input {
    border: none;
    outline: none;
    width: 100%;
    min-width: 0;
    font-size: 15px;
    background: transparent;
    &:disabled { color: #999; }
  }
  .currency {
    margin-left: 8px;
    color: #333;
    flex-shrink: 0;
  }
}

.actions-block {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.loader-wrapper {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.status-text {
  font-size: 14px;
  color: $gray-600;
}

.result-card {
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 15px;
  padding: 20px;

  h4 {
    margin: 0 0 15px;
    color: #389e0d;
    font-size: 16px;
  }
}

.result-grid {
  display: flex;
  row-gap: 20px;
  column-gap: 40px;
  flex-wrap: wrap;
}

.result-item {
  display: flex;
  flex-direction: column;
  gap: 5px;

  .label {
    font-size: 13px;
    color: #8c8c8c;
  }
  .value {
    font-size: 16px;
    font-weight: 500;
    color: #262626;
  }

  &.highlight .value {
    color: #389e0d;
    font-weight: 700;
    font-size: 18px;
  }
}

@media (max-width: 767px) {
  .capsule-container {
    max-width: none;
  }

  .actions-block {
    .ui-btn {
      width: 100%;
    }
  }
}
</style>
