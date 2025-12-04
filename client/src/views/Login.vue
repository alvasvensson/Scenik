<template>
    <div class="page">
        <h1 class="page-title">SCENIK</h1>
        <div class="login-card">
        <div>
            <h2>LOGIN</h2>
            <label>Username</label>
            <input v-model="username" type="text"/>
            <label>Password</label>
            <input v-model="password" type="password" placeholder="Enter password"/>
        </div>
        <div class="login-button">
            <button @click="authencateUser">LOG IN</button>
            <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
            <p class="register-text">New User? <a href="/register">Register here</a></p>
        </div>
        </div>
    </div>
    <h1 class="page-title">SCENIK</h1>
    <div class="login-card">
      <div>
        <h2>LOGIN</h2>
        <label>Username</label>
        <input v-model="username" type="text" />
        <label>Password</label>
        <input
          v-model="password"
          type="password"
          placeholder="Enter password"
        />
      </div>
      <div class="login-button">
        <button @click="authencateUser">LOG IN</button>
        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
        <p class="register-text">
          New User? <a href="/register">Register here</a>
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { Api } from '@/Api'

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
      await Api.post('/users/login', {
        username: this.username,
        password: this.password
      }).then(response => {
        console.log('User logged in ', response.status)
        if (response.status === 200) {
          this.errorMessage = ''
          localStorage.setItem('token', response.data.token)

          localStorage.setItem('userId', response.data.userId)
          localStorage.setItem('isAdmin', response.data.isAdmin)
          window.location = '/discovery'
        }
      }).catch(error => {
        this.errorMessage = error.response?.data?.message + '. Please try again.' || 'Login failed. Please try again.'
        console.log('Error', error)
      })
        .then((response) => {
          console.log('User logged in ', response.status)
          if (response.status === 200) {
            this.errorMessage = ''
            localStorage.setItem('token', response.data.token)
            localStorage.setItem('userId', response.data.userId)
            window.location = '/'
          }
        })
        .catch((error) => {
          this.errorMessage =
            error.response?.data?.message + '. Please try again.' ||
            'Login failed. Please try again.'
          console.log('Error', error)
        })
    }
  }
}
</script>

<style>
.page {
  background-color: #c7d8ff;
  width: 100%;
  height: 100vh;
  padding-top: 60px;
  text-align: center;
}

.page-title {
  text-align: center;
  margin-bottom: 20px;
  font-size: 64px;
  font-family: 'Franklin Gothic Medium', Arial, sans-serif;
  color: black;
}

.login-card {
  background: white;
  width: 350px;
  padding: 50px;
  border-radius: 20px;
  border-radius: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin: 10px auto;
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

.login-button {
  margin-top: 15px;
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
