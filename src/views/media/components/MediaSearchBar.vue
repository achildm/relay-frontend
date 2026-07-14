<template>
  <div class="searchbar">
    <!-- TODO(P3 自行实现)：v-model 绑定筛选条件、调 mock /media/list -->
    <div class="field">
      <label>名称</label>
      <div class="input">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4-4" />
        </svg>
        <input type="text" placeholder="搜索标题…" />
      </div>
    </div>

    <div class="field">
      <label>分类</label>
      <div class="select">
        <span>全部</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </div>

    <div class="field">
      <label>状态</label>
      <div class="select">
        <span>全部</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </div>

    <button class="btn btn--primary" type="button">查询</button>
    <button class="btn btn--ghost" type="button">重置</button>

    <div class="searchbar__grow"></div>

    <!-- TODO(P2 自行实现)：v-permission，viewer 不渲染此按钮 -->
    <RouterLink to="/upload" class="btn btn--primary">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 15V3M8 7l4-4 4 4" />
        <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
      </svg>
      去上传
    </RouterLink>
  </div>
</template>

<style lang="scss" scoped>
.searchbar {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;

  &__grow {
    margin-left: auto;
  }

  .input input {
    border: none;
    outline: none;
    background: transparent;
    color: var(--text);
    font-size: 13px;
    font-family: inherit;
    width: 110px;

    &::placeholder {
      color: var(--faint);
    }
  }
}
</style>
