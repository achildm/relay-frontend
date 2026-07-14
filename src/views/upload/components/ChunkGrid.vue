<template>
  <div class="chunkgrid">
    <div class="chunkgrid__head">
      <span class="mono">分片进度 · 158 / 254 已传 · 4 并发中 · 2 重试</span>
    </div>

    <div class="chunkgrid__cells">
      <i v-for="(state, i) in cells" :key="i" :class="state" />
    </div>

    <div class="chunkgrid__legend">
      <span><i class="done"></i>已传</span>
      <span><i class="live"></i>传输中</span>
      <span><i class="fail"></i>失败重试</span>
      <span><i></i>排队</span>
    </div>
  </div>
</template>

<script setup lang="ts">
// 静态演示数据：0..157 已传、158..161 传输中、149/155 失败重试，其余排队
// TODO(P5 自行实现)：由真实上传任务的分片状态驱动
const cells = Array.from({ length: 254 }, (_, i) => {
  if (i === 149 || i === 155) return 'fail'
  if (i >= 158 && i <= 161) return 'live'
  if (i < 158) return 'done'
  return ''
})
</script>

<style lang="scss" scoped>
.chunkgrid {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--line-soft);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;

    span {
      font-size: 12px;
      color: var(--muted);
    }
  }

  &__cells {
    display: grid;
    grid-template-columns: repeat(28, 1fr);
    gap: 3px;

    i {
      aspect-ratio: 1;
      border-radius: 2px;
      background: var(--line);

      &.done {
        background: var(--brand);
      }

      &.live {
        background: var(--info);
        box-shadow: 0 0 6px var(--info-bg);
      }

      &.fail {
        background: var(--bad);
      }
    }
  }

  &__legend {
    display: flex;
    gap: 14px;
    margin-top: 12px;
    font-size: 11px;
    color: var(--muted);
    flex-wrap: wrap;

    span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    i {
      width: 10px;
      height: 10px;
      border-radius: 3px;
      background: var(--line);

      &.done {
        background: var(--brand);
      }
      &.live {
        background: var(--info);
      }
      &.fail {
        background: var(--bad);
      }
    }
  }
}
</style>
