<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Admin Header -->
    <header class="bg-white shadow-sm border-b border-gray-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center space-x-4">
            <NuxtLink to="/" class="text-blue-600 hover:text-blue-700">
              ← 返回前台
            </NuxtLink>
            <h1 class="text-xl font-bold text-gray-900">管理后台</h1>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-sm text-gray-600">{{ authStore.userName }}</span>
            <button @click="logout" class="text-sm text-red-600 hover:text-red-700">
              退出
            </button>
          </div>
        </div>
      </div>
    </header>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Sidebar -->
        <aside class="md:col-span-1">
          <nav class="card p-4 space-y-2">
            <NuxtLink 
              v-for="item in navItems" 
              :key="item.path"
              :to="item.path"
              class="block px-4 py-2 rounded-lg transition-colors"
              :class="$route.path === item.path ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'"
            >
              {{ item.name }}
            </NuxtLink>
          </nav>
        </aside>

        <!-- Main Content -->
        <main class="md:col-span-3">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const authStore = useAuthStore()

const navItems = [
  { name: '📊 数据概览', path: '/admin' },
  { name: '📝 题目管理', path: '/admin/questions' },
  { name: '📋 试卷管理', path: '/admin/exams' },
  { name: '👥 用户管理', path: '/admin/users' },
  { name: '⚙️ 系统设置', path: '/admin/settings' }
]

const logout = () => {
  authStore.logout()
  router.push('/')
}

definePageMeta({
  middleware: ['auth']
})
</script>
