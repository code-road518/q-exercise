<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold text-gray-900">专项练习</h1>
      <div class="flex space-x-3">
        <select v-model="filters.difficulty" class="input-field w-32">
          <option value="">全部难度</option>
          <option value="easy">简单</option>
          <option value="medium">中等</option>
          <option value="hard">困难</option>
        </select>
        <select v-model="filters.category" class="input-field w-40">
          <option value="">全部分类</option>
          <option v-for="cat in categories" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>
    </div>

    <!-- Search -->
    <div class="card">
      <div class="flex space-x-4">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索题目..."
          class="input-field flex-1"
        />
        <button @click="loadQuestions" class="btn-primary">
          搜索
        </button>
      </div>
    </div>

    <!-- Question List -->
    <div class="grid gap-4">
      <div v-for="question in questions" :key="question.id" class="card hover:shadow-md transition-shadow cursor-pointer" @click="goToQuestion(question.id)">
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <div class="flex items-center space-x-2 mb-2">
              <span class="px-2 py-1 text-xs font-medium rounded" :class="difficultyClass(question.difficulty)">
                {{ difficultyText(question.difficulty) }}
              </span>
              <span class="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                {{ question.category }}
              </span>
              <span v-if="question.progress?.isCorrect !== undefined" class="px-2 py-1 text-xs rounded" :class="question.progress.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                {{ question.progress.isCorrect ? '✓ 已掌握' : '✗ 需复习' }}
              </span>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ question.title }}</h3>
            <div class="flex flex-wrap gap-2">
              <span v-for="tag in question.tags" :key="tag" class="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded">
                #{{ tag }}
              </span>
            </div>
          </div>
          <div class="text-right">
            <div class="text-sm text-gray-500">ID: {{ question.id.slice(0, 8) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="flex justify-center space-x-2">
      <button
        @click="currentPage--"
        :disabled="currentPage === 1"
        class="btn-secondary"
      >
        上一页
      </button>
      <span class="px-4 py-2 text-gray-600">
        第 {{ currentPage }} / {{ totalPages }} 页
      </span>
      <button
        @click="currentPage++"
        :disabled="currentPage === totalPages"
        class="btn-secondary"
      >
        下一页
      </button>
    </div>

    <!-- Empty State -->
    <div v-if="questions.length === 0 && !loading" class="card text-center py-12">
      <div class="text-gray-400 text-lg">暂无题目</div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Question } from '~/types'

const api = useApi()
const router = useRouter()

const questions = ref<Question[]>([])
const categories = ref<string[]>([])
const loading = ref(false)

const searchQuery = ref('')
const currentPage = ref(1)
const totalPages = ref(1)

const filters = ref({
  difficulty: '',
  category: ''
})

const difficultyClass = (diff: string) => {
  const classes = {
    easy: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    hard: 'bg-red-100 text-red-700'
  }
  return classes[diff as keyof typeof classes] || 'bg-gray-100 text-gray-700'
}

const difficultyText = (diff: string) => {
  const texts = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  }
  return texts[diff as keyof typeof texts] || diff
}

const goToQuestion = (id: string) => {
  router.push(`/practice/${id}`)
}

const loadQuestions = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: currentPage.value.toString(),
      limit: '10',
      ...(filters.value.difficulty && { difficulty: filters.value.difficulty }),
      ...(filters.value.category && { category: filters.value.category }),
      ...(searchQuery.value && { search: searchQuery.value })
    })
    
    const data = await api.get(`/questions?${params.toString()}`)
    questions.value = data.questions || []
    totalPages.value = data.totalPages || 1
  } catch (error) {
    console.error('Failed to load questions:', error)
  } finally {
    loading.value = false
  }
}

const loadCategories = async () => {
  try {
    const data = await api.get('/questions/meta/categories')
    categories.value = data.categories || []
  } catch (error) {
    console.error('Failed to load categories:', error)
  }
}

watch([currentPage, filters, searchQuery], () => {
  loadQuestions()
}, { deep: true })

onMounted(() => {
  loadCategories()
  loadQuestions()
})
</script>
