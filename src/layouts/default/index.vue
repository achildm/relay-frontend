<template>
  <div class="app-layout">
    <AppSidebar />
    <div class="app-layout__main">
      <AppTopbar />
      <main class="app-layout__content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppSidebar from './components/AppSidebar.vue'
import AppTopbar from './components/AppTopbar.vue'
</script>

<style lang="scss" scoped src="./style.scss"></style>
