<script setup lang="ts">
import {computed, ref} from 'vue'
import {useUserStore} from '@/store/useUserStore.ts'
import dashboardIcon from '@/assets/sidebar/dashboard.svg'
import mediaIcon from '@/assets/sidebar/media.svg'
import relayIcon from '@/assets/sidebar/relay.svg'
import uploadIcon from '@/assets/sidebar/upload.svg'
import {ElDropdown} from "element-plus";
import {useRouter} from 'vue-router'
import {logoutAPI} from '@/api/login.ts'
import {useUploadStore} from '@/store/useUploadStore.ts'
import {resetAuthRefreshQueue} from '@/utils/http.ts'

const store = useUserStore()

const allMenu = [
  {title: '数据看板', path: '/dashboard', permission: '', icon: dashboardIcon},
  {title: '媒资管理', path: '/media', permission: '', icon: mediaIcon},
  {title: '上传中心', path: '/upload', permission: 'upload:access', icon: uploadIcon},
]

const menu = computed(() => allMenu.filter(item => !item.permission || store.hasPermission(item.permission)))
const displayName = computed(() => store.userInfo.user.nickname || store.userInfo.user.username || '用户')
const avatarText = computed(() => displayName.value.slice(0, 1).toUpperCase())
const avatarSrc = computed(() => store.userInfo.user.avatar || null)
const roleLabel = computed(() => {
  switch (store.userInfo.user.role) {
    case 'admin':
      return '超级管理员'
    case 'editor':
      return '内容运营'
    case 'viewer':
      return '只读审计'
    default:
      return '未分配角色'
  }
})

const router = useRouter()
const uploadStore = useUploadStore()
const logoutBusy = ref(false)

const handleLogout = async () => {
  if (logoutBusy.value) return

  logoutBusy.value = true
  const accessToken = store.userInfo.accessToken
  uploadStore.pauseActiveTasks()
  // 先让正在进行的刷新失效，避免等待 logout 接口时旧 token 又被写回。
  resetAuthRefreshQueue(new Error('用户正在退出登录'))
  store.clearInfo()

  try {
    await logoutAPI(accessToken)
  } catch (error) {
    // 令牌过期或网络失败都不能阻止客户端退出。
    console.warn('退出接口调用失败，将继续清理本地登录状态：', error)
  } finally {
    resetAuthRefreshQueue(new Error('用户已退出登录'))
    store.clearInfo()
    await router.replace('/login')
    logoutBusy.value = false
  }
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar__brand">
      <img :src="relayIcon" alt="" width="34" height="34">
      <span>Relay</span>
    </div>

    <span class="sidebar__label">工作空间</span>

    <nav class="sidebar__nav" aria-label="主导航">
      <RouterLink v-for="item in menu" :key="item.path" :to="item.path" class="navitem">
        <span class="navitem__icon" aria-hidden="true"
              :style="{ maskImage: `url(${JSON.stringify(item.icon)})` }"></span>
        <span>{{ item.title }}</span>
      </RouterLink>
    </nav>

    <el-dropdown trigger="click" placement="top-start" class="dropdown__foot" popper-class="relay-account-menu">
      <div class="sidebar__foot">
        <div class="avatar">
          <img v-if="avatarSrc" :src="avatarSrc" alt="">
          <div v-else :title="displayName">{{ avatarText }}</div>
        </div>
        <div class="who">
          <span :title="displayName">{{ displayName }}</span>
          <small>{{ roleLabel }}</small>
        </div>
        <svg class="account-arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 15 6-6 6 6" />
        </svg>
      </div>

      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item class="logout-item" :disabled="logoutBusy" @click="handleLogout">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M10 12h11m-5-5 5 5-5 5" />
            </svg>
            {{ logoutBusy ? '退出中...' : '退出登录' }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </aside>
</template>

<style lang="scss" scoped>
.sidebar {
  position: sticky;
  top: 0;
  height: 100dvh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  padding: 28px 16px 20px;
  background: var(--sidebar);
  border-right: 1px solid var(--line);

  &__brand {
    display: flex;
    align-items: center;
    gap: 9px;
    padding-left: 12px;
    font: 700 26px/1 Arial, sans-serif;
    letter-spacing: -1px;
  }

  &__label {
    margin: 42px 14px 12px;
    font-size: 12px;
    color: var(--muted);
  }

  &__nav {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding-bottom: 24px;
  }

  &__foot {
    flex: 1;
    min-width: 0;
    padding: 10px 6px;
    border-radius: 8px;
    cursor: pointer;
    color: var(--text);
    &:hover, &[aria-expanded="true"] {
      background: var(--surface-2);
    }
    &:focus-visible {
      outline: 2px solid #00796e;
    }
    &[aria-expanded="true"] .account-arrow {
      transform: rotate(180deg);
    }
    display: flex;
    align-items: center;
    gap: 12px;

    .avatar {
      width: 36px;
      height: 36px;
      overflow: hidden;
      background: #d9efeb;
      color: #12665d;
      font-size: 14px;

      img {
        width: 36px;
        height: 36px;
        object-fit: cover;
      }
    }

    .who {
      min-width: 0;
      font-size: 14px;
      line-height: 1.5;

      span, small {
        display: block;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      small {
        margin-top: 3px;
        color: var(--muted);
        font-size: 12px;
      }
    }
  }
}

.dropdown__foot {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--line);
}

.account-arrow, .logout-item svg {
  flex: none;
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.account-arrow {
  margin-left: auto;
  color: var(--muted);
}


</style>

<style lang="scss">
.relay-account-menu .logout-item.el-dropdown-menu__item {
  gap: 10px;
  min-width: 174px;
  min-height: 44px;
  margin: 0 4px;
  border-radius: 6px;
  &:not(.is-disabled) {
    color: #b42332;
    &:hover, &:focus, &.is-focus {
      background: #fff1f2;
    }
  }
}


</style>

<style lang="scss" scoped>
.navitem {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  border-radius: 8px;
  color: var(--muted);
  font-size: 14px;
  line-height: 21px;
  text-decoration: none;

  &__icon {
    flex: none;
    width: 19px;
    height: 19px;
    background-color: currentColor;
    mask: center / contain no-repeat;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: background-color 160ms, color 160ms;
  }

  &:hover {
    background: var(--surface-2);
    color: var(--text);
  }

  &:focus-visible {
    outline: 2px solid #00796e;
    outline-offset: 2px;
  }

  &.router-link-active {
    background: #e3f5f1;
    color: #00796e;
    font-weight: 600;
  }
}

@media (max-width: 900px) {
  .sidebar {
    position: static;
    height: auto;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    padding: 12px 4vw;
    gap: 10px;
    border-bottom: 1px solid var(--line);
    &__brand { padding: 0; font-size: 22px; }
    &__label { display: none; }
    &__nav { order: 3; flex: 1 0 100%; flex-direction: row; display: flex; gap: 4px; }
    .navitem { flex: 1; justify-content: center; padding: 0; font-size: 13px; gap: 4px; }
    .dropdown__foot { margin: 0 0 0 auto; border: none; padding: 0; }
    &__foot { padding: 0; }
  }
}
</style>
