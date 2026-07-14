<template>
  <div class="dropzone">
    <!-- TODO(P5 自行实现)：drag & drop 事件、<input type="file" multiple> 触发 -->
    <div class="dropzone__ic">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
        <path d="M12 16V4" />
        <path d="M7 9l5-5 5 5" />
      </svg>
    </div>
    <h5>拖拽文件到此，或点击选择</h5>
    <p class="mono">Blob.slice 分片 · Web Worker 计算 hash · 支持秒传 / 断点续传</p>
  </div>
</template>

<style lang="scss" scoped>
.dropzone {
  border: 1.5px dashed var(--line);
  border-radius: var(--radius);
  padding: 30px;
  text-align: center;
  background: linear-gradient(180deg, var(--brand-ghost), var(--surface));
  margin-bottom: 20px;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--brand);
  }

  &__ic {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: var(--brand-ghost);
    display: inline-grid;
    place-items: center;
    margin-bottom: 12px;

    svg {
      width: 24px;
      height: 24px;
      color: var(--brand);
    }
  }

  h5 {
    margin: 0 0 4px;
    font-size: 15px;
  }

  p {
    margin: 0;
    color: var(--faint);
    font-size: 12px;
  }
}
</style>
