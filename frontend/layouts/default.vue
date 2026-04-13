<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo -->
          <NuxtLink to="/" class="flex items-center space-x-2">
            <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-lg">P</span>
            </div>
            <span class="text-xl font-bold text-gray-900">刷题应用</span>
          </NuxtLink>

          <!-- Navigation -->
          <nav class="hidden md:flex items-center space-x-8">
            <NuxtLink to="/" class="text-gray-600 hover:text-blue-600 transition-colors">首页</NuxtLink>
            <NuxtLink to="/practice" class="text-gray-600 hover:text-blue-600 transition-colors">专项练习</NuxtLink>
            <NuxtLink to="/exam" class="text-gray-600 hover:text-blue-600 transition-colors">模拟试卷</NuxtLink>
          </nav>

          <!-- User Menu -->
          <div class="flex items-center space-x-4">
            <template v-if="authStore.isAuthenticated">
              <NuxtLink v-if="authStore.isAdmin" to="/admin" class="text-sm text-gray-600 hover:text-blue-600">
                管理后台
              </NuxtLink>
              <div class="flex items-center space-x-2">
                <span class="text-sm text-gray-600">{{ authStore.userName }}</span>
                <button @click="handleLogout" class="text-sm text-red-600 hover:text-red-700">
                  退出
                </button>
              </div>
            </template>
            <template v-else>
              <NuxtLink to="/login" class="btn-primary">登录</NuxtLink>
              <NuxtLink to="/register" class="btn-secondary">注册</NuxtLink>
            </template>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-gray-100 mt-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p class="text-center text-gray-500 text-sm">
          © 2024 刷题应用 - 专业刷题平台
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore()

const handleLogout = () => {
  authStore.logout()
  navigateTo('/')
}

onMounted(() => {
  authStore.loadFromStorage()
})
</script>
