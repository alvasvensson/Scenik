import axios from 'axios'

export const Api = axios.create({
  baseURL: import.meta.env.VITE_API_ENDPOINT || 'http://localhost:3000/api'
})

export const getPosts = (params = {}) => Api.get('/posts', { params })

export const getAllTags = () => Api.get('/tags')

export const getNearbyPosts = (params = {}) => Api.get('/posts/near', { params })

export const createUser = '/users/login'

// TODO: add login routes here

// add access token to request
Api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// check response
Api.interceptor.response.use(
  response => {
    return response
  },
  error => {
    if (error.response.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
      this.$router.push('/login')
    }
    return Promise.reject(error)
  }
)

export default Api
