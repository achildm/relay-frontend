import { createRouter, createWebHistory } from 'vue-router'
import {useUserStore} from "@/store/useUserStore.ts";

// 静态路由骨架：仅用于预览各静态页面。
// TODO(P2 自行实现)：登录态守卫、按角色动态注入路由(RBAC)、页面标题等
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/index.vue'),
      meta: { title: '登录' },
    },
    {
      path: '/',
      component: () => import('@/layouts/default/index.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/dashboard/index.vue'),
          meta: { title: '数据看板' },
        },
        {
          path: 'media',
          name: 'media',
          component: () => import('@/views/media/index.vue'),
          meta: { title: '媒资管理' },
        },
        {
          path: 'media/:id',
          name: 'media-detail',
          component: () => import('@/views/media-detail/index.vue'),
          meta: { title: '媒资详情' },
        },
        {
          path: 'upload',
          name: 'upload',
          component: () => import('@/views/upload/index.vue'),
          meta: { title: '上传中心', permission: 'upload:access' },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const store = useUserStore()
  const logged = !!store.userInfo.accessToken

  if (!logged && to.path !== '/login') {
    return '/login'
  }

  if (logged && to.path === 'login') {
    return '/'
  }

  if (to.meta.permission && !store.hasPermission(to.meta.permission as string)) {
    return '/'
  }

  return true
})

export default router
