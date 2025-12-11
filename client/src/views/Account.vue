<template>
  <div class="page">
    <h1 class="page-title">MY ACCOUNT</h1>

    <div class="account-card">
      <div v-if="isImpersonating" class="impersonation-notice">
        <span
          >Viewing User: <strong>{{ user.username }}</strong> ({{
            user._id
          }})</span
        >
        <button class="small-btn" @click="stopImpersonating">Back to Me</button>
      </div>

      <h2>Account Details</h2>

      <div class="info-row">
        <div class="info-label">Username</div>
        <div class="info-value">{{ user.username }}</div>
        <div class="info-action"></div>
      </div>

      <div class="info-row">
        <div class="info-label">Display Name</div>
        <div class="info-value">{{ user.display_name }}</div>
        <div class="info-action">
          <button
            class="icon-btn"
            @click="openNameModal"
            title="Edit"
          >
            <i class="pi pi-pencil"></i>
          </button>
        </div>
      </div>

      <div class="info-row">
        <div class="info-label">Password</div>
        <div class="info-value">••••••••</div>
        <div class="info-action">
          <button
            class="icon-btn"
            @click="openPasswordModal"
            title="Edit"
          >
            <i class="pi pi-pencil"></i>
          </button>
        </div>
      </div>

      <div v-if="!isAdmin" class="delete-section">
        <button class="btn-delete" @click="deleteAccount">
          Delete Account
        </button>
      </div>

      <div v-if="isAdmin" class="admin-section">
        <button
          class="admin-btn"
          @click="showAdminModal = true"
          title="Open Admin Tools"
        >
          <i class="pi pi-wrench"></i>
        </button>
      </div>
    </div>

    <div v-if="showNameModal" class="modal-overlay" @click.self="closeModals">
      <div class="modal-card">
        <h3>Change Display Name</h3>
        <label>New Display Name</label>
        <input
          v-model="form.display_name"
          type="text"
          placeholder="Enter new name"
        />

        <div class="modal-actions">
          <button class="btn-save" @click="saveDisplayName">Save</button>
          <button class="btn-cancel" @click="closeModals">Cancel</button>
        </div>
        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
        <p v-if="successMessage" class="success">{{ successMessage }}</p>
      </div>
    </div>

    <div
      v-if="showPasswordModal"
      class="modal-overlay"
      @click.self="closeModals"
    >
      <div class="modal-card">
        <h3>Change Password</h3>

        <label>Old Password</label>
        <input
          v-model="form.oldPassword"
          type="password"
          placeholder="Current password"
        />

        <label>New Password</label>
        <input
          v-model="form.newPassword"
          type="password"
          placeholder="New password"
        />

        <div class="modal-actions">
          <button class="btn-save" @click="savePassword">
            Update Password
          </button>
          <button class="btn-cancel" @click="closeModals">Cancel</button>
        </div>
        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
        <p v-if="successMessage" class="success">{{ successMessage }}</p>
      </div>
    </div>

    <AdminToolsModal
      v-if="showAdminModal"
      @close="showAdminModal = false"
      @navigate-to-user="handleAdminNavigate"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AdminToolsModal from '@/components/AdminToolsModal.vue'
import {
  getUserById,
  updateDisplayName,
  updatePassword,
  deleteUser,
  logOutUser
} from '../Api'

// --- State ---
const user = ref({})
const form = ref({
  username: '',
  display_name: '',
  oldPassword: '',
  newPassword: ''
})

const showNameModal = ref(false)
const showPasswordModal = ref(false)
const showAdminModal = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Admin / Impersonation State
const isAdmin = ref(false)
const isImpersonating = ref(false)
const loggedInUserId = localStorage.getItem('userId')

// --- Loading Data ---
async function loadUser(targetId = null) {
  try {
    const idToLoad = targetId || loggedInUserId
    isImpersonating.value = targetId && targetId !== loggedInUserId

    const res = await getUserById(idToLoad)
    user.value = res.data

    // Check local storage for admin status
    isAdmin.value = localStorage.getItem('isAdmin') === 'true'
  } catch (err) {
    console.error('Failed loading user: ', err)
  }
}

// --- Modal Handlers ---
function openNameModal() {
  resetForm()
  form.value.display_name = user.value.display_name
  showNameModal.value = true
}

function openPasswordModal() {
  resetForm()
  showPasswordModal.value = true
}

function closeModals() {
  showNameModal.value = false
  showPasswordModal.value = false
  errorMessage.value = ''
  successMessage.value = ''
}

function resetForm() {
  form.value.oldPassword = ''
  form.value.newPassword = ''
  errorMessage.value = ''
  successMessage.value = ''
}

// --- Actions ---

async function saveDisplayName() {
  const userId = user.value._id || user.value.id
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const payload = { display_name: form.value.display_name }
    const res = await updateDisplayName(userId, payload)

    successMessage.value = 'Display Name Updated'
    user.value.display_name = res.data.display_name

    setTimeout(() => closeModals(), 1000)
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Failed to update name.'
  }
}

async function savePassword() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!form.value.newPassword || form.value.newPassword.trim() === '') {
    errorMessage.value = 'Please type a new password.'
    return
  }

  try {
    const payload = {
      oldPassword: form.value.oldPassword,
      newPassword: form.value.newPassword
    }
    const userId = user.value._id || user.value.id

    await updatePassword(userId, payload)
    successMessage.value = 'Password Updated'

    setTimeout(() => closeModals(), 1000)
  } catch (err) {
    errorMessage.value =
      err.response?.data?.message || 'Failed to update password.'
  }
}

async function deleteAccount() {
  if (
    confirm(
      'Are you sure you want to delete this account? This cannot be undone.'
    )
  ) {
    try {
      const userId = user.value._id || user.value.id
      await deleteUser(userId)
      await logOutUser()

      // If deleting self, logout
      if (userId === loggedInUserId) {
        localStorage.removeItem('userId')
        localStorage.removeItem('token')
        localStorage.removeItem('isAdmin')
        window.location.href = '/login'
      } else {
        // If admin deleted someone else
        alert('User deleted successfully')
        stopImpersonating()
      }
    } catch (err) {
      console.error('Failed to delete user:', err)
      errorMessage.value =
        err.response?.data?.message || 'Failed to delete account.'
    }
  }
}

// --- Admin Helper Functions ---
function handleAdminNavigate(userId) {
  loadUser(userId)
}

function stopImpersonating() {
  loadUser(loggedInUserId)
}

onMounted(() => loadUser())
</script>

<style scoped>
.page {
  background-color: #c7d8ff;
  width: 100%;
  min-height: 100vh;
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

/* White Card Style */
.account-card {
  background: white;
  width: 450px;
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin: 10px auto;
  text-align: left;
}

h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

/* Info Rows (Flexbox for alignment) */
.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 0;
  border-bottom: 1px solid #eee;
}

.info-label {
  font-weight: bold;
  color: #555;
  width: 35%;
}

.info-value {
  flex-grow: 1;
  color: #222;
  font-size: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.info-action {
  width: 40px;
  text-align: right;
}

/* Pencil Buttons */
.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #80b3ff;
  font-size: 1.2rem;
  padding: 5px;
  border-radius: 50%;
  transition: background 0.2s, color 0.2s;
  width: auto;
}
.icon-btn:hover {
  background-color: #f0f4ff;
  color: #5a97ff;
}

/* Delete Section */
.delete-section {
  margin-top: 40px;
  text-align: center;
}
.btn-delete {
  background-color: #ff6b6b;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 30px;
  font-weight: bold;
  cursor: pointer;
  width: 100%;
}
.btn-delete:hover {
  background-color: #ff4c4c;
}

/* Admin Section */
.admin-section {
  margin-top: 20px;
  text-align: center;
  border-top: 1px solid #eee;
  padding-top: 15px;
}
.admin-btn {
  background-color: #333;
  color: white;
  border: none;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
}
.admin-btn:hover {
  background-color: #000;
}

/* Modal Styling */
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
  width: 400px;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  text-align: center;
}
.modal-card h3 {
  margin-bottom: 20px;
}
.modal-card input {
  width: 100%;
  padding: 10px;
  margin-bottom: 15px;
  border: 1px solid #ccc;
  border-radius: 5px;
  box-sizing: border-box;
}
.modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}
.btn-save {
  flex: 1;
  background-color: #80b3ff;
  color: white;
  padding: 10px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  width: auto;
}
.btn-cancel {
  flex: 1;
  background-color: #ccc;
  color: black;
  padding: 10px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  width: auto;
}

.impersonation-notice {
  background: #fff3cd;
  color: #856404;
  padding: 10px;
  border-radius: 5px;
  margin-bottom: 15px;
  font-size: 13px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.small-btn {
  background: #856404;
  color: white;
  border: none;
  padding: 2px 8px;
  border-radius: 4px;
  cursor: pointer;
  width: auto;
}

.error {
  color: red;
  margin-top: 10px;
}
.success {
  color: green;
  margin-top: 10px;
}
</style>
