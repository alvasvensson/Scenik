<template>
  <div class="login-page">
    <Navigation />
    <div class="container py-4">
      <h1 class="text-center mb-4">SCENIK</h1>

      <div class="row justify-content-center">
        <div class="col-12 col-md-6 col-lg-4">
          <div class="card p-4 shadow-sm">
            <h2 class="text-center mb-4">LOGIN</h2>

            <label class="form-label">Username</label>
            <input v-model="username" type="text" class="form-control mb-3" />

            <label class="form-label">Password</label>
            <input
              v-model="password"
              type="password"
              placeholder="Enter password"
              class="form-control mb-3"
            />

            <button @click="authencateUser" class="btn btn-primary w-100 mb-3">
              LOG IN
            </button>

            <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

            <p class="text-center">
              New User? <a href="/register">Register here</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { sendUser } from '../Api'
import Navigation from './Navigation.vue'

export default {
  name: 'users',
  components: {
    Navigation
  },
  data() {
    return {
      username: '',
      password: '',
      errorMessage: ''
    }
  },
  methods: {
    async authencateUser() {
      this.errorMessage = ''
      try {
        const response = await sendUser({
          username: this.username,
          password: this.password
        })

        if (response.status === 200) {
          localStorage.setItem('isAdmin', response.data.isAdmin)
          localStorage.setItem('userId', response.data.userId)

          window.location.href = '/'
        }
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message + '. Please try again.' ||
          'Login failed. Please try again.'
        console.error('Error', error)
      }
    }
  }
}
</script>

<style scoped>
.error {
  color: red;
  margin-top: 10px;
}
</style>
