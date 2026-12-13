<template>
  <header class="topbar">
    <button class="iconbtn" type="button" aria-label="折叠侧边栏">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M3 12h18M3 6h18M3 18h18" />
      </svg>
    </button>

    <span class="topbar__crumb">
      首页 / <b>{{ crumbTitle }}</b>
    </span>

    <div class="topbar__right">
      <div class="topbar__user">
        <div class="avatar" :title="displayName">{{ avatarText }}</div>
        <span class="topbar__username">{{ displayName }}</span>
        <button
          class="topbar__logout"
          type="button"
          :disabled="logoutBusy"
          :aria-busy="logoutBusy"
          @click="handleLogout"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M21 19V5a2 2 0 0 0-2-2h-6" />
          </svg>
          {{ logoutBusy ? '退出中…' : '退出登录' }}
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import {computed, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {logoutAPI} from '@/api/login.ts'
import {useUploadStore} from '@/store/useUploadStore.ts'
import {resetAuthRefreshQueue} from '@/utils/http.ts'
import {useUserStore} from '@/store/useUserStore.ts'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const uploadStore = useUploadStore()
const logoutBusy = ref(false)

const crumbTitle = computed(() => String(route.meta.title ?? ''))
const displayName = computed(() => userStore.userInfo.user.nickname || userStore.userInfo.user.username || '用户')
const avatarText = computed(() => displayName.value.slice(0, 1).toUpperCase())

const handleLogout = async () => {
  if (logoutBusy.value) return

  logoutBusy.value = true
  const accessToken = userStore.userInfo.accessToken
  uploadStore.pauseActiveTasks()
  // 先让正在进行的刷新失效，避免等待 logout 接口时旧 token 又被写回。
  resetAuthRefreshQueue(new Error('用户正在退出登录'))
  userStore.clearInfo()

  try {
    await logoutAPI(accessToken)
  } catch (error) {
    // 令牌过期或网络失败都不能阻止客户端退出。
    console.warn('退出接口调用失败，将继续清理本地登录状态：', error)
  } finally {
    resetAuthRefreshQueue(new Error('用户已退出登录'))
    userStore.clearInfo()
    await router.replace('/login')
    logoutBusy.value = false
  }
}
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

  &__user {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__username {
    max-width: 120px;
    overflow: hidden;
    color: var(--text);
    font-size: 13px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__logout {
    display: inline-flex;
    min-height: 34px;
    align-items: center;
    gap: 5px;
    border: 0;
    border-radius: var(--radius-sm);
    padding: 7px 9px;
    background: transparent;
    color: var(--muted);
    cursor: pointer;
    font: inherit;
    font-size: 12px;
    transition: color 0.18s ease, background 0.18s ease;

    svg {
      width: 15px;
      height: 15px;
    }

    &:hover:not(:disabled) {
      background: var(--surface-2);
      color: var(--bad);
    }

    &:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--brand-ghost);
    }

    &:disabled {
      cursor: wait;
      opacity: 0.65;
    }
  }
}

@media (max-width: 640px) {
  .topbar__username {
    display: none;
  }

  .topbar__logout {
    font-size: 0;

    svg {
      width: 18px;
      height: 18px;
    }
  }
}
</style>
