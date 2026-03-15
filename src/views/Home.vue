<template>
  <div class="p-4">
    <van-nav-bar title="茶品牌平台 v3.0" />
    
    <div class="mt-8 text-center">
      <van-icon name="points" size="64" class="text-primary mb-4" />
      <h1 class="text-2xl font-bold text-gray-800 mb-2">欢迎来到数字茶园</h1>
      <p class="text-gray-500 mb-8">Vue 3 + Vant 5 + Tailwind CSS 已就绪</p>
      
      <van-button type="primary" block round @click="testApi">测试后端连接</van-button>
      
      <div v-if="apiStatus" class="mt-4 p-4 bg-white rounded-lg shadow text-left">
        <p class="text-sm font-mono text-gray-600">{{ apiStatus }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { showToast } from 'vant'

const apiStatus = ref('')

const testApi = async () => {
  try {
    const res = await axios.get('/api/v1/health')
    apiStatus.value = JSON.stringify(res.data, null, 2)
    showToast('连接成功')
  } catch (err) {
    apiStatus.value = `连接失败: ${err.message}`
    showToast('连接失败')
  }
}
</script>
