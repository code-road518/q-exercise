<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Back Button -->
    <button @click="router.back()" class="text-gray-600 hover:text-gray-900 flex items-center space-x-2">
      <span>←</span>
      <span>返回</span>
    </button>

    <!-- Exam Info -->
    <div v-if="!examStarted" class="card">
      <div class="flex justify-between items-start mb-6">
        <div>
          <div class="flex items-center space-x-2 mb-2">
            <span class="px-2 py-1 text-xs font-medium rounded" :class="difficultyClass(exam?.difficulty || 'medium')">
              {{ difficultyText(exam?.difficulty || 'medium') }}
            </span>
          </div>
          <h1 class="text-2xl font-bold text-gray-900 mb-2">{{ exam?.title }}</h1>
          <p class="text-gray-600">{{ exam?.description }}</p>
        </div>
      </div>

      <!-- Exam Details -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div class="text-center p-4 bg-blue-50 rounded-lg">
          <div class="text-2xl font-bold text-blue-600">{{ exam?.duration }}</div>
          <div class="text-sm text-gray-600">分钟</div>
        </div>
        <div class="text-center p-4 bg-green-50 rounded-lg">
          <div class="text-2xl font-bold text-green-600">{{ exam?.questionCount }}</div>
          <div class="text-sm text-gray-600">题目数量</div>
        </div>
        <div class="text-center p-4 bg-purple-50 rounded-lg">
          <div class="text-2xl font-bold text-purple-600">{{ exam?.totalScore }}</div>
          <div class="text-sm text-gray-600">总分</div>
        </div>
        <div class="text-center p-4 bg-yellow-50 rounded-lg">
          <div class="text-2xl font-bold text-yellow-600">{{ Math.round((exam?.totalScore || 0) / (exam?.questionCount || 1)) }}</div>
          <div class="text-sm text-gray-600">每题分数</div>
        </div>
      </div>

      <!-- Categories -->
      <div class="mb-8">
        <h3 class="text-lg font-semibold text-gray-900 mb-3">涉及知识点</h3>
        <div class="flex flex-wrap gap-2">
          <span v-for="cat in exam?.categories" :key="cat" class="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm">
            {{ cat }}
          </span>
        </div>
      </div>

      <!-- Instructions -->
      <div class="bg-gray-50 rounded-lg p-6 mb-8">
        <h3 class="text-lg font-semibold text-gray-900 mb-3">考试须知</h3>
        <ul class="space-y-2 text-gray-600">
          <li>• 考试限时 {{ exam?.duration }} 分钟，时间到自动提交</li>
          <li>• 共 {{ exam?.questionCount }} 道题，总分 {{ exam?.totalScore }} 分</li>
          <li>• 提交前可检查所有答案</li>
          <li>• 提交后不可修改，立即显示成绩</li>
        </ul>
      </div>

      <!-- Start Button -->
      <div class="text-center">
        <button @click="startExam" class="btn-primary px-12 py-4 text-lg">
          开始考试
        </button>
      </div>
    </div>

    <!-- Exam Interface -->
    <div v-else class="space-y-6">
      <!-- Timer & Progress -->
      <div class="card sticky top-4 z-10">
        <div class="flex justify-between items-center">
          <div class="flex items-center space-x-4">
            <span class="text-lg font-semibold">剩余时间：</span>
            <span :class="timeRemaining < 300 ? 'text-red-600' : 'text-blue-600'" class="text-2xl font-mono font-bold">
              {{ formatTime(timeRemaining) }}
            </span>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-gray-600">已答：{{ answeredCount }}/{{ questions.length }}</span>
            <button @click="submitExam" class="btn-primary">
              提交试卷
            </button>
          </div>
        </div>
      </div>

      <!-- Questions -->
      <div v-for="(question, index) in questions" :key="question.id" class="card">
        <div class="flex justify-between items-start mb-4">
          <h3 class="text-lg font-semibold text-gray-900">
            第 {{ index + 1 }} 题
            <span v-if="answers[question.id]" class="ml-2 text-green-600">✓</span>
          </h3>
          <span class="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
            {{ question.category }}
          </span>
        </div>

        <p class="text-gray-700 whitespace-pre-line mb-6">{{ question.content }}</p>

        <!-- Options -->
        <div class="space-y-3">
          <div
            v-for="option in question.options"
            :key="option.key"
            @click="selectAnswer(question.id, option.key)"
            class="p-4 border-2 rounded-lg cursor-pointer transition-all"
            :class="answers[question.id] === option.key ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300'"
          >
            <div class="flex items-center space-x-3">
              <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                   :class="answers[question.id] === option.key ? 'border-blue-600 bg-blue-600' : 'border-gray-300'">
                <div v-if="answers[question.id] === option.key" class="w-3 h-3 bg-white rounded-full"></div>
              </div>
              <span class="font-medium">{{ option.key }}.</span>
              <span class="text-gray-700">{{ option.value }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Submit Button (Bottom) -->
      <div class="card sticky bottom-4">
        <div class="flex justify-between items-center">
          <button @click="scrollToTop" class="btn-secondary">
            返回顶部
          </button>
          <button @click="submitExam" class="btn-primary px-12">
            提交试卷
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Exam, Question } from '~/types'

const route = useRoute()
const router = useRouter()
const api = useApi()

const exam = ref<Exam | null>(null)
const questions = ref<Question[]>([])
const examStarted = ref(false)
const answers = ref<Record<string, string>>({})
const timeRemaining = ref(0)
let timerInterval: NodeJS.Timeout | null = null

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

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const answeredCount = computed(() => Object.keys(answers.value).length)

const selectAnswer = (questionId: string, answer: string) => {
  answers.value[questionId] = answer
}

const startExam = async () => {
  if (!exam.value) return
  
  try {
    const result = await api.post(`/exams/${exam.value.id}/start`)
    questions.value = result.questions || []
    timeRemaining.value = (exam.value.duration || 0) * 60
    examStarted.value = true
    
    // Start timer
    timerInterval = setInterval(() => {
      timeRemaining.value--
      if (timeRemaining.value <= 0) {
        submitExam()
      }
    }, 1000)
    
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (error) {
    console.error('Failed to start exam:', error)
    alert('开始考试失败，请重试')
  }
}

const submitExam = async () => {
  if (!exam.value) return
  
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
  
  try {
    const result = await api.post(`/exams/${exam.value.id}/submit`, {
      answers: answers.value
    })
    
    // Navigate to results page
    router.push(`/exam/result/${result.examResultId}`)
  } catch (error) {
    console.error('Failed to submit exam:', error)
    alert('提交失败，请重试')
  }
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const loadExam = async () => {
  const id = route.params.id as string
  try {
    const data = await api.get(`/exams/${id}`)
    exam.value = data
  } catch (error) {
    console.error('Failed to load exam:', error)
    router.push('/exam')
  }
}

onMounted(() => {
  loadExam()
})

onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
})
</script>
