import { createRouter, createWebHistory } from 'vue-router'

import Users from './views/Login.vue'
import NewUser from './views/Register.vue'
import Discovery from './views/Discovery.vue'
import Account from './views/Account.vue'
import PostCreation from './views/PostCreation.vue'
import PostEdit from './views/PostEdit.vue'
import Tag from './views/TagPopup.vue'

const routes = [
  { path: '/', name: 'discovery', component: Discovery },
  { path: '/login', name: 'login', component: Users },
  { path: '/register', name: 'register', component: NewUser },
  { path: '/create-post', name: 'post-creation', component: PostCreation },
  { path: '/edit-post/:id', name: 'post-edit', component: PostEdit },
  { path: '/account', name: 'account', component: Account },
  { path: '/tags/:id', name: 'tag', component: Tag }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
