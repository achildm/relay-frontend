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

// 获取当前登录用户个人信息
export function getLoginInfoAPI() {
  return request({
    method: 'GET',
    url: '/auth/me'
  });
}
