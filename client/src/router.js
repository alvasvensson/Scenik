import { createRouter, createWebHistory } from 'vue-router'

import Home from './views/Home.vue'
import Users from './views/Login.vue'
import NewUser from './views/Register.vue'

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/login', name: 'login', component: Users },
  { path: '/register', name: 'register', component: NewUser }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// to protect routes that should only be accesible to logged in users
router.beforeEach((to, from, next) => {
  const loggedIn = !!localStorage.getItem('access_token')
  if (to.meta.requiresAuth && !loggedIn) {
    next('/login')
  } else {
    next()
  }
})

export default router
