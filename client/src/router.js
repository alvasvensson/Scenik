import { createRouter, createWebHistory } from 'vue-router'

import Home from './views/Home.vue'
import Users from './views/Login.vue'
import NewUser from './views/Register.vue'
import Discovery from './views/Discovery.vue'

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/login', name: 'login', component: Users },
  { path: '/register', name: 'register', component: NewUser },
  { path: '/', name: 'home', component: Home },
  { path: '/discovery', name: 'discovery', component: Discovery }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
