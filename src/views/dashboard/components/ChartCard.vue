<template>
  <div class="card chart-card">
    <div class="card__h">
      <h5>{{ title }}</h5>
      <span class="hint">{{ hint }}</span>
    </div>
    <!-- P4 时把静态 SVG 换成 ECharts（useChart composable） -->
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  hint?: string
}>()
</script>
