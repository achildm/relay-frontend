import {defineStore} from "pinia";
import {ref} from "vue";

export interface UserInfo {
  accessToken: string
  refreshToken: string
  user: {
    id?: string
    username?: string
    nickname?: string
    role?: string
    avatar?: string
    status?: string
    createAt?: string,
    permissions?: string[]
  }
}

const emptyUserInfo = (): UserInfo => ({
  accessToken: '',
  refreshToken: '',
  user: {}
})

export const useUserStore = defineStore(
  'user',
  () => {
    const userInfo = ref<UserInfo>(emptyUserInfo())

    const setUserInfo = (data: UserInfo) => {
      userInfo.value = data
    }

    const clearInfo = () => {
      userInfo.value = emptyUserInfo()
    }

    const hasPermission = (permission: string): boolean => {
      return userInfo.value.user.permissions?.includes(permission) ?? false
    }

    return {
      userInfo,
      setUserInfo,
      clearInfo,
      hasPermission
    }
  },
  {
    persist: true
  }
)
