<script setup lang="ts">
  import {useUserStore} from "@/store/useUserStore.ts";
  import {computed} from "vue";

  const store = useUserStore()

  const allMenu = [
    {
      title: '数据看板',
      // pic:
      path: '/dashboard',
      permission: ''
    },
    {
      title: '媒资管理',
      // pic:
      path: '/media',
      permission: ''
    },
    {
      title: '上传中心',
      // pic:
      path: '/upload',
      permission: 'upload:access'
    },
  ]

  const menu = computed(() => {
    return allMenu.filter(m => !m.permission || store.hasPermission(m.permission))
  })
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar__brand">
      <span class="dot"></span>
      <span>RELAY</span>
    </div>

    <!-- TODO(P2 自行实现)：按角色(RBAC)动态渲染菜单，viewer 不显示上传中心 -->
    <nav class="sidebar__nav">
      <RouterLink v-for="item in menu" :to="item.path" class="navitem">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
        <span>{{ item.title }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar__foot">
      <div class="avatar">A</div>
      <div class="who">
        admin
        <small>超级管理员</small>
      </div>
    </div>
  </aside>
</template>

<style lang="scss" scoped>
.sidebar {
  background: var(--sidebar);
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;

  &__brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 18px;
    font-family: var(--font-mono);
    font-weight: 600;

    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--brand);
      box-shadow: 0 0 0 3px var(--brand-ghost);
      flex: none;
    }
  }

  &__nav {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 12px;
  }

  &__foot {
    margin-top: auto;
    padding: 14px 16px;
    border-top: 1px solid var(--line);
    display: flex;
    align-items: center;
    gap: 10px;

    .who {
      font-size: 13px;
      line-height: 1.25;

      small {
        display: block;
        color: var(--faint);
        font-size: 11px;
      }
    }
  }
}

.navitem {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  color: var(--muted);
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;

  svg {
    width: 18px;
    height: 18px;
    flex: none;
  }

  &:hover {
    background: var(--surface-2);
    color: var(--text);
  }

  // vue-router 自动加的激活类
  &.router-link-active {
    background: var(--brand-ghost);
    color: var(--brand);
    font-weight: 600;
  }

  .star {
    margin-left: auto;
    color: var(--brand);
    font-size: 11px;
  }
}
</style>
