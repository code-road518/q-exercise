<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold text-gray-900">模拟试卷</h1>
    </div>

    <!-- Exam List -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="exam in exams" :key="exam.id" class="card hover:shadow-lg transition-shadow cursor-pointer" @click="goToExam(exam.id)">
        <div class="flex justify-between items-start mb-4">
          <span class="px-2 py-1 text-xs font-medium rounded" :class="difficultyClass(exam.difficulty)">
            {{ difficultyText(exam.difficulty) }}
          </span>
          <span v-if="!exam.isActive" class="px-2 py-1 text-xs bg-gray-100 text-gray-500 rounded">
            未启用
          </span>
        </div>
        
        <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ exam.title }}</h3>
        <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ exam.description }}</p>
        
        <div class="flex items-center justify-between text-sm text-gray-500">
          <div class="flex items-center space-x-4">
            <span>⏱️ {{ exam.duration }}分钟</span>
            <span>📝 {{ exam.questionCount }}题</span>
          </div>
          <span class="font-medium text-blue-600">{{ exam.totalScore }}分</span>
        </div>

        <div class="mt-4 pt-4 border-t border-gray-100">
          <div class="flex flex-wrap gap-2">
            <span v-for="cat in exam.categories.slice(0, 3)" :key="cat" class="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded">
              {{ cat }}
            </span>
            <span v-if="exam.categories.length > 3" class="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
              +{{ exam.categories.length - 3 }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="exams.length === 0 && !loading" class="card text-center py-12">
      <div class="text-gray-400 text-lg">暂无试卷</div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Exam } from '~/types'

const router = useRouter()
const api = useApi()

const exams = ref<Exam[]>([])
const loading = ref(false)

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

const goToExam = (id: string) => {
  router.push(`/exam/${id}`)
}

const loadExams = async () => {
  loading.value = true
  try {
    const data = await api.get('/exams')
    exams.value = data.exams || []
  } catch (error) {
    console.error('Failed to load exams:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadExams()
})
</script>
