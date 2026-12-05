<script>
import { computed, ref } from 'vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

export default {
  components: { ConfirmDialog },
  props: {
    analytics: Object,
    selectedPlatform: String,
  },
  setup(props) {
    const monthsRu = [
      'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
    ]

    const currentYear = new Date().getFullYear()
    const years = Array.from({ length: currentYear + 2 - 2020 + 1 }, (_, i) => 2020 + i)

    const pendingDelete = ref(null)

    const allRows = computed(() => {
      return props.analytics.data[props.selectedPlatform] || []
    })

    const getMonthValue = (dateStr) => new Date(dateStr).getMonth()
    const getYearValue = (dateStr) => new Date(dateStr).getFullYear()

    const updateDate = (item, type, value) => {
      const date = new Date(item.month)
      if (type === 'month') date.setMonth(parseInt(value, 10))
      if (type === 'year') date.setFullYear(parseInt(value, 10))
      const y = date.getFullYear()
      const m = String(date.getMonth() + 1).padStart(2, '0')
      item.month = `${y}-${m}-01`
      item.changed = true
    }

    const addRow = () => {
      const newMonth = new Date().toISOString().slice(0, 7) + '-01'
      props.analytics.addStats(props.selectedPlatform, null, newMonth, '0.00', '0.00', true)
    }

    const askDeleteRow = (item) => {
      pendingDelete.value = item
    }

    const cancelDelete = () => {
      pendingDelete.value = null
    }

    const confirmDelete = () => {
      if (pendingDelete.value) {
        props.analytics.delStats(props.selectedPlatform, pendingDelete.value)
      }
      pendingDelete.value = null
    }

    const onInput = (item) => {
      item.changed = true
    }

    const formatDecimal = (item, field) => {
      if (item[field] === null || item[field] === '' || item[field] === undefined) return
      let value = String(item[field]).replace(',', '.')
      value = value.replace(/[^0-9.]/g, '')
      const numValue = Number(value)
      if (!Number.isNaN(numValue) && value.trim() !== '') {
        item[field] = numValue.toFixed(2)
      } else {
        item[field] = '0.00'
      }
      item.changed = true
    }

    const getRowErrors = (item) => {
      const errors = []
      const rows = allRows.value
      const duplicateCount = rows.filter((r) => r.month === item.month).length
      if (duplicateCount > 1) {
        errors.push('Такой месяц уже добавлен')
      }

      const cost = Number(String(item.costs).replace(',', '.'))
      const sales = Number(String(item.sales).replace(',', '.'))

      if (isNaN(cost) || cost < 0 || String(item.costs).trim() === '') {
        errors.push('Некорректное значение расходов')
      }
      if (isNaN(sales) || sales < 0 || String(item.sales).trim() === '') {
        errors.push('Некорректный объем продаж')
      }

      return errors
    }

    const deleteMessage = computed(() => {
      const month = pendingDelete.value?.month || 'эту строку'
      return `Удалить запись за ${month}? Это действие нельзя отменить.`
    })

    return {
      allRows,
      monthsRu,
      years,
      addRow,
      askDeleteRow,
      cancelDelete,
      confirmDelete,
      pendingDelete,
      deleteMessage,
      formatDecimal,
      getMonthValue,
      getYearValue,
      updateDate,
      onInput,
      getRowErrors,
    }
  },
}
</script>

<template>
  <div class="stats-editor">
    <div class="table-header" aria-hidden="true">
      <div class="col">Дата</div>
      <div class="col">Расходы</div>
      <div class="col">Объем продаж</div>
      <div class="col col--actions" />
    </div>

    <div v-if="allRows.length === 0" class="ui-empty" role="status">
      <p class="ui-empty__title">Нет данных для этой платформы</p>
      <p>Нажмите «+», чтобы добавить месяц.</p>
    </div>

    <div
      v-for="(item, index) in allRows"
      :key="item.id ? `db-${item.id}` : `local-${index}-${item.month}`"
      class="row-wrapper"
    >
      <div
        class="row"
        :class="{
          'row-changed': item.changed,
          'row-error': getRowErrors(item).length > 0,
        }"
      >
        <div class="field">
          <span class="field__label">Дата</span>
          <div class="capsule-container month-picker">
            <label class="sr-only" :for="`month-${index}`">Месяц</label>
            <select
              :id="`month-${index}`"
              :value="getMonthValue(item.month)"
              @change="updateDate(item, 'month', $event.target.value)"
            >
              <option v-for="(m, i) in monthsRu" :key="i" :value="i">{{ m }}</option>
            </select>
            <label class="sr-only" :for="`year-${index}`">Год</label>
            <select
              :id="`year-${index}`"
              :value="getYearValue(item.month)"
              @change="updateDate(item, 'year', $event.target.value)"
            >
              <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
            </select>
          </div>
        </div>

        <div class="field">
          <span class="field__label">Расходы</span>
          <div class="capsule-container input-wrapper">
            <label class="sr-only" :for="`costs-${index}`">Расходы</label>
            <input
              :id="`costs-${index}`"
              type="text"
              inputmode="decimal"
              v-model="item.costs"
              :aria-invalid="getRowErrors(item).some((e) => e.includes('расход'))"
              @input="onInput(item)"
              @blur="formatDecimal(item, 'costs')"
            >
            <span class="currency" aria-hidden="true">₽</span>
          </div>
        </div>

        <div class="field">
          <span class="field__label">Объем продаж</span>
          <div class="capsule-container input-wrapper">
            <label class="sr-only" :for="`sales-${index}`">Объем продаж</label>
            <input
              :id="`sales-${index}`"
              type="text"
              inputmode="decimal"
              v-model="item.sales"
              :aria-invalid="getRowErrors(item).some((e) => e.includes('продаж'))"
              @input="onInput(item)"
              @blur="formatDecimal(item, 'sales')"
            >
            <span class="currency" aria-hidden="true">₽</span>
          </div>
        </div>

        <div class="field field--actions">
          <button
            type="button"
            class="btn-delete"
            title="Удалить строку"
            :aria-label="`Удалить запись за ${item.month}`"
            @click="askDeleteRow(item)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
            </svg>
            <span class="btn-delete__text">Удалить</span>
          </button>
        </div>
      </div>

      <div
        v-if="getRowErrors(item).length > 0"
        class="error-messages"
        role="alert"
      >
        <span v-for="(err, i) in getRowErrors(item)" :key="i">{{ err }}</span>
      </div>
    </div>

    <button type="button" class="btn-plus-capsule" title="Добавить месяц" aria-label="Добавить месяц" @click="addRow">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#909399" stroke-width="3" aria-hidden="true">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
      <span>Добавить месяц</span>
    </button>

    <ConfirmDialog
      :open="!!pendingDelete"
      title="Удаление записи"
      :message="deleteMessage"
      confirm-text="Удалить"
      cancel-text="Отмена"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.stats-editor {
  width: 100%;
  min-width: 0;
}

.table-header {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr) 44px;
  gap: 12px;
  margin-bottom: 12px;
  padding: 0 2px;

  .col {
    font-size: 16px;
    color: $gray-700;
    font-weight: 500;
  }
}

.row-wrapper {
  margin-bottom: 12px;
}

.row {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr) 44px;
  gap: 12px;
  align-items: end;
}

.field {
  min-width: 0;

  &__label {
    display: none;
    margin-bottom: 6px;
    font-size: 13px;
    color: $gray-500;
    font-weight: 500;
  }

  &--actions {
    display: flex;
    justify-content: center;
    align-items: center;
  }
}

.row-changed {
  .capsule-container {
    background-color: $warning-bg;
    border-color: #ffc069;
  }
}

.row-error {
  .capsule-container {
    background-color: #fff1f0;
    border-color: $error;
  }
}

.error-messages {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 6px;
  padding-left: 4px;
  font-size: 13px;
  color: $error;

  span::before {
    content: '• ';
  }
}

.capsule-container {
  border: 1px solid #e0e0e0;
  border-radius: $radius-md;
  min-height: 44px;
  width: 100%;
  display: flex;
  align-items: center;
  padding: 0 12px;
  background: white;
  transition: background-color 0.2s, border-color 0.2s;
  box-sizing: border-box;
}

.month-picker {
  gap: 6px;

  select {
    border: none;
    outline: none;
    background: transparent;
    font-size: 14px;
    flex: 1;
    min-width: 0;
    cursor: pointer;
    min-height: 40px;
    max-width: 100%;

    &:focus-visible {
      box-shadow: var(--focus-ring);
      border-radius: 6px;
    }
  }
}

.input-wrapper {
  input {
    border: none;
    outline: none;
    width: 100%;
    min-width: 0;
    font-size: 15px;
    background: transparent;
    min-height: 40px;
  }

  .currency {
    margin-left: 8px;
    color: #333;
    flex-shrink: 0;
  }
}

.btn-plus-capsule {
  margin-top: 8px;
  border: 1px solid #e0e0e0;
  border-radius: $radius-md;
  min-height: 44px;
  background: white;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 0 16px;
  color: $gray-600;
  font-size: 14px;
  width: 100%;
  max-width: 220px;

  &:hover { background: #f9f9f9; }
  &:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }
}

.btn-delete {
  border: none;
  background: none;
  color: #333;
  cursor: pointer;
  opacity: 0.65;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0;

  &__text {
    display: none;
    font-size: 14px;
  }

  &:hover { opacity: 1; color: $error; }
  &:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
    border-radius: 8px;
  }
}

/* Tablet and below: card layout, no horizontal scroll */
@media (max-width: 900px) {
  .table-header {
    display: none;
  }

  .row {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 14px;
    border: 1px solid $gray-200;
    border-radius: $radius-md;
    background: $gray-50;
  }

  .row-changed {
    border-color: #ffc069;
    background: $warning-bg;
  }

  .row-error {
    border-color: #f5c2c0;
    background: #fff1f0;
  }

  .field__label {
    display: block;
  }

  .field--actions {
    justify-content: stretch;
  }

  .btn-delete {
    width: 100%;
    border: 1px solid $gray-300;
    border-radius: $radius-md;
    background: $white;
    opacity: 1;
    padding: 0 12px;
    justify-content: center;

    &__text {
      display: inline;
    }
  }

  .btn-plus-capsule {
    max-width: none;
  }
}

@media (max-width: 480px) {
  .month-picker {
    flex-wrap: wrap;
    height: auto;
    min-height: 44px;
    padding: 8px 12px;

    select {
      flex: 1 1 calc(50% - 6px);
      min-height: 36px;
    }
  }
}
</style>
