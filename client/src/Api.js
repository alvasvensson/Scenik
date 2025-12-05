import axios from 'axios'

export const Api = axios.create({
  baseURL: import.meta.env.VITE_API_ENDPOINT || 'http://localhost:3000/api/v2'
})

// add access token
Api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
export const getPosts = (params = {}) => Api.get('/posts', { params })

export const getAllTags = () => Api.get('/tags')

export const getNearbyPosts = (params = {}) => Api.get('/posts/near', { params })

export const addComment = (postId, text) => Api.post(`/posts/${postId}/comments`, { text })

export const getPostById = (postId) => Api.get(`/posts/${postId}`)

export const sendPost = (data) => Api.post('/posts', data)

export const likePost = (postId) => Api.post(`/posts/${postId}/liked_by`)

export const updatePost = (id, data) => Api.patch(`/posts/${id}`, data)

export const deletePost = (id) => Api.delete(`/posts/${id}`)

export default Api
