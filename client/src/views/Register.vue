<template>
  <div class="page">
    <div id="nav">
      <router-link to="/">Home</router-link>
    </div>
    <h1 class="page-title">SCENIK</h1>
    <div class="card">
      <div>
        <h2>REGISTER</h2>
        <label>Username</label>
        <input v-model="username" type="text" />
        <label>Display Name</label>
        <input v-model="display_name" type="text" />
        <label>Password</label>
        <input
          v-model="password"
          type="password"
          placeholder="Enter password"
        />
      </div>
      <div class="register-button">
        <button @click="createUser">REGISTER</button>
        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
        <p class="login-text">
          Have an account? <a href="/login">Login here</a>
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
      display_name: '',
      password: '',
      errorMessage: ''
    }
  },
  methods: {
    async createUser() {
      await Api.post('/users', {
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

.card {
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

.register-button {
  margin-top: 15px;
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
