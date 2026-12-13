<template>
  <div class="app-layout">
    <AppSidebar />
    <div class="app-layout__main">
      <main class="app-layout__content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppSidebar from './components/AppSidebar.vue'
</script>

<style lang="scss" scoped src="./style.scss"></style>
