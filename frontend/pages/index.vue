<template>
  <div class="space-y-8">
    <!-- Hero Section -->
    <section class="text-center py-12">
      <h1 class="text-4xl font-bold text-gray-900 mb-4">
        高效刷题，轻松备考
      </h1>
      <p class="text-xl text-gray-600 mb-8">
        专业题库 · 专项练习 · 模拟试卷 · 智能分析
      </p>
      <div class="flex justify-center space-x-4">
        <NuxtLink to="/practice" class="btn-primary px-8 py-3 text-lg">
          开始练习
        </NuxtLink>
        <NuxtLink to="/exam" class="btn-secondary px-8 py-3 text-lg">
          模拟考试
        </NuxtLink>
      </div>
    </section>

    <!-- Stats -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="card text-center">
        <div class="text-3xl font-bold text-blue-600 mb-2">1000+</div>
        <div class="text-gray-600">精选题目</div>
      </div>
      <div class="card text-center">
        <div class="text-3xl font-bold text-green-600 mb-2">50+</div>
        <div class="text-gray-600">知识分类</div>
      </div>
      <div class="card text-center">
        <div class="text-3xl font-bold text-purple-600 mb-2">100+</div>
        <div class="text-gray-600">模拟试卷</div>
      </div>
    </section>

    <!-- Features -->
    <section class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div class="card">
        <h3 class="text-xl font-semibold text-gray-900 mb-4">📚 专项练习</h3>
        <p class="text-gray-600 mb-4">
          按知识点、难度分类，针对性突破薄弱环节。支持错题重做，智能推荐。
        </p>
        <NuxtLink to="/practice" class="text-blue-600 hover:text-blue-700 font-medium">
          开始专项练习 →
        </NuxtLink>
      </div>

      <div class="card">
        <h3 class="text-xl font-semibold text-gray-900 mb-4">📝 模拟试卷</h3>
        <p class="text-gray-600 mb-4">
          全真模拟考试环境，限时答题，自动评分。详细解析，帮助查漏补缺。
        </p>
        <NuxtLink to="/exam" class="text-blue-600 hover:text-blue-700 font-medium">
          查看模拟试卷 →
        </NuxtLink>
      </div>
    </section>

    <!-- User Stats (if logged in) -->
    <section v-if="authStore.isAuthenticated" class="card">
      <h3 class="text-xl font-semibold text-gray-900 mb-6">我的学习进度</h3>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="text-center p-4 bg-blue-50 rounded-lg">
          <div class="text-2xl font-bold text-blue-600">{{ stats.completedCount || 0 }}</div>
          <div class="text-sm text-gray-600">已完成题目</div>
        </div>
        <div class="text-center p-4 bg-green-50 rounded-lg">
          <div class="text-2xl font-bold text-green-600">{{ stats.correctRate || 0 }}%</div>
          <div class="text-sm text-gray-600">正确率</div>
        </div>
        <div class="text-center p-4 bg-purple-50 rounded-lg">
          <div class="text-2xl font-bold text-purple-600">{{ stats.examCount || 0 }}</div>
          <div class="text-sm text-gray-600">完成考试</div>
        </div>
        <div class="text-center p-4 bg-red-50 rounded-lg">
          <div class="text-2xl font-bold text-red-600">{{ stats.wrongCount || 0 }}</div>
          <div class="text-sm text-gray-600">错题本</div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore()
const api = useApi()

const stats = ref({
  completedCount: 0,
  correctRate: 0,
  examCount: 0,
  wrongCount: 0
})

onMounted(async () => {
  if (authStore.isAuthenticated) {
    try {
      const data = await api.get('/user/stats')
      stats.value = data
    } catch (error) {
      console.error('Failed to load stats:', error)
    }
  }
})
</script>
