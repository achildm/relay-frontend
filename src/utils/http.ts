import axios from "axios";
import {useUserStore} from "@/store/useUserStore.ts";
import {refreshAPI} from "@/api/login.ts";
import {request} from "@/utils/request.ts";
import router from "@/router";

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retry?: boolean
  }
}

const httpInstance = axios.create({
  baseURL: '/api'
})

httpInstance.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    const at = userStore.userInfo.accessToken

    if (at) {
      config.headers.Authorization = `Bearer ${at}`
    }

    return config
  },
  (e) => {
    Promise.reject(e)
  }
)

httpInstance.interceptors.response.use(
  (res) => {
    return  res.data
  },
  async (e) => {
    const config = e.config
    const status = e.response?.status
    const userStore = useUserStore()

    // 只有「非刷新接口」且「没重试过」的 401 才尝试刷新
    // 排除 /auth/refresh 是关键：它自己失败（400/401）时不会再触发刷新，避免死循环
    if (status === 401 && !config._retry && config.url !== '/auth/refresh') {
      config._retry = true

      const rt = userStore.userInfo.refreshToken
      // 根本没有 refreshToken（未登录 / 已登出）→ 别发注定 400 的刷新请求，直接去登录
      if (!rt) {
        userStore.clearInfo()
        router.push('/login')
        return Promise.reject(e)
      }

      try {
        const res = await refreshAPI(rt)

        userStore.setUserInfo({
          ...userStore.userInfo,
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken
        })

        return httpInstance(config)
      } catch (err) {
        console.error('rt刷新失败：', err)
        userStore.clearInfo()
        router.push('/login')
        return Promise.reject(err)
      }
    }

    return Promise.reject(e)
  }
)

export default httpInstance
