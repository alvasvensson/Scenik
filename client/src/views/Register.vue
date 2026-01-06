<template>
  <div class="register-page">
    <Navigation />
    <div class="container py-4">
      <h1 class="text-center mb-4">SCENIK</h1>

      <div class="row justify-content-center">
        <div class="col-12 col-md-6 col-lg-4">
          <div class="card p-4 shadow-sm">
            <h2 class="text-center mb-4">REGISTER</h2>

            <label class="form-label">Username</label>
            <input v-model="username" type="text" class="form-control mb-3" />

            <label class="form-label">Display Name</label>
            <input
              v-model="display_name"
              type="text"
              class="form-control mb-3"
            />

            <label class="form-label">Password</label>
            <input
              v-model="password"
              type="password"
              placeholder="Enter password"
              class="form-control mb-3"
            />

            <button @click="createUser" class="btn btn-primary w-100 mb-3">
              REGISTER
            </button>
            <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
            <p class="text-center">
              Have an account? <a href="/login">Login here</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { createAccount } from '../Api'
import Navigation from './Navigation.vue'

export default {
  name: 'users',
  components: {
    Navigation
  },
  data() {
    return {
      username: '',
      display_name: '',
      password: '',
      errorMessage: ''
    }
  },
  methods: {
    async createUser() {
      await createAccount({
        username: this.username,
        display_name: this.display_name,
        password: this.password
      })
        .then((response) => {
          console.log('User created:', response.status)
          if (response.status === 201) {
            this.errorMessage = ''
            this.$router.push('/login')
          }
        })
        .catch((error) => {
          this.errorMessage =
            error.response?.data?.message + '. Please try again.' ||
            'Registration failed. Please try again.'
          console.log('Error', error)
        })
    }
  }
}
</script>

<style>
h1 {
  font-family: 'Franklin Gothic Medium', Arial, sans-serif;
  margin-bottom: 20px;
}

label {
  display: block;
  text-align: left;
  margin-top: 15px;
  font-weight: bold;
}

input {
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ccc;
  margin-bottom: 5px;
}

button:hover {
  background-color: #5a97ff;
}

.login-text {
  margin-top: 25px;
  font-size: 14px;
}

.login-text a {
  color: #3b6cff;
  font-weight: bold;
  text-decoration: none;
}

.login-text a:hover {
  text-decoration: underline;
}

.error {
  color: red;
  margin-top: 10px;
}
</style>
