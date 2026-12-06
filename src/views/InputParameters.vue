<script>
import { computed, reactive, ref, onMounted } from 'vue'
import TopControls from '@/components/TopControls.vue'
import ParametersForm from '@/components/ParametersForm.vue'
import PredictionForm from '@/components/PredictionForm.vue'
import { apiFetch } from '@/api/http'

export default {
  name: 'InputParameters',
  components: {
    PredictionForm,
    ParametersForm,
    TopControls,
  },
  setup() {
    class PlatformStats {
      constructor(id, month, costs, sales, isNew = false) {
        this.id = id || null
        this.changed = isNew
        this.month = month
        this.costs = costs != null ? Number(costs).toFixed(2) : '0.00'
        this.sales = sales != null ? Number(sales).toFixed(2) : '0.00'
      }
    }

    class PlatformsAnalytics {
      constructor() {
        this.data = {
          VK: [],
          TV: [],
          NEWSPAPER: [],
          PROMOTIONAL: [],
        }
      }

      clearData() {
        Object.keys(this.data).forEach((platform) => {
          this.data[platform] = []
        })
      }

      addStats(platform, id, month, costs, sales, isNew = false) {
        if (this.data[platform]) {
          this.data[platform].push(
            new PlatformStats(id, month, costs, sales, isNew)
          )
        }
      }

      async delStats(platform, targetItem) {
        if (!this.data[platform]) return

        if (targetItem.id) {
          try {
            await apiFetch(`/api/marketing/all/data/${targetItem.id}`, {
              method: 'DELETE',
            })
          } catch (error) {
            console.error('Не удалось удалить запись на сервере:', error)
            alert(error.message || 'Ошибка при удалении строки с сервера.')
            return
          }
        }

        this.data[platform] = this.data[platform].filter((item) => item !== targetItem)
      }

      getPlatforms() {
        return Object.keys(this.data)
      }
    }

    const platformIdMap = reactive({})
    const platformNameMap = reactive({})
    const analytics = reactive(new PlatformsAnalytics())
    const isSaving = ref(false)
    const isLoadingData = ref(false)
    const loadError = ref('')
    const saveMessage = ref('')
    let saveMessageTimer = null

    const fetchPlatforms = async () => {
      isLoadingData.value = true
      loadError.value = ''
      try {
        const platformsList = await apiFetch('/api/marketing/platforms', {
          auth: false,
        })

        Object.keys(platformIdMap).forEach((key) => delete platformIdMap[key])
        platformsList.forEach((item) => {
          platformIdMap[item.platformName] = item.id
          platformNameMap[item.id] = item.platformName
        })

        const savedData = await apiFetch('/api/marketing/all/data', {
          method: 'GET',
        })
        const dataArray = Array.isArray(savedData)
          ? savedData
          : savedData?.data || []

        analytics.clearData()

        dataArray.forEach((item) => {
          analytics.addStats(
            item.platformName,
            item.id,
            item.reportingMonth,
            item.costs,
            item.salesVolume,
            false
          )
        })
      } catch (error) {
        console.error('Не удалось загрузить данные с сервера:', error)
        loadError.value = error.message || 'Не удалось загрузить данные'
        const fallback = { VK: 1, TV: 2, NEWSPAPER: 3, PROMOTIONAL: 4 }
        Object.assign(platformIdMap, fallback)
        Object.assign(platformNameMap, {
          1: 'VK',
          2: 'TV',
          3: 'NEWSPAPER',
          4: 'PROMOTIONAL',
        })
        analytics.clearData()
      } finally {
        isLoadingData.value = false
      }
    }

    onMounted(() => {
      fetchPlatforms()
    })

    const platforms = analytics.getPlatforms()
    const selectedPlatform = ref(platforms[0])

    const totalChangedCount = computed(() => {
      let count = 0
      platforms.forEach((platform) => {
        const platformData = analytics.data[platform] || []
        count += platformData.filter((item) => item.changed).length
      })
      return count
    })

    const hasGlobalValidationErrors = computed(() => {
      for (const platform of platforms) {
        const platformData = analytics.data[platform] || []
        const months = platformData.map((i) => i.month)
        const uniqueMonths = new Set(months)
        if (months.length !== uniqueMonths.size) return true

        for (const item of platformData) {
          const c = Number(String(item.costs).replace(',', '.'))
          const s = Number(String(item.sales).replace(',', '.'))
          if (isNaN(c) || c < 0 || String(item.costs).trim() === '') return true
          if (isNaN(s) || s < 0 || String(item.sales).trim() === '') return true
        }
      }
      return false
    })

    const saveAllChanges = async () => {
      if (totalChangedCount.value === 0 || hasGlobalValidationErrors.value) {
        return
      }

      isSaving.value = true
      saveMessage.value = ''
      const payload = []
      const serverRowsToDelete = []

      platforms.forEach((platform) => {
        const platformData = analytics.data[platform] || []
        const changedRows = platformData.filter((item) => item.changed)

        changedRows.forEach((item) => {
          if (item.id) {
            serverRowsToDelete.push(item.id)
          }

          payload.push({
            platformId: platformIdMap[platform] || 0,
            reportingMonth: item.month,
            costs: Number(String(item.costs).replace(',', '.')) || 0,
            salesVolume: Number(String(item.sales).replace(',', '.')) || 0,
          })
        })
      })

      try {
        if (serverRowsToDelete.length > 0) {
          await Promise.all(
            serverRowsToDelete.map((id) =>
              apiFetch(`/api/marketing/all/data/${id}`, { method: 'DELETE' })
            )
          )
        }

        await apiFetch('/api/marketing/data', {
          method: 'POST',
          body: payload,
        })

        saveMessage.value = 'Данные успешно сохранены!'
        if (saveMessageTimer) clearTimeout(saveMessageTimer)
        saveMessageTimer = setTimeout(() => {
          saveMessage.value = ''
        }, 4000)

        await fetchPlatforms()
      } catch (error) {
        console.error('Ошибка в процессе перезаписи данных:', error)
        saveMessage.value = ''
        alert(error.message || 'Не удалось корректно обновить данные на сервере.')
      } finally {
        isSaving.value = false
      }
    }

    return {
      analytics,
      platforms,
      selectedPlatform,
      totalChangedCount,
      hasGlobalValidationErrors,
      isSaving,
      isLoadingData,
      loadError,
      saveMessage,
      saveAllChanges,
      fetchPlatforms,
      platformIdMap,
    }
  },
}
</script>

<template>
  <div class="container">
    <div class="input-parameters">
      <div class="input-parameters__header">
        <h1 class="input-parameters__title">Платформы</h1>
        <TopControls
          :platforms="platforms"
          v-model:selectedPlatform="selectedPlatform"
        />
      </div>

      <div
        v-if="isLoadingData"
        class="status-banner"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <span class="ui-spinner ui-spinner--dark" aria-hidden="true" />
        Загрузка данных...
      </div>
      <div v-else-if="loadError" class="status-banner status-banner--error" role="alert">
        <span>{{ loadError }}</span>
        <button type="button" class="ui-btn ui-btn--ghost retry-btn" @click="fetchPlatforms">
          Повторить
        </button>
      </div>
      <div
        v-else-if="saveMessage"
        class="status-banner status-banner--ok"
        role="status"
        aria-live="polite"
      >
        {{ saveMessage }}
      </div>

      <div class="main-card">
        <section class="parameters-grid" aria-label="Ввод данных">
          <ParametersForm
            :analytics="analytics"
            :selectedPlatform="selectedPlatform"
          />
          <div class="footer-actions">
            <span v-if="hasGlobalValidationErrors" class="error-count" role="alert">
              Исправьте ошибки перед сохранением
            </span>
            <span v-else-if="totalChangedCount > 0" class="changed-count">
              Изменено строк: {{ totalChangedCount }}
            </span>

            <button
              type="button"
              class="ui-btn ui-btn--primary save-btn"
              :disabled="totalChangedCount === 0 || hasGlobalValidationErrors || isSaving"
              :aria-busy="isSaving"
              @click="saveAllChanges"
            >
              <span v-if="isSaving" class="ui-spinner" aria-hidden="true" />
              <span>
                {{ isSaving ? 'Сохранение...' : (totalChangedCount > 0 ? 'Сохранить' : 'Нет изменений') }}
              </span>
            </button>
          </div>
        </section>

        <section class="parameters-grid" aria-label="Прогноз">
          <PredictionForm
            :analytics="analytics"
            :selectedPlatform="selectedPlatform"
            :platformIdMap="platformIdMap"
          />
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.input-parameters {
  width: 100%;
  min-width: 0;

  &__header {
    display: flex;
    gap: 12px 20px;
    align-items: center;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }

  &__title {
    margin: 0;
    font-size: clamp(20px, 2.5vw, 24px);
    font-weight: 600;
  }
}

.main-card {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
  width: 100%;
}

.parameters-grid {
  border-radius: 15px;
  background: white;
  border: 2px solid $light-gray;
  padding: clamp(16px, 3vw, 32px);
  width: 100%;
  min-width: 0;
  overflow: hidden;
}

.status-banner {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 10px;
  background: $gray-100;
  color: $gray-600;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;

  &--error {
    background: $error-bg;
    color: $error;
    border: 1px solid $error-border;
  }

  &--ok {
    background: $success-bg;
    color: $success;
    border: 1px solid $success-border;
  }
}

.retry-btn {
  margin-left: auto;
  min-height: 36px;
  padding: 8px 14px;
  font-size: 14px;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: 24px;
  gap: 12px;
  flex-wrap: wrap;
}

.changed-count {
  font-size: 14px;
  color: $warning;
  font-weight: 500;
}

.error-count {
  font-size: 14px;
  color: $error;
  font-weight: 500;
}

.save-btn {
  min-width: 160px;
}

@media (max-width: 1100px) {
  .main-card {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 767px) {
  .input-parameters__header {
    flex-direction: column;
    align-items: stretch;
  }

  .footer-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .save-btn,
  .retry-btn {
    width: 100%;
    margin-left: 0;
  }
}
</style>
