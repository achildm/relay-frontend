import axios, {type AxiosError, type InternalAxiosRequestConfig} from 'axios'
import {refreshAPI} from '@/api/login.ts'
import router from '@/router'
import {useUserStore} from '@/store/useUserStore.ts'
import {useUploadStore} from "@/store/useUploadStore.ts";

declare module 'axios' {
  interface AxiosRequestConfig {
    /** 跳过 401 刷新逻辑；刷新和退出接口不能触发二次刷新。 */
    skipAuthRefresh?: boolean
  }

  interface InternalAxiosRequestConfig {
    _retry?: boolean
  }
}

type PendingRequest = {
  retry: () => void
  reject: (reason?: unknown) => void
}

const httpInstance = axios.create({
  baseURL: '/api',
})

let isRefreshing = false
let pendingQueue: PendingRequest[] = []
let authGeneration = 0

const rejectPendingQueue = (reason: unknown) => {
  const queue = pendingQueue
  pendingQueue = []
  queue.forEach(item => item.reject(reason))
}

const retryPendingQueue = () => {
  const queue = pendingQueue
  pendingQueue = []
  queue.forEach(item => item.retry())
}

export const resetAuthRefreshQueue = (reason: unknown = new Error('登录状态已清除')) => {
  authGeneration++
  isRefreshing = false
  rejectPendingQueue(reason)
}

const clearAuthAndRedirect = (reason: unknown) => {
  resetAuthRefreshQueue(reason)
  useUploadStore().pauseActiveTasks()
  useUserStore().clearInfo()
  void router.replace('/login')
}

httpInstance.interceptors.request.use(
  config => {
    if (!config.headers.Authorization) {
      const accessToken = useUserStore().userInfo.accessToken
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`
      }
    }

    return config
  },
  error => Promise.reject(error),
)

httpInstance.interceptors.response.use(
  response => response.data,
  async (error: AxiosError) => {
    const config = error.config as InternalAxiosRequestConfig | undefined
    const status = error.response?.status

    // 非 401、刷新/退出等显式跳过请求，以及已经重试过的请求都直接向外抛错。
    if (
      status !== 401
      || !config
      || config._retry
      || config.skipAuthRefresh
      || config.url === '/auth/refresh'
    ) {
      return Promise.reject(error)
    }

    config._retry = true
    const userStore = useUserStore()
    const refreshToken = userStore.userInfo.refreshToken

    if (!refreshToken) {
      clearAuthAndRedirect(error)
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({
          retry: () => {
            void httpInstance(config).then(resolve, reject)
          },
          reject,
        })
      })
    }

    isRefreshing = true
    const generation = authGeneration

    try {
      const response = await refreshAPI(refreshToken)
      const accessToken = response.data?.accessToken
      const nextRefreshToken = response.data?.refreshToken

      if (!accessToken || !nextRefreshToken) {
        throw new Error('刷新登录状态失败：服务端未返回有效 token')
      }

      // 用户可能在等待 refresh 响应时已主动退出，不能再恢复凭据。
      if (generation !== authGeneration) {
        return Promise.reject(new Error('登录状态已清除'))
      }

      userStore.setUserInfo({
        ...userStore.userInfo,
        accessToken,
        refreshToken: nextRefreshToken,
      })

      isRefreshing = false
      retryPendingQueue()
      return httpInstance(config)
    } catch (refreshError) {
      // 主动退出会先递增 generation 并清空状态，后到的 refresh 失败不应重复跳转。
      if (generation === authGeneration) {
        console.error('刷新登录状态失败：', refreshError)
        clearAuthAndRedirect(refreshError)
      }
      return Promise.reject(refreshError)
    }
  },
)

export default httpInstance
