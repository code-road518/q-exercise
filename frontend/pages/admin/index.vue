<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-gray-900">数据概览</h1>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="card">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">总题目数</p>
            <p class="text-3xl font-bold text-blue-600">{{ stats.totalQuestions || 0 }}</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl">📝</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">总试卷数</p>
            <p class="text-3xl font-bold text-green-600">{{ stats.totalExams || 0 }}</p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl">📋</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">用户总数</p>
            <p class="text-3xl font-bold text-purple-600">{{ stats.totalUsers || 0 }}</p>
          </div>
          <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl">👥</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">答题总数</p>
            <p class="text-3xl font-bold text-orange-600">{{ stats.totalSubmissions || 0 }}</p>
          </div>
          <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl">✅</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="card">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">最近活动</h2>
      <div class="space-y-3">
        <div v-for="activity in recentActivities" :key="activity.id" class="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
          <div class="flex items-center space-x-3">
            <span>{{ activity.icon }}</span>
            <div>
              <p class="text-sm font-medium text-gray-900">{{ activity.description }}</p>
              <p class="text-xs text-gray-500">{{ activity.time }}</p>
            </div>
          </div>
        </div>
        <div v-if="recentActivities.length === 0" class="text-center py-8 text-gray-500">
          暂无活动记录
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi()

const stats = ref({
  totalQuestions: 0,
  totalExams: 0,
  totalUsers: 0,
  totalSubmissions: 0
})

const recentActivities = ref([
  { id: 1, icon: '📝', description: '新增题目：JavaScript 基础', time: '10 分钟前' },
  { id: 2, icon: '📋', description: '创建试卷：前端综合测试', time: '1 小时前' },
  { id: 3, icon: '✅', description: '用户完成考试', time: '2 小时前' }
])

onMounted(async () => {
  try {
    const data = await api.get('/admin/stats')
    stats.value = data
  } catch (error) {
    console.error('Failed to load admin stats:', error)
  }
})

definePageMeta({
  layout: 'admin'
})
</script>
