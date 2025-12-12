<template>
  <div class="container py-4">
    <h1 class="text-center mb-4">SCENIK</h1>

    <div class="row justify-content-center">
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card p-4 shadow-sm">
          <h2 class="text-center mb-4">LOGIN</h2>

          <label class="form-label">Username</label>
          <input v-model="username" type="text" class="form-control mb-3"/>

          <label class="form-label">Password</label>
          <input v-model="password" type="password" placeholder="Enter password" class="form-control mb-3" />

          <button @click="authencateUser" class="btn btn-primary w-100 mb-3">LOG IN</button>

           <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

          <p class="text-center">
            New User? <a href="/register">Register here</a>
          </p>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import {
  sendUser
} from '../Api'

export default {
  name: 'users',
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
        this.errorMessage = error.response?.data?.message + '. Please try again.' || 'Login failed. Please try again.'
        console.log('Error', error)
      }
    }
  }
}
</script>

<style>
.page-title {
  text-align: center;
  margin-bottom: 20px;
  font-size: 64px;
  font-family: 'Franklin Gothic Medium', Arial, sans-serif;
  color: black;
}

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

button {
  width: 50%;
  padding: 10px;
  background-color: #80b3ff;
  border: none;
  border-radius: 30px;
  color: white;
  font-weight: bold;
  cursor: pointer;
}

button:hover {
  background-color: #5a97ff;
}

.register-text {
  margin-top: 25px;
  font-size: 14px;
}

.register-text a {
  color: #3b6cff;
  font-weight: bold;
  text-decoration: none;
}

.register-text a:hover {
  text-decoration: underline;
}

.error {
  color: red;
  margin-top: 10px;
}
</style>
