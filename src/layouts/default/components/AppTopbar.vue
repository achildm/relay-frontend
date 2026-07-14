<template>
  <header class="topbar">
    <button class="iconbtn" type="button" aria-label="折叠侧边栏">
      <!-- TODO(P0 自行实现)：折叠/展开侧边栏 -->
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M3 12h18M3 6h18M3 18h18" />
      </svg>
    </button>

    <span class="topbar__crumb">
      首页 / <b>{{ crumbTitle }}</b>
    </span>

    <div class="topbar__right">
      <button class="iconbtn" type="button" aria-label="切换主题">
        <!-- TODO(P0 自行实现)：切 <html data-theme> + localStorage 持久化 -->
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="4" />
          <path
            d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
          />
        </svg>
      </button>
      <div class="avatar">A</div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const crumbTitle = computed(() => String(route.meta.title ?? ''))
</script>

<style lang="scss" scoped>
.topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);

  &__crumb {
    font-size: 13px;
    color: var(--muted);

    b {
      color: var(--text);
      font-weight: 600;
    }
  }

  &__right {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 10px;
  }
}
</style>
