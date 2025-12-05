<template>
    <div class="page">
        <h1 class="page-title">MY ACCOUNT</h1>

        <div v-if="!editing">
            <p><strong>Username:</strong> {{ user.username }}</p>
            <p><strong>Display Name:</strong>{{ user.display_name }}</p>

            <button class="edit-btn" @click="editing = true">
                Edit Account Details
            </button>
        </div>

        <div v-else class="edit-form">
            <label>
                Display Name:
                <input v-model="form.display_name" type="text">
            </label>
            <label>
                New Password:
                <input v-model="form.password" type="password">
            </label>

            <div class="buttons">
                <button @click="saveChanges">Save</button>
                <button @click="cancelEdit">Cancel</button>
                <button @click="deleteAccount">Delete Account</button>
            </div>
            <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
            <p v-if="successMessage" class="success">{{ successMessage }}</p>
        </div>
    </div>
</template>

<script setup>
import { Api } from '@/Api'
import { ref, onMounted } from 'vue'

const user = ref({})
const form = ref({
  username: '',
  display_name: '',
  password: ''
})

const editing = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

async function loadUser() {
  try {
    const userId = localStorage.getItem('userId')
    const res = await Api.get(`/users/${userId}`)

    user.value = res.data

    form.value.username = user.value.username
    form.value.display_name = user.value.display_name
  } catch (err) {
    console.error('Failed loading user: ', err)
  }
}

async function saveChanges() {
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const payload = {
      display_name: form.value.display_name
    }

    // only save a new password if user types one
    if (form.value.password && form.value.password.trim() !== '') {
      payload.password = form.value.password
    }

    const res = await Api.put('users/userId', payload)
    successMessage.value = 'Changes saved'

    user.value = res.data
    editing.value = false
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Failed to update account.'
  }
}

function cancelEdit() {
  editing.value = false
  form.value.username = user.value.username
  form.value.display_name = user.value.display_name
  form.value.password = ''
}

async function deleteAccount() {
  if (confirm('Are you sure you want to delete your account?')) {
    try {
      const userId = user.value._id
      await Api.delete(`/users/${userId}`)
      localStorage.removeItem('userId')
      window.location.href = '/login'
    } catch (err) {
      console.error('Failed to delete user:', err)
      errorMessage.value = err.response?.data?.message || 'Failed to delete account.'
    }
  }
}

onMounted(loadUser)
</script>

<style scoped>

.page {
    background-color: #c7d8ff;
    width:100%;
    height: 100vh;
    padding-top: 60px;
    text-align: center;
}

.page-title {
  text-align: center;
  margin-bottom: 20px;
  font-size: 64px;
  font-family: "Franklin Gothic Medium", Arial, sans-serif;
  color: black;
}

h1 {
  font-family: "Franklin Gothic Medium", Arial, sans-serif;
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
  width: 20%;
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

.error {
  color: red;
  margin-top: 10px;
}

</style>
