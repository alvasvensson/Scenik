import axios from 'axios'

export const Api = axios.create({
  baseURL: import.meta.env.VITE_API_ENDPOINT || 'http://localhost:3000/api/v2',
  withCredentials: true
})

// Tag endpoints
export const getAllTags = () => Api.get('/tags')

export const getTagById = (tagId) => Api.get(`/tags/${tagId}`)

// Comment endpoints
export const addComment = (postId, text) => Api.post(`/posts/${postId}/comments`, { text })

export const deleteComment = (postId, commentId) => Api.delete(`/posts/${postId}/comments/${commentId}`)

// Post endpoints
export const getPosts = (params = {}) => Api.get('/posts', { params })

export const getNearbyPosts = (params = {}) => Api.get('/posts/near', { params })

export const getPostById = (postId) => Api.get(`/posts/${postId}`)

export const sendPost = (data) => Api.post('/posts', data)

export const likePost = (postId) => Api.post(`/posts/${postId}/liked_by`)

export const updatePost = (id, data) => Api.patch(`/posts/${id}`, data)

export const deletePost = (id) => Api.delete(`/posts/${id}`)

// User endpoints
export const updateDisplayName = (userId, payload) => Api.patch(`/users/${userId}/name`, payload)

export const getUserById = (userId) => Api.get(`/users/${userId}`)

export const getUserByUsername = (username) => {
  // Remove @ if the user typed it, then manually add it to ensure
  // we hit the /users/@username endpoint correctly
  const cleanName = username.startsWith('@') ? username.slice(1) : username
  return Api.get(`/users/@${cleanName}`)
}

export const updatePassword = (userId, payload) => Api.patch(`/users/${userId}/password`, payload)

export const deleteUser = (userId) => Api.delete(`/users/${userId}`, userId)

export const createAccount = (data) => Api.post('/users', data)

export const sendUser = (data) => Api.post('/users/login', data)

export const logOutUser = () => Api.post('users/logOut')

// Admin specific endpoints
export const adminDeleteAllPosts = () => Api.delete('/admins/posts')

export const adminDeleteAllCommentsOnPost = (postId) => Api.delete(`/admins/posts/${postId}/comments`)

export const adminDeleteAllUsers = () => Api.delete('admins/users')

export const adminCreateTag = (data) => Api.post('admins/tags', data)

export const adminDeleteTag = (tagId) => Api.delete(`/admins/tags/${tagId}`)

// Route endpoint
export const sendRoute = (data) => Api.post('/routes', data)

// check response
Api.interceptors.response.use(
  response => {
    return response
  },
  error => {
    if (error.response.status === 401) {
      alert('Please log in')
      localStorage.removeItem('isAdmin')
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
      logOutUser()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default Api
