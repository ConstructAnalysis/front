<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { Chart, registerables } from 'chart.js'
import { ScatterChart, LineChart } from 'vue-chart-3'
import { apiFetch, pollUntilDone } from '@/api/http'

Chart.register(...registerables)

const rawData = ref(null)
const isLoading = ref(false)
const loadingMessage = ref('')
const errorMessage = ref('')

const ANALYZE_URL = '/api/marketing/analyze'
const RESULTS_URL = '/api/results/'

let activePoll = null

const cancelPolling = () => {
  if (activePoll) {
    activePoll.cancel()
    activePoll = null
  }
  isLoading.value = false
  loadingMessage.value = ''
}

const startAnalysis = async () => {
  cancelPolling()
  isLoading.value = true
  rawData.value = null
  errorMessage.value = ''
  loadingMessage.value = 'Инициализация анализа...'

  try {
    const data = await apiFetch(ANALYZE_URL, {
      method: 'POST',
      body: {},
    })

    const requestId = data.requestId
    if (!requestId) {
      throw new Error('Сервер не передал уникальный requestId для отслеживания задачи.')
    }

    loadingMessage.value = 'Расчёт метрик на сервере...'

    activePoll = pollUntilDone({
      url: `${RESULTS_URL}${requestId}`,
      intervalMs: 2000,
      maxAttempts: 60,
      onStatus(status, _data, attempts) {
        loadingMessage.value = `Статус: ${status || 'В очереди'} (${attempts}/60)`
      },
    })

    rawData.value = await activePoll.promise
    isLoading.value = false
    activePoll = null
  } catch (error) {
    isLoading.value = false
    activePoll = null
    if (error.message === 'Опрос отменён') {
      loadingMessage.value = ''
      return
    }
    errorMessage.value = error.message || 'Не удалось выполнить анализ'
  }
}

onBeforeUnmount(() => {
  cancelPolling()
})

const analysis = computed(() => rawData.value?.resultData?.all_data_analysis)

const scatterChartData = computed(() => {
  if (!analysis.value || !analysis.value.visualization_data.scatter_plot) return null

  const [xValues, yValues] = analysis.value.visualization_data.scatter_plot
  const points = xValues.map((x, index) => ({
    x,
    y: yValues[index],
  }))

  return {
    datasets: [{
      label: 'Затраты / Объемы (на одного)',
      data: points,
      backgroundColor: '#f27b00',
      pointRadius: 6,
      pointHoverRadius: 8,
    }],
  }
})

const scatterOptions = {
  responsive: true,
  maintainAspectRatio: true,
  scales: {
    x: {
      type: 'linear',
      position: 'bottom',
      title: { display: true, text: 'Объемы (на одного)' },
    },
    y: {
      type: 'linear',
      title: { display: true, text: 'Затраты' },
    },
  },
}

const costsChartData = computed(() => {
  if (!analysis.value) return null
  const [labels, data] = analysis.value.visualization_data.time_series_costs
  return {
    labels,
    datasets: [{
      label: 'Затраты',
      data,
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.2,
    }],
  }
})

const salesChartData = computed(() => {
  if (!analysis.value) return null
  const [labels, data] = analysis.value.visualization_data.time_series_sales
  return {
    labels,
    datasets: [{
      label: 'Объем',
      data,
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.2,
    }],
  }
})
</script>

<template>
  <div class="container">
    <div class="analysis-page">
      <div class="top-bar">
        <h1>Маркетинговый анализ данных</h1>
        <div class="top-actions">
          <button
            v-if="isLoading"
            type="button"
            class="ui-btn ui-btn--ghost"
            @click="cancelPolling"
          >
            Отменить
          </button>
          <button
            type="button"
            class="ui-btn ui-btn--primary"
            :disabled="isLoading"
            :aria-busy="isLoading"
            @click="startAnalysis"
          >
            <span v-if="isLoading" class="ui-spinner" aria-hidden="true" />
            {{ isLoading ? 'Анализ...' : 'Провести анализ' }}
          </button>
        </div>
      </div>

      <div
        v-if="isLoading"
        class="loading-status"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div class="spinner" aria-hidden="true" />
        <p>{{ loadingMessage }}</p>
        <p class="loading-hint">Ожидание до 2 минут. Можно отменить.</p>
      </div>

      <div v-if="errorMessage" class="ui-alert ui-alert--error" role="alert">
        <strong>Внимание:</strong> {{ errorMessage }}
      </div>

      <div v-if="!isLoading && !rawData && !errorMessage" class="ui-empty">
        <h2 class="ui-empty__title">Анализ ещё не запущен</h2>
        <p>
          Нажмите «Провести анализ», чтобы рассчитать корреляцию и построить графики
          по сохранённым маркетинговым данным.
        </p>
      </div>

      <div v-if="rawData" class="results-layout">
        <div class="correlation-badge" role="status">
          Коэффициент корреляции:
          <strong>{{ analysis.correlation_coefficient }}</strong>
        </div>

        <div class="charts-grid">
          <section class="chart-card large" aria-label="Диаграмма рассеяния">
            <h2>Диаграмма рассеяния</h2>
            <ScatterChart :chartData="scatterChartData" :options="scatterOptions" />
          </section>

          <section class="chart-card" aria-label="График затрат">
            <h2>График затрат</h2>
            <LineChart :chartData="costsChartData" />
          </section>

          <section class="chart-card" aria-label="График объемов">
            <h2>График объемов</h2>
            <LineChart :chartData="salesChartData" />
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.analysis-page {
  padding: 8px 0 20px;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  gap: 16px;
  flex-wrap: wrap;

  h1 {
    margin: 0;
    color: $gray-800;
    font-size: clamp(22px, 3vw, 28px);
    font-weight: 600;
  }
}

.top-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.loading-status {
  text-align: center;
  padding: 50px 16px;
  color: $gray-600;

  .spinner {
    border: 4px solid $gray-100;
    border-top: 4px solid $orange;
    border-radius: 50%;
    width: 45px;
    height: 45px;
    animation: spin 1s linear infinite;
    margin: 0 auto 20px;
  }
}

.loading-hint {
  margin-top: 8px;
  font-size: 13px;
  color: $gray-400;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.correlation-badge {
  background: white;
  border: 2px solid $gray-200;
  padding: 12px 25px;
  border-radius: 15px;
  display: inline-block;
  margin-bottom: 25px;
  font-size: 16px;
  color: $gray-700;

  strong {
    color: $orange;
    font-size: 18px;
  }
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 25px;
}

.chart-card {
  border-radius: 15px;
  background: white;
  border: 2px solid #f0f0f0;
  padding: 24px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.02);
  min-width: 0;

  h2 {
    margin: 0 0 12px;
    color: $gray-800;
    font-size: 18px;
  }

  &.large {
    grid-column: span 2;
  }
}

@media (max-width: 991px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }

  .chart-card.large {
    grid-column: span 1;
  }
}

@media (max-width: 767px) {
  .top-actions {
    width: 100%;

    .ui-btn {
      flex: 1;
    }
  }

  .chart-card {
    padding: 16px;
  }
}
</style>
