<template>
    <div class="container py-4">
      <h1 class="text-center mb-4">MY ACCOUNT</h1>
        <div class="row justify-content-center">
          <div class="col-12 col-md-6 col-lg-4">
            <div class="card p-4 shadow-sm">

              <div v-if="!editing">
                  <label class="form-label">Username: {{ user.username }}</label>
                  <label class="form-label">Display Name: {{ user.display_name }}</label>

                  <button @click="startEditing" class="btn btn-primary w-100 mb-3">Edit Account Details</button>
              </div>

              <div v-else class="edit-form">
                  <label class="form-label">
                      Display Name:
                      <input v-model="form.display_name" type="text" class="form-control mb-3">
                  </label>
                  <button @click="saveDisplayName" class="btn btn-primary w-75 mb-3">Save Display Name</button>
                  <label class="form-label">
                      Old Password:
                      <input v-model="form.oldPassword" type="password" class="form-control mb-3">
                  </label>
                  <label class="form-label">
                      New Password:
                      <input v-model="form.newPassword" type="password" class="form-control mb-3">
                  </label>

                  <button @click="savePassword" class="btn btn-primary w-75 mb-3">Save Password</button>
                  <button @click="cancelEdit" class="btn btn-primary w-100 mb-3">Cancel</button>
                  <button @click="deleteAccount" class="btn btn-primary w-100 mb-3">Delete Account</button>

                  <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
                  <p v-if="successMessage" class="success">{{ successMessage }}</p>
              </div>
            </div>
          </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  getUserById,
  updateDisplayName,
  updatePassword,
  deleteUser
} from '../Api'

const user = ref({})
const form = ref({
  username: '',
  display_name: '',
  oldPassword: '',
  newPassword: ''
})

const editing = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

function startEditing() {
  editing.value = true

  form.value.oldPassword = ''
  form.value.newPassword = ''
  successMessage.value = ''
  errorMessage.value = ''
}

async function loadUser() {
  try {
    const userId = localStorage.getItem('userId')
    const res = await getUserById(userId)

    user.value = res.data

    form.value.username = user.value.username
    form.value.display_name = user.value.display_name
  } catch (err) {
    console.error('Failed loading user: ', err)
  }
}

async function saveDisplayName() {
  const userId = user.value._id || user.value.id
  errorMessage.value = ''
  successMessage.value = ''

  if (form.value.display_name !== user.value.display_name) {
    try {
      const payload = {
        display_name: form.value.display_name
      }

      const res = await updateDisplayName(userId, payload)
      successMessage.value = 'Changes saved'

      user.value.display_name = res.data.display_name
      setTimeout(() => { /* wait to go back to account to show success message */
        editing.value = false
      }, 1200)
    } catch (err) {
      errorMessage.value = err.response?.data?.message || 'Failed to update account.'
    }
  } else {
    errorMessage.value = 'Please change display name.'
  }
}

async function savePassword() {
  errorMessage.value = ''
  successMessage.value = ''

  // only save a new password if user types one
  if (form.value.newPassword && form.value.newPassword.trim() !== '') {
    try {
      const payload = {
        oldPassword: form.value.oldPassword,
        newPassword: form.value.newPassword
      }

      const userId = user.value._id || user.value.id

      const res = await updatePassword(userId, payload)
      successMessage.value = 'Changes saved'

      user.value.password = res.data.password
      setTimeout(() => {
        editing.value = false
      }, 1200)
    } catch (err) {
      errorMessage.value = err.response?.data?.message || 'Failed to update account.'
    }
  } else {
    errorMessage.value = 'Please type a new password.'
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
      const userId = user.value._id || user.value.id
      await deleteUser(userId)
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

.error {
  color: red;
  margin-top: 10px;
}

</style>
