<template>
  <span class="chip" :class="`chip--${type}`"><slot /></span>
</template>

<script setup lang="ts">
// 通用状态 chip：颜色语义见 styles/base.scss
// ok=已上架/成功  warn=已下架/暂停  info=草稿/上传中  bad=失败  brand=品牌态(秒传/续传)
withDefaults(defineProps<{ type?: 'ok' | 'warn' | 'info' | 'bad' | 'brand' }>(), {
  type: 'brand',
})
</script>
