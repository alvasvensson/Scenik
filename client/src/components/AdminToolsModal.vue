<template>
  <div class="admin-modal-wrapper">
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
            <button class="btn btn-primary w-50 mb-3" @click="searchUser" :disabled="loading">Search</button>
          </div>

          <div v-if="foundUser" class="found-user-card">
            <div class="user-info">
              <p>
                <strong>{{ foundUser.username }}</strong>
              </p>
              <p class="small">{{ foundUser._id }}</p>
            </div>
            <div class="user-actions">
              <button
                class="btn btn-danger w-100 mb-3"
                @click="deleteFoundUser(foundUser._id)"
              >
                <i class="pi pi-trash"></i> Delete
              </button>
            </div>
          </div>
          <p v-if="searchError" class="error-msg">{{ searchError }}</p>
        </div>

        <div class="tool-section">
          <h3>Tag Management</h3>
          <div class="tag-actions">
            <button @click="openCreateTagModal" class="btn-create">
              <i class="pi pi-plus"></i> Create New Tag
            </button>
            <div class="tag-delete-group">
              <select v-model="selectedTagId" class="tag-select">
                <option value="" disabled>Select Tag to Delete</option>
                <option
                  v-for="tag in availableTags"
                  :key="tag._id"
                  :value="tag._id"
                >
                  {{ tag.name }}
                </option>
              </select>
              <button
                @click="handleDeleteTag"
                :disabled="!selectedTagId || selectedTagId === 'no-tags'"
                class="btn btn-danger w-100 mb-3"
              >
                <i class="pi pi-trash"></i> Delete Selected
              </button>
            </div>
          </div>
        </div>

        <div class="tool-section danger-zone">
          <h3>Danger Zone</h3>
          <div class="danger-grid">
            <button @click="handleDeleteAllPosts" class="btn btn-danger w-100 mb-3">
              Delete All Posts
            </button>
            <button @click="handleDeleteAllUsers" class="btn btn-danger w-100 mb-3">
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

    <div
      v-if="showCreateTagModal"
      class="modal-overlay modal-secondary"
      @click.self="closeTagModal"
    >
      <div class="modal-card modal-small">
        <h3>Create New Tag</h3>
        <label>Name</label>
        <input
          v-model="newTag.name"
          type="text"
          placeholder="e.g. funny, awesome"
        />

        <label>Description</label>
        <input
          v-model="newTag.description"
          type="text"
          placeholder="A brief description of the tag"
        />

        <div class="modal-actions">
          <button class="btn btn-primary w-75 mb-3" @click="createTag">Create</button>
          <button class="btn btn-primary w-100 mb-3" @click="closeTagModal">Cancel</button>
        </div>
        <p v-if="tagErrorMessage" class="error-msg">{{ tagErrorMessage }}</p>
        <p v-if="tagSuccessMessage" class="success-msg">
          {{ tagSuccessMessage }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  getUserByUsername,
  adminDeleteAllPosts,
  adminDeleteAllUsers,
  deleteUser,
  getAllTags,
  adminCreateTag,
  adminDeleteTag
} from '@/Api'

// User Management State
const searchQuery = ref('')
const foundUser = ref(null)
const searchError = ref('')
const loading = ref(false)

// Global Status State
const statusMessage = ref('')
const success = ref(false)

// Tag Management State
const showCreateTagModal = ref(false)
const availableTags = ref([])
const selectedTagId = ref('')
const newTag = ref({
  name: '',
  description: ''
})
const tagErrorMessage = ref('')
const tagSuccessMessage = ref('')

// Lifecycle
onMounted(() => {
  fetchTags()
})

// Utility Functions
function setStatus(msg, isSuccess) {
  statusMessage.value = msg
  success.value = isSuccess
  setTimeout(() => (statusMessage.value = ''), 3000)
}

function setTagStatus(msg, isSuccess) {
  if (isSuccess) {
    tagSuccessMessage.value = msg
    tagErrorMessage.value = ''
    setTimeout(() => {
      tagSuccessMessage.value = ''
      closeTagModal()
    }, 1000)
  } else {
    tagErrorMessage.value = msg
    tagSuccessMessage.value = ''
  }
}

// User Management Actions
async function searchUser() {
  if (!searchQuery.value) return
  loading.value = true
  searchError.value = ''
  foundUser.value = null

  try {
    const response = await getUserByUsername(searchQuery.value)
    if (response.data) {
      foundUser.value = response.data
    } else {
      searchError.value = 'User not found'
    }
  } catch (err) {
    if (err.response && err.response.status === 404) {
      searchError.value = 'User not found'
    } else {
      searchError.value = err.response?.data?.message || 'Error searching user'
    }
  } finally {
    loading.value = false
  }
}

async function deleteFoundUser(userId) {
  if (!confirm('Are you sure you want to delete this user?')) return
  try {
    await deleteUser(userId)
    foundUser.value = null
    setStatus('User deleted successfully', true)
  } catch (err) {
    setStatus('Failed to delete user', false)
  }
}

// Tag Management Actions

async function fetchTags() {
  try {
    const response = await getAllTags()
    const fetchedTags = response.data._embedded.tags || []
    availableTags.value = fetchedTags.map((tag) => ({
      _id: tag.id,
      name: tag.name
    }))

    console.log('Tags: ', availableTags.value)

    if (availableTags.value.length === 0) {
      availableTags.value = [{ _id: 'no-tags', name: 'No tags available' }]
      selectedTagId.value = 'no-tags'
    } else {
      selectedTagId.value = ''
    }
  } catch (err) {
    availableTags.value = [{ _id: 'no-tags', name: 'Failed to load tags' }]
    selectedTagId.value = 'no-tags'
    setStatus('Failed to load tags for management.', false)
  }
}

function openCreateTagModal() {
  newTag.value = { name: '', description: '' }
  tagErrorMessage.value = ''
  tagSuccessMessage.value = ''
  showCreateTagModal.value = true
}

function closeTagModal() {
  showCreateTagModal.value = false
  tagErrorMessage.value = ''
  tagSuccessMessage.value = ''
}

async function createTag() {
  tagErrorMessage.value = ''
  tagSuccessMessage.value = ''

  if (!newTag.value.name || !newTag.value.description) {
    setTagStatus('Name and description are required.', false)
    return
  }

  try {
    await adminCreateTag(newTag.value)
    setTagStatus(`Tag '${newTag.value.name}' created successfully!`, true)

    // Refresh list after success
    fetchTags()
  } catch (err) {
    setTagStatus(err.response?.data?.message || 'Failed to create tag.', false)
  }
}

async function handleDeleteTag() {
  if (!selectedTagId.value || selectedTagId.value === 'no-tags') return

  const tagName =
    availableTags.value.find((t) => t._id === selectedTagId.value)?.name ||
    'the selected tag'

  if (
    confirm(
      `Are you sure you want to delete the tag "${tagName}"? This will remove it from all associated posts.`
    )
  ) {
    try {
      await adminDeleteTag(selectedTagId.value)

      setStatus('Tag deleted successfully.', true)

      selectedTagId.value = '' // Reset dropdown
      fetchTags() // Refresh tag list
    } catch (err) {
      setStatus(err.response?.data?.message || 'Failed to delete tag.', false)
    }
  }
}

// --- Danger Zone Actions ---
async function handleDeleteAllPosts() {
  if (!confirm('WARNING: This will delete ALL posts and comments. Are you absolutely sure?')) return
  try {
    await adminDeleteAllPosts()
    setStatus('All posts and comments deleted.', true)
  } catch (err) {
    setStatus('Failed to delete posts.', false)
  }
}

async function handleDeleteAllUsers() {
  if (!confirm('WARNING: This will delete ALL users, posts, and comments. Are you absolutely sure?')) return
  try {
    await adminDeleteAllUsers()
    setStatus('All users, posts, and comments deleted.', true)
  } catch (err) {
    setStatus('Failed to delete users.', false)
  }
}
</script>

<style scoped>
.modal-secondary {
  z-index: 2001;
}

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
.modal-small {
  width: 400px; /* Smaller card for tag creation */
  padding: 30px;
  text-align: center;
}
.modal-small label {
  display: block;
  text-align: left;
  margin-top: 10px;
  margin-bottom: 5px;
  font-weight: bold;
}
.modal-small input {
  width: 100%;
  padding: 10px;
  margin-bottom: 15px;
  border: 1px solid #ccc;
  border-radius: 5px;
  box-sizing: border-box;
}

/* Existing Styles */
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

/* Tag Management Styles */
.tag-actions {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 15px;
}
.btn-create {
  background-color: #28a745;
  color: white;
  padding: 10px 15px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
}
.btn-create:hover {
  background-color: #218838;
}
.tag-delete-group {
  display: flex;
  gap: 10px;
}
.tag-select {
  flex-grow: 1;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}
.btn-delete-tag {
  background-color: #d9534f;
  color: white;
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.btn-delete-tag:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* Modal Actions for Small Modal */
.modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
.btn-save {
  flex: 1;
  background-color: #007bff;
  color: white;
  padding: 10px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
.btn-cancel {
  flex: 1;
  background-color: #6c757d;
  color: white;
  padding: 10px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

/* User Button Styles */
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
input,
button {
  box-sizing: border-box;
}
</style>
