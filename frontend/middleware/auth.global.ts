export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()
  
  // Load auth state from storage if not loaded
  if (!authStore.isAuthenticated && process.client) {
    authStore.loadFromStorage()
  }
  
  // Check authentication for protected routes
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return navigateTo('/login')
  }
  
  // Check admin role for admin routes
  if (to.path.startsWith('/admin') && !authStore.isAdmin) {
    return navigateTo('/')
  }
})
