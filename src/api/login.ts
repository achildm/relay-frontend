import {request} from "@/utils/request.ts";

// 用户登录
export function loginAPI(username: string | undefined, password: string | undefined) {
  return request({
    method: 'POST',
    url: '/auth/login',
    data: {
      username,
      password
    }
  })
}

// at和rt刷新
export function refreshAPI(refreshToken: string) {
  return request({
    method: 'POST',
    url: '/auth/refresh',
    data: {refreshToken}
  })
}

// 当前登录用户信息
export function getLoginInfoAPI() {
  return request({
    method: 'GET',
    url: '/auth/me'
  });
}

// 退出登录：调用方会先清空本地登录态，故显式携带退出前捕获的 access token。
export function logoutAPI(accessToken: string) {
  return request({
    method: 'POST',
    url: '/auth/logout',
    skipAuthRefresh: true,
    headers: accessToken ? {Authorization: `Bearer ${accessToken}`} : undefined,
  })
}
