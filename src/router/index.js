import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import InputParameters from '../views/InputParameters.vue'
import Register from '@/views/Register.vue'
import Login from '@/views/Login.vue'
import Analyse from '@/views/Analyse.vue'
import Landing from '@/views/Landing.vue'

const routes = [
  { path: '/', component: Landing },
  { path: '/parameters', component: InputParameters, meta: { requiresAuth: true } },
  { path: '/analysis', component: Analyse, meta: { requiresAuth: true } },
  { path: '/login', component: Login, meta: { guestOnly: true } },
  { path: '/register', component: Register, meta: { guestOnly: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { path: '/parameters' }
  }

  return true
})

export default router
