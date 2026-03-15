<template>
  <div id="app">
    <router-view />
    <!-- 底部导航 - 除开屏页外都显示 -->
    <BottomNav v-if="!['landing'].includes(currentRoute)" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BottomNav from './components/BottomNav.vue'

const route = useRoute()
const currentRoute = computed(() => route.name)
</script>

<style>
/* 基础样式 */
#app {
  font-family: 'PingFang SC', 'Noto Sans TC', 'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
  margin: 0;
  padding: 0;
}

body {
  margin: 0;
  padding: 0;
  background-color: #F2EFE9;
}

/* 引入全局样式和依赖 */
@import './assets/styles/global.css';
@import 'https://cdn.jsdelivr.net/npm/font-awesome@4.7.0/css/font-awesome.min.css';
</style>
