<template>
  <div class="account-page">
    <Navigation />
    <div class="container py-4">
      <h1 class="text-center mb-4">MY ACCOUNT</h1>

      <div class="row justify-content-center">
        <div class="col-12 col-md-6 col-lg-5">
          <div class="card p-4 shadow-sm">
            <h2 class="text-center mb-4">Account Details</h2>

            <div class="info-row">
              <div class="info-label">Username</div>
              <div class="info-value">{{ user.username }}</div>
              <div class="info-action"></div>
            </div>

            <div class="info-row">
              <div class="info-label">Display Name</div>
              <div class="info-value">{{ user.display_name }}</div>
              <div class="info-action">
                <button class="icon-btn" @click="openNameModal" title="Edit">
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
              <button class="btn btn-danger w-75 mb-3" @click="deleteAccount">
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

          <div
            v-if="showNameModal"
            class="modal-overlay"
            @click.self="closeModals"
          >
            <div class="modal-card">
              <h3>Change Display Name</h3>
              <label>New Display Name</label>
              <input
                v-model="form.display_name"
                type="text"
                placeholder="Enter new name"
              />

              <div class="modal-actions">
                <button
                  class="btn btn-primary w-100 mb-3"
                  @click="saveDisplayName"
                >
                  Save
                </button>
                <button class="btn btn-primary w-100 mb-3" @click="closeModals">
                  Cancel
                </button>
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
                <button
                  class="btn btn-primary w-100 mb-3"
                  @click="savePassword"
                >
                  Update Password
                </button>
                <button class="btn btn-primary w-100 mb-3" @click="closeModals">
                  Cancel
                </button>
              </div>
              <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
              <p v-if="successMessage" class="success">{{ successMessage }}</p>
            </div>
          </div>
        </div>
        <AdminToolsModal
          v-if="showAdminModal"
          @close="showAdminModal = false"
        />
      </div>
    </div>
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
import Navigation from './Navigation.vue'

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

// Admin State
const isAdmin = ref(false)
const loggedInUserId = localStorage.getItem('userId')

// --- Lifecycle ---
onMounted(async () => {
  try {
    // Load the currently logged in user
    const res = await getUserById(loggedInUserId)
    user.value = res.data
    isAdmin.value = localStorage.getItem('isAdmin') === 'true'
  } catch (err) {
    console.error('Failed to load user', err)
  }
})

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

      // Since this is self-deletion (not admin tool), logout immediately
      await logOutUser()
      localStorage.removeItem('userId')
      localStorage.removeItem('token')
      localStorage.removeItem('isAdmin')
      window.location.href = '/login'
    } catch (err) {
      console.error('Failed to delete user:', err)
      errorMessage.value =
        err.response?.data?.message || 'Failed to delete account.'
    }
  }
}
</script>

<style scoped>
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

.error {
  color: red;
  margin-top: 10px;
}
.success {
  color: green;
  margin-top: 10px;
}
</style>
