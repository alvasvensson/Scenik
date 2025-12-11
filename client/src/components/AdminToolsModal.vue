<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-card">
      <div class="modal-header">
        <h2><i class="pi pi-wrench"></i> Admin Tools</h2>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <div class="tool-section">
        <h3>User Management</h3>
        <div class="search-box">
          <input
            v-model="searchQuery"
            placeholder="Enter exact username or ID..."
            @keyup.enter="searchUser"
          />
          <button @click="searchUser" :disabled="loading">Search</button>
        </div>

        <div v-if="foundUser" class="found-user-card">
          <div class="user-info">
            <p>
              <strong>{{ foundUser.username }}</strong>
            </p>
            <p class="small">{{ foundUser._id }}</p>
          </div>
          <div class="user-actions">
            <button class="btn-edit" @click="editUser(foundUser)">
              <i class="pi pi-user-edit"></i> Edit
            </button>
            <button class="btn-delete" @click="deleteFoundUser(foundUser._id)">
              <i class="pi pi-trash"></i> Delete
            </button>
          </div>
        </div>
        <p v-if="searchError" class="error-msg">{{ searchError }}</p>
      </div>

      <div class="tool-section danger-zone">
        <h3>Danger Zone</h3>
        <div class="danger-grid">
          <button @click="handleDeleteAllPosts" class="danger-btn">
            Delete All Posts
          </button>
          <button @click="handleDeleteAllUsers" class="danger-btn">
            Delete All Users
          </button>
        </div>
      </div>

      <p
        v-if="statusMessage"
        :class="{ 'success-msg': success, 'error-msg': !success }"
      >
        {{ statusMessage }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import {
  getUserById,
  adminDeleteAllPosts,
  adminDeleteAllUsers,
  deleteUser
} from '@/Api'

const emit = defineEmits(['close', 'navigate-to-user'])

const searchQuery = ref('')
const foundUser = ref(null)
const searchError = ref('')
const statusMessage = ref('')
const success = ref(false)
const loading = ref(false)

// 1. Search User Logic
async function searchUser() {
  if (!searchQuery.value) return
  loading.value = true
  searchError.value = ''
  foundUser.value = null

  try {
    // Client-side filtering as fallback if backend search isn't available
    const user = await getUserById(searchQuery.value)

    if (user) {
      foundUser.value = user.data
    } else {
      searchError.value = 'User not found'
    }
  } catch (err) {
    searchError.value = 'Error searching user'
    console.error(err)
  } finally {
    loading.value = false
  }
  console.log('User', foundUser.value)
}

// 2. User Actions
function editUser(user) {
  emit('navigate-to-user', user._id)
  emit('close')
}

async function deleteFoundUser(userId) {
  console.log('Attempting to delete ID:', userId)
  if (!confirm('Are you sure you want to delete this user?')) return
  try {
    await deleteUser(userId)
    foundUser.value = null
    setStatus('User deleted successfully', true)
  } catch (err) {
    setStatus('Failed to delete user', false)
  }
}

// 3. Global Actions
async function handleDeleteAllPosts() {
  if (!confirm('WARNING: This will delete ALL posts.')) return
  try {
    await adminDeleteAllPosts()
    setStatus('All posts deleted', true)
  } catch (err) {
    setStatus('Failed to delete posts', false)
  }
}

async function handleDeleteAllUsers() {
  if (!confirm('WARNING: This will delete ALL users.')) return
  try {
    await adminDeleteAllUsers()
    setStatus('All users deleted', true)
  } catch (err) {
    setStatus('Failed to delete users', false)
  }
}

function setStatus(msg, isSuccess) {
  statusMessage.value = msg
  success.value = isSuccess
  setTimeout(() => (statusMessage.value = ''), 3000)
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}
.modal-card {
  background: white;
  width: 500px;
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
  margin-bottom: 20px;
}
.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #666;
  cursor: pointer;
  width: auto;
  padding: 0;
}
.tool-section {
  margin-bottom: 25px;
  text-align: left;
}
.search-box {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}
.found-user-card {
  margin-top: 15px;
  padding: 10px;
  background: #f8f9fa;
  border: 1px solid #eee;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.user-actions {
  display: flex;
  gap: 5px;
}
.btn-edit {
  background-color: #f0ad4e;
  color: white;
  font-size: 12px;
  width: auto;
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.btn-delete {
  background-color: #d9534f;
  color: white;
  font-size: 12px;
  width: auto;
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.danger-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.danger-btn {
  background-color: #dc3545;
  color: white;
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.danger-btn:hover {
  background-color: #c82333;
}
.error-msg {
  color: red;
  margin-top: 10px;
  font-weight: bold;
}
.success-msg {
  color: green;
  margin-top: 10px;
  font-weight: bold;
}
input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}
button {
  width: auto;
  padding: 8px 15px;
  border-radius: 4px;
  border: none;
  background: #007bff;
  color: white;
  cursor: pointer;
}
</style>
