export const useApi = () => {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()
  
  const apiBase = config.public.apiBase

  const request = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    const url = `${apiBase}${endpoint}`
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options?.headers
    }

    if (authStore.token) {
      headers['Authorization'] = `Bearer ${authStore.token}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: '请求失败' }))
        
        if (response.status === 401) {
          authStore.logout()
          navigateTo('/login')
        }
        
        throw new Error(error.message || '网络请求失败')
      }

      return await response.json()
    } catch (error) {
      console.error('API Error:', error)
      throw error
    }
  }

  return {
    get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
    post: <T>(endpoint: string, body?: any) => request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
    put: <T>(endpoint: string, body?: any) => request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
    delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' })
  }
}
