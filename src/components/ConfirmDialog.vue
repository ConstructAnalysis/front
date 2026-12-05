<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Подтверждение' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Удалить' },
  cancelText: { type: String, default: 'Отмена' },
})

const emit = defineEmits(['confirm', 'cancel'])
const dialogRef = ref(null)
const previouslyFocused = ref(null)

const onKeydown = (event) => {
  if (!props.open) return
  if (event.key === 'Escape') {
    emit('cancel')
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      previouslyFocused.value = document.activeElement
      requestAnimationFrame(() => {
        dialogRef.value?.querySelector('button')?.focus()
      })
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      previouslyFocused.value?.focus?.()
    }
  }
)

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div
    v-if="open"
    class="confirm-dialog"
    role="presentation"
    @click.self="emit('cancel')"
  >
    <div
      ref="dialogRef"
      class="confirm-dialog__panel"
      role="alertdialog"
      aria-modal="true"
      :aria-labelledby="'confirm-title'"
      :aria-describedby="'confirm-desc'"
    >
      <h2 id="confirm-title" class="confirm-dialog__title">{{ title }}</h2>
      <p id="confirm-desc" class="confirm-dialog__message">{{ message }}</p>
      <div class="confirm-dialog__actions">
        <button type="button" class="ui-btn ui-btn--ghost" @click="emit('cancel')">
          {{ cancelText }}
        </button>
        <button type="button" class="ui-btn ui-btn--primary" @click="emit('confirm')">
          {{ confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.confirm-dialog {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}

.confirm-dialog__panel {
  width: 100%;
  max-width: 420px;
  background: $white;
  border-radius: $radius-md;
  padding: 24px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.2);
}

.confirm-dialog__title {
  margin: 0 0 10px;
  font-size: 20px;
  color: $gray-800;
}

.confirm-dialog__message {
  margin: 0 0 24px;
  color: $gray-600;
  line-height: 1.45;
}

.confirm-dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
