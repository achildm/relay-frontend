<script setup lang="ts">
import { ref } from 'vue'
import {loginAPI} from "@/api/login.ts";
import {ElMessage} from "element-plus";
import {useUserStore} from "@/store/useUserStore.ts";
import router from "@/router";

const userStore = useUserStore()
const username = ref<string>()
const password = ref<string>()

const handleLogin = async () => {
  try {
    const res = await loginAPI(username.value, password.value)
    userStore.setUserInfo(res.data)
    router.push('/dashboard')
  } catch (e) {
    console.error('登录失败：', e)
    ElMessage.error('登录失败')
  }
}
</script>

<template>
  <div class="login">
    <div class="login__card">
      <div class="login__brand">
        <span class="dot"></span>
        <span>RELAY</span>
      </div>
      <h3>欢迎回来</h3>
      <p class="login__sub">登录以进入媒资管理中台</p>

      <!-- TODO(P2 自行实现)：表单校验、调 mock /auth/login、存双 token、跳转 -->
      <form class="login__form" @submit.prevent>
        <div class="input">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21a8 8 0 1 0-16 0" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <input v-model="username" type="text" placeholder="用户名" autocomplete="username" />
        </div>
        <div class="input">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <input v-model="password" type="password" placeholder="密码" autocomplete="current-password" />
        </div>
        <button class="btn btn--primary" @click="handleLogin" type="submit">登录</button>
      </form>

      <div class="login__hint">
        <b>测试账号</b>（密码均为 <code>123456</code>）：<br />
        <code>admin</code> 超级管理员 · <code>editor</code> 内容运营 ·
        <code>viewer</code> 只读审计
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./style.scss"></style>
