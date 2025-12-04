import { createRouter, createWebHistory } from 'vue-router'

import Home from './views/Home.vue'
import Users from './views/Login.vue'
import NewUser from './views/Register.vue'
import Discovery from './views/Discovery.vue'
import PostCreation from './views/PostCreation.vue'
import PostEdit from './views/PostEdit.vue'

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/login', name: 'login', component: Users },
  { path: '/register', name: 'register', component: NewUser },
  { path: '/discovery', name: 'discovery', component: Discovery },
  { path: '/create-post', name: 'post-creation', component: PostCreation },
  { path: '/edit-post/:id', name: 'post-edit', component: PostEdit }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// to protect routes that should only be accesible to logged in users
router.beforeEach((to, from, next) => {
  const loggedIn = !!localStorage.getItem('token')
  if (to.meta.requiresAuth && !loggedIn) {
    next('/login')
  } else {
    next()
  }
})

export default router
