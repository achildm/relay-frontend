<template>
  <div class="stat">
    <div class="stat__k">
      <slot name="icon" />
      <span>{{ label }}</span>
    </div>
    <div class="stat__v">{{ value }}<small v-if="unit">{{ unit }}</small></div>
    <div class="stat__d"><slot name="desc" /></div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: number
  unit?: string
}>()
</script>

<style lang="scss" scoped>
.stat {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 16px;
  box-shadow: var(--shadow-sm);

  &__k {
    font-size: 11px;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    display: flex;
    align-items: center;
    gap: 7px;

    :deep(svg) {
      width: 15px;
      height: 15px;
      color: var(--brand);
    }
  }

  &__v {
    font-family: var(--font-mono);
    font-size: 27px;
    font-weight: 600;
    margin-top: 8px;
    letter-spacing: -0.01em;
    font-variant-numeric: tabular-nums;

    small {
      font-size: 15px;
      color: var(--faint);
      margin-left: 2px;
    }
  }

  &__d {
    font-size: 12px;
    margin-top: 4px;
    color: var(--faint);

    :deep(.up) {
      color: var(--ok);
    }
  }
}
</style>
