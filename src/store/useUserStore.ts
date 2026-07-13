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
    createAt?: string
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

    return {
      userInfo,
      setUserInfo,
      clearInfo
    }
  },
  {
    persist: true
  }
)
