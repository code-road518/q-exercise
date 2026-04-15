<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold text-gray-900">题目管理</h1>
      <button @click="showCreateModal = true" class="btn-primary">
        + 新建题目
      </button>
    </div>

    <!-- Filters -->
    <div class="card">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <select v-model="filters.category" class="input-field">
          <option value="">全部分类</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <select v-model="filters.difficulty" class="input-field">
          <option value="">全部难度</option>
          <option value="easy">简单</option>
          <option value="medium">中等</option>
          <option value="hard">困难</option>
        </select>
        <input v-model="searchQuery" type="text" placeholder="搜索题目..." class="input-field" />
        <button @click="loadQuestions" class="btn-primary">搜索</button>
      </div>
    </div>

    <!-- Question Table -->
    <div class="card overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">题目</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">分类</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">难度</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">类型</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="question in questions" :key="question.id">
            <td class="px-6 py-4">
              <div class="text-sm font-medium text-gray-900 truncate max-w-xs">{{ question.title }}</div>
            </td>
            <td class="px-6 py-4">
              <span class="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">{{ question.category }}</span>
            </td>
            <td class="px-6 py-4">
              <span class="px-2 py-1 text-xs rounded" :class="difficultyClass(question.difficulty)">
                {{ difficultyText(question.difficulty) }}
              </span>
            </td>
            <td class="px-6 py-4">
              <span class="text-sm text-gray-500">{{ typeText(question.type) }}</span>
            </td>
            <td class="px-6 py-4">
              <div class="flex space-x-2">
                <button @click="editQuestion(question)" class="text-blue-600 hover:text-blue-700 text-sm">编辑</button>
                <button @click="deleteQuestion(question.id)" class="text-red-600 hover:text-red-700 text-sm">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="questions.length === 0" class="text-center py-8 text-gray-500">暂无题目</div>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 class="text-xl font-bold mb-4">{{ editingQuestion ? '编辑题目' : '新建题目' }}</h2>
        <form @submit.prevent="saveQuestion" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">题目标题</label>
            <input v-model="formData.title" type="text" required class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">题目内容</label>
            <textarea v-model="formData.content" rows="4" required class="input-field"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">分类</label>
              <input v-model="formData.category" type="text" required class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">难度</label>
              <select v-model="formData.difficulty" required class="input-field">
                <option value="easy">简单</option>
                <option value="medium">中等</option>
                <option value="hard">困难</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">题目类型</label>
            <select v-model="formData.type" required class="input-field">
              <option value="single">单选题</option>
              <option value="multiple">多选题</option>
              <option value="judge">判断题</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">选项 (JSON 格式)</label>
            <textarea v-model="optionsJson" rows="4" class="input-field font-mono text-sm"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">正确答案</label>
            <input v-model="formData.answer" type="text" required class="input-field" placeholder="如：A 或 A,B,C" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">答案解析</label>
            <textarea v-model="formData.analysis" rows="3" class="input-field"></textarea>
          </div>
          <div class="flex justify-end space-x-3 pt-4">
            <button type="button" @click="closeModal" class="btn-secondary">取消</button>
            <button type="submit" :disabled="saving" class="btn-primary">{{ saving ? '保存中...' : '保存' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Question } from '~/types'

const api = useApi()

const questions = ref<Question[]>([])
const categories = ref<string[]>([])
const searchQuery = ref('')
const showCreateModal = ref(false)
const editingQuestion = ref<Question | null>(null)
const saving = ref(false)

const filters = ref({
  category: '',
  difficulty: ''
})

const formData = ref({
  title: '',
  content: '',
  category: '',
  difficulty: 'medium',
  type: 'single',
  answer: '',
  analysis: ''
})

const optionsJson = ref('[{"key": "A", "value": "选项 A"}, {"key": "B", "value": "选项 B"}]')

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

const typeText = (type: string) => {
  const texts = {
    single: '单选题',
    multiple: '多选题',
    judge: '判断题'
  }
  return texts[type as keyof typeof texts] || type
}

const loadQuestions = async () => {
  try {
    const params = new URLSearchParams({
      ...(filters.value.category && { category: filters.value.category }),
      ...(filters.value.difficulty && { difficulty: filters.value.difficulty }),
      ...(searchQuery.value && { search: searchQuery.value })
    })
    const data = await api.get(`/questions?${params.toString()}`)
    questions.value = data.questions || []
  } catch (error) {
    console.error('Failed to load questions:', error)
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

const editQuestion = (question: Question) => {
  editingQuestion.value = question
  formData.value = {
    title: question.title,
    content: question.content,
    category: question.category,
    difficulty: question.difficulty,
    type: question.type,
    answer: Array.isArray(question.answer) ? question.answer.join(',') : question.answer,
    analysis: question.analysis
  }
  optionsJson.value = JSON.stringify(question.options, null, 2)
  showCreateModal.value = true
}

const saveQuestion = async () => {
  saving.value = true
  try {
    const options = JSON.parse(optionsJson.value)
    const payload = {
      ...formData.value,
      options,
      answer: formData.value.type === 'multiple' ? formData.value.answer.split(',').map((a: string) => a.trim()) : formData.value.answer
    }

    if (editingQuestion.value) {
      await api.put(`/questions/${editingQuestion.value.id}`, payload)
    } else {
      await api.post('/questions', payload)
    }

    closeModal()
    loadQuestions()
  } catch (error) {
    console.error('Failed to save question:', error)
    alert('保存失败，请检查数据格式')
  } finally {
    saving.value = false
  }
}

const deleteQuestion = async (id: string) => {
  if (!confirm('确定要删除这道题目吗？')) return
  
  try {
    await api.delete(`/questions/${id}`)
    loadQuestions()
  } catch (error) {
    console.error('Failed to delete question:', error)
  }
}

const closeModal = () => {
  showCreateModal.value = false
  editingQuestion.value = null
  formData.value = {
    title: '',
    content: '',
    category: '',
    difficulty: 'medium',
    type: 'single',
    answer: '',
    analysis: ''
  }
  optionsJson.value = '[{"key": "A", "value": "选项 A"}, {"key": "B", "value": "选项 B"}]'
}

onMounted(() => {
  loadCategories()
  loadQuestions()
})

definePageMeta({
  layout: 'admin'
})
</script>
