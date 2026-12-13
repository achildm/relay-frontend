<template>
  <div class="searchbar">
    <div class="field">
      <label for="media-keyword">名称</label>
      <div class="input">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4-4" />
        </svg>
        <input
          id="media-keyword"
          :value="keyword"
          type="search"
          placeholder="搜索标题…"
          @input="emit('update:keyword', ($event.target as HTMLInputElement).value)"
          @keyup.enter="emit('search')"
        />
      </div>
    </div>

    <div class="field">
      <label for="media-category">分类</label>
      <select
        id="media-category"
        class="select"
        :value="categoryId ?? ''"
        @change="onCategoryChange"
      >
        <option value="">全部</option>
        <option v-for="category in MEDIA_CATEGORY_OPTIONS" :key="category.id" :value="category.id">
          {{ category.name }}
        </option>
      </select>
    </div>

    <div class="field">
      <label for="media-status">状态</label>
      <select
        id="media-status"
        class="select"
        :value="status ?? ''"
        @change="onStatusChange"
      >
        <option value="">全部</option>
        <option v-for="item in MEDIA_STATUS_OPTIONS" :key="item.value" :value="item.value">
          {{ item.label }}
        </option>
      </select>
    </div>

    <button class="btn btn--primary" type="button" @click="emit('search')">查询</button>
    <button class="btn btn--ghost" type="button" @click="emit('reset')">重置</button>

    <div class="searchbar__grow"></div>

    <RouterLink to="/upload" class="btn btn--primary">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M12 15V3M8 7l4-4 4 4" />
        <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
      </svg>
      去上传
    </RouterLink>
  </div>
</template>

<script setup lang="ts">
import type {MediaStatus} from '@/api/media.ts'
import {MEDIA_CATEGORY_OPTIONS, MEDIA_STATUS_OPTIONS} from '@/constants/media.ts'

const props = defineProps<{
  keyword: string
  categoryId?: number
  status?: MediaStatus
}>()

const emit = defineEmits<{
  'update:keyword': [value: string]
  'update:categoryId': [value: number | undefined]
  'update:status': [value: MediaStatus | undefined]
  search: []
  reset: []
}>()

const onCategoryChange = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value
  emit('update:categoryId', value ? Number(value) : undefined)
}

const onStatusChange = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value
  emit('update:status', value ? value as MediaStatus : undefined)
}
</script>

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

  .select {
    appearance: auto;
    cursor: pointer;
    min-height: 38px;

    &:focus-visible {
      outline: none;
      border-color: var(--brand);
      box-shadow: 0 0 0 3px var(--brand-ghost);
    }
  }
}
</style>
