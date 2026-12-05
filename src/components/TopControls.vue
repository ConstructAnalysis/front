<script>
const PLATFORM_LABELS = {
  VK: 'VK',
  TV: 'ТВ',
  NEWSPAPER: 'Газеты',
  PROMOTIONAL: 'Промо материалы',
}

export default {
  name: 'TopControls',
  props: {
    platforms: Array,
    selectedPlatform: String,
  },
  emits: ['update:selectedPlatform'],
  setup() {
    return { PLATFORM_LABELS }
  },
}
</script>

<template>
  <div class="top-controls" role="tablist" aria-label="Платформы">
    <button
      v-for="cls in platforms"
      :key="cls"
      type="button"
      role="tab"
      class="class-btn"
      :class="{ active: selectedPlatform === cls }"
      :aria-selected="selectedPlatform === cls"
      @click="$emit('update:selectedPlatform', cls)"
    >
      {{ PLATFORM_LABELS[cls] || cls }}
    </button>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/constants" as *;

.top-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
  min-width: 0;
}

.class-btn {
  padding: 10px 16px;
  min-height: 44px;
  font-size: 15px;
  border: 1px solid $gray-300;
  border-radius: $radius-sm;
  background: $white;
  cursor: pointer;
  transition: all 0.2s;
  flex: 0 1 auto;

  &.active {
    background: #e6efff;
    border-color: #6b9fff;
    color: $blue;
    font-weight: 600;
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }
}

@media (max-width: 767px) {
  .class-btn {
    flex: 1 1 calc(50% - 8px);
    font-size: 14px;
    padding: 10px 12px;
    text-align: center;
  }
}

@media (max-width: 420px) {
  .class-btn {
    flex: 1 1 100%;
  }
}
</style>
