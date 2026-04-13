<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="max-w-md w-full">
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
          <span class="text-white font-bold text-3xl">P</span>
        </div>
        <h1 class="text-2xl font-bold text-gray-900">刷题应用</h1>
        <p class="text-gray-600 mt-2">请登录您的账号</p>
      </div>

      <div class="card">
        <form @submit.prevent="handleLogin" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">邮箱</label>
            <input
              v-model="email"
              type="email"
              required
              class="input-field"
              placeholder="请输入邮箱"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">密码</label>
            <input
              v-model="password"
              type="password"
              required
              class="input-field"
              placeholder="请输入密码"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="btn-primary w-full py-3"
          >
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            还没有账号？
            <NuxtLink to="/register" class="text-blue-600 hover:text-blue-700 font-medium">
              立即注册
            </NuxtLink>
          </p>
        </div>

        <div class="mt-4 p-4 bg-gray-50 rounded-lg">
          <p class="text-xs text-gray-500 text-center">
            测试账号：admin@practice.app / admin123
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const authStore = useAuthStore()
const api = useApi()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await api.post('/auth/login', {
      email: email.value,
      password: password.value
    })
    
    authStore.setAuth(result.user, result.token)
    router.push('/')
  } catch (err: any) {
    error.value = err.message || '登录失败，请检查账号密码'
  } finally {
    loading.value = false
  }
}

definePageMeta({
  layout: false
})
</script>
