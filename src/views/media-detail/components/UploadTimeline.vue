<template>
  <div class="card">
    <div class="card__h">
      <h5>上传记录</h5>
      <span class="hint">254 片 · 5MB/片</span>
    </div>

    <!-- 静态占位（P3 接 mock /media/:id 后 v-for 渲染） -->
    <div class="timeline">
      <div class="timeline__item is-ok">
        <div class="timeline__t">
          合并完成
          <StatusChip type="ok">success</StatusChip>
        </div>
        <div class="timeline__s">2026-07-11 14:22:07 · 254/254 片</div>
      </div>

      <div class="timeline__item">
        <div class="timeline__t">
          断点续传恢复
          <StatusChip type="brand">resume</StatusChip>
        </div>
        <div class="timeline__s">2026-07-11 14:19:41 · 跳过已传 96 片</div>
      </div>

      <div class="timeline__item is-bad">
        <div class="timeline__t">
          网络中断
          <StatusChip type="bad">paused</StatusChip>
        </div>
        <div class="timeline__s">2026-07-11 14:18:03 · 已传 96/254 片</div>
      </div>

      <div class="timeline__item">
        <div class="timeline__t">开始上传 · 并发 4</div>
        <div class="timeline__s">2026-07-11 14:15:50 · 计算 hash 用时 1.2s</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import StatusChip from '@/components/StatusChip.vue'
</script>

<style lang="scss" scoped>
.timeline {
  position: relative;
  padding-left: 22px;

  &::before {
    content: '';
    position: absolute;
    left: 6px;
    top: 6px;
    bottom: 6px;
    width: 2px;
    background: var(--line);
  }

  &__item {
    position: relative;
    padding: 0 0 18px 4px;

    &::before {
      content: '';
      position: absolute;
      left: -19px;
      top: 4px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--brand);
      box-shadow: 0 0 0 3px var(--surface);
    }

    &.is-ok::before {
      background: var(--ok);
    }

    &.is-bad::before {
      background: var(--bad);
    }
  }

  &__t {
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__s {
    font-size: 12px;
    color: var(--faint);
    font-family: var(--font-mono);
    margin-top: 3px;
  }
}
</style>
