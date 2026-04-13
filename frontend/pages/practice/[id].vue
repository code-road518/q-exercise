<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Back Button -->
    <button @click="router.back()" class="text-gray-600 hover:text-gray-900 flex items-center space-x-2">
      <span>←</span>
      <span>返回</span>
    </button>

    <!-- Question Card -->
    <div class="card">
      <!-- Header -->
      <div class="flex justify-between items-start mb-6">
        <div>
          <div class="flex items-center space-x-2 mb-2">
            <span class="px-2 py-1 text-xs font-medium rounded" :class="difficultyClass(question?.difficulty || 'medium')">
              {{ difficultyText(question?.difficulty || 'medium') }}
            </span>
            <span class="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
              {{ question?.category }}
            </span>
          </div>
          <h1 class="text-2xl font-bold text-gray-900">{{ question?.title }}</h1>
        </div>
      </div>

      <!-- Content -->
      <div class="prose max-w-none mb-8">
        <p class="text-gray-700 whitespace-pre-line">{{ question?.content }}</p>
      </div>

      <!-- Options -->
      <div v-if="question?.options" class="space-y-3 mb-8">
        <div
          v-for="option in question.options"
          :key="option.key"
          @click="selectOption(option.key)"
          class="p-4 border-2 rounded-lg cursor-pointer transition-all"
          :class="getOptionClass(option.key)"
        >
          <div class="flex items-center space-x-3">
            <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                 :class="selectedAnswer === option.key ? 'border-blue-600 bg-blue-600' : 'border-gray-300'">
              <div v-if="selectedAnswer === option.key" class="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <span class="font-medium">{{ option.key }}.</span>
            <span class="text-gray-700">{{ option.value }}</span>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex justify-between items-center">
        <button @click="submitAnswer" :disabled="!selectedAnswer || submitting" class="btn-primary px-8">
          {{ submitting ? '提交中...' : '提交答案' }}
        </button>
        <button @click="showAnalysis = !showAnalysis" class="text-blue-600 hover:text-blue-700">
          {{ showAnalysis ? '隐藏解析' : '查看解析' }}
        </button>
      </div>
    </div>

    <!-- Analysis -->
    <div v-if="showAnalysis && question" class="card bg-green-50 border-green-200">
      <h3 class="text-lg font-semibold text-green-800 mb-3">答案解析</h3>
      <div class="text-green-700 whitespace-pre-line">{{ question.analysis }}</div>
      
      <div v-if="userProgress" class="mt-4 pt-4 border-t border-green-200">
        <div class="flex items-center space-x-2">
          <span class="font-medium">你的答案：</span>
          <span :class="userProgress.isCorrect ? 'text-green-600' : 'text-red-600'" class="font-bold">
            {{ Array.isArray(userProgress.userAnswer) ? userProgress.userAnswer.join(', ') : userProgress.userAnswer }}
          </span>
        </div>
        <div class="flex items-center space-x-2 mt-2">
          <span class="font-medium">正确答案：</span>
          <span class="text-green-600 font-bold">
            {{ Array.isArray(question.answer) ? question.answer.join(', ') : question.answer }}
          </span>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <div class="flex justify-between">
      <button @click="goToNext(-1)" class="btn-secondary">
        ← 上一题
      </button>
      <button @click="goToNext(1)" class="btn-primary">
        下一题 →
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Question, UserProgress } from '~/types'

const route = useRoute()
const router = useRouter()
const api = useApi()

const question = ref<Question | null>(null)
const selectedAnswer = ref<string>('')
const submitting = ref(false)
const showAnalysis = ref(false)
const userProgress = ref<UserProgress | null>(null)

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

const getOptionClass = (key: string) => {
  if (!userProgress.value) {
    return selectedAnswer.value === key 
      ? 'border-blue-600 bg-blue-50' 
      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
  }
  
  if (key === question.value?.answer) {
    return 'border-green-600 bg-green-50'
  }
  if (key === userProgress.value.userAnswer && !userProgress.value.isCorrect) {
    return 'border-red-600 bg-red-50'
  }
  return 'border-gray-200 opacity-50'
}

const selectOption = (key: string) => {
  if (userProgress.value) return // Already answered
  selectedAnswer.value = key
}

const submitAnswer = async () => {
  if (!selectedAnswer.value || !question.value) return
  
  submitting.value = true
  try {
    const result = await api.post('/user/submit', {
      questionId: question.value.id,
      answer: selectedAnswer.value
    })
    
    userProgress.value = result.progress
    showAnalysis.value = true
  } catch (error) {
    console.error('Failed to submit answer:', error)
    alert('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

const goToNext = (delta: number) => {
  // In a real app, this would navigate to the next question in the same category
  router.push('/practice')
}

const loadQuestion = async () => {
  const id = route.params.id as string
  try {
    const data = await api.get(`/questions/${id}`)
    question.value = data
    
    // Load user progress if exists
    try {
      const progressData = await api.get(`/user/progress?questionId=${id}`)
      if (progressData) {
        userProgress.value = progressData
        if (userProgress.value.userAnswer) {
          selectedAnswer.value = Array.isArray(userProgress.value.userAnswer) 
            ? userProgress.value.userAnswer[0] 
            : userProgress.value.userAnswer
        }
      }
    } catch (e) {
      // No progress yet
    }
  } catch (error) {
    console.error('Failed to load question:', error)
    router.push('/practice')
  }
}

onMounted(() => {
  loadQuestion()
})
</script>
