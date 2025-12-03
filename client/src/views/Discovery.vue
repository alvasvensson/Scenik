<template>
  <div class="discovery-page">
    <div class="controls">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search location"
        class="search-input"
      />

      <Multiselect
        v-model="sortOption"
        :options="sortOptions"
        placeholder="Sort by"
        label="label"
        track-by="value"
        :searchable="false"
      />

      <Multiselect
        v-model="tagFilterOption"
        :options="availableTags.map((t) => ({ label: t.name, value: t.id }))"
        placeholder="Filter by tag"
        label="label"
        track-by="value"
      />
    </div>

    <div class="posts-grid">
      <div
        class="post-card"
        v-for="post in posts"
        :key="post.id"
        @click="openPost(post)"
      >
        <div class="post-header">
          <h3>{{ post.title }}</h3>
          <p class="username">@{{ post.made_by.username }}</p>
        </div>

        <div class="images">
          <!-- optional: thumbnail -->
        </div>

        <p class="coordinates">
          {{ post.location.coordinates }}
        </p>

        <p class="description">
          {{ post.description }}
        </p>

        <p class="hashtags">
          <span v-for="tag in post.tags" :key="tag"
            >#{{ getTagName(tag) }}</span
          >
        </p>

        <div class="post-footer">
          <span>❤️ {{ post.likes }}</span>
          <span>💬 {{ (post.comments || []).length }}</span>
        </div>
      </div>
    </div>

    <!-- Post modal overlay -->
    <div v-if="selectedPost" class="modal-overlay" @click.self="closePost">
      <div class="modal-container">
        <div class="modal-gallery">
          <h2>{{ selectedPost.title }}</h2>
          <p class="user">@{{ selectedPost.made_by.username }}</p>

          <div
            class="gallery-image"
            v-if="selectedPost.images && selectedPost.images.length"
          >
            <img :src="selectedPost.images[galleryIndex]" alt="post image" />
            <button class="arrow left" @click="prevImage">←</button>
            <button class="arrow right" @click="nextImage">→</button>
          </div>

          <p class="coords">{{ selectedPost.location.coordinates }}</p>

          <p class="description">{{ selectedPost.description }}</p>

          <p class="tags">
            <span v-for="tag in selectedPost.tags" :key="tag"
              >#{{ tag.name || getTagName(tag) }}</span
            >
          </p>
        </div>

        <div class="modal-sidebar">
          <button class="close-btn" @click="closePost">✕</button>

          <div class="sidebar-section">
            <p>❤️ {{ selectedPost.likes }}</p>
            <p>💬 {{ (selectedPost.comments || []).length }}</p>
          </div>

          <!-- Add comment button -->
          <div class="sidebar-section mt-2">
            <button
              class="btn btn-outline-primary w-100"
              @click="onAddCommentClick"
            >
              Add comment
            </button>
          </div>

          <div class="comments">
            <div
              v-for="comment in selectedPost.comments"
              :key="comment._id || comment.id"
              class="comment"
            >
              <p class="comment-user">
                @{{ comment.user?.username || 'Anonymous' }}
              </p>
              <p>{{ comment.text }}</p>
              <div class="small text-muted">
                {{ formatDate(comment.createdAt) }}
              </div>
            </div>

            <div
              v-if="!(selectedPost.comments && selectedPost.comments.length)"
              class="text-muted"
            >
              No comments yet — be the first to comment.
            </div>
          </div>
        </div>
      </div>

      <!-- reusable AddCommentModal component -->
      <AddCommentModal
        v-model="showAddCommentModal"
        @submit="handleAddComment"
      />
    </div>
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import {
  getPosts,
  getAllTags,
  getNearbyPosts,
  addComment,
  getPostById
} from '../Api'
import AddCommentModal from '../components/AddCommentModal.vue'

export default {
  name: 'Discovery',
  components: {
    Multiselect,
    AddCommentModal
  },
  data() {
    return {
      posts: [],
      selectedPost: null,
      galleryIndex: 0,
      sortOption: null,
      tagFilterOption: null,
      sortOptions: [
        { label: 'Most Liked', value: 'likes-desc' },
        { label: 'Closest', value: 'distance' },
        { label: 'Newest', value: 'newest' }
      ],
      availableTags: [],
      userLongitude: null,
      userLatitude: null,
      locationErrorMessage: null,
      isLoadingLocation: false,
      searchQuery: '',
      showAddCommentModal: false
    }
  },

  async mounted() {
    await this.fetchTags()
    await this.fetchInitialPosts()
    this.getGeoLocation()
  },

  watch: {
    sortOption() {
      this.onControlsChanged()
    },
    tagFilterOption(newValue) {
      const tagId = newValue ? newValue.value : null
      this.fetchPosts({ tags: tagId })
    }
  },

  methods: {
    getTagValue(multiselectValue) {
      if (!multiselectValue) return null
      if (typeof multiselectValue === 'string') return multiselectValue
      if (typeof multiselectValue === 'object') {
        return multiselectValue.value || multiselectValue.label || null
      }
      return null
    },
    getTagName(id) {
      const tag = this.availableTags.find((t) => t.id === id)
      return tag ? tag.name : id
    },

    async fetchPosts(params = {}) {
      try {
        const p = { ...params }

        // sort
        if (this.sortOption) {
          switch (this.sortOption.value) {
            case 'likes-desc':
              p.sort = '-likes'
              break
            case 'newest':
              p.sort = '-createdAt'
              break
            case 'distance':
              p.sort = 'distance'
              p.lat = this.userLatitude
              p.lng = this.userLongitude
              break
            default:
              p.sort = this.sortOption.value
          }
        }

        const tagValue = this.getTagValue(this.tagFilterOption)
        if (tagValue) {
          p.tags = tagValue
        }

        let res = null
        if (p.sort === 'distance') {
          res = await getNearbyPosts(p)
        } else {
          res = await getPosts(p)
        }

        // map backend GEOJSON FeatureCollection to local post objects
        this.posts = res.data.features.map((f) => ({
          ...f.properties,
          location: {
            type: f.geometry.type,
            coordinates: f.geometry.coordinates
          }
        }))
      } catch (err) {
        console.error('fetchPosts error', err)
      }
    },

    onControlsChanged() {
      this.fetchPosts()
    },

    async fetchSelectedPost(postId) {
      try {
        // Assuming you have an API function to fetch a single post by ID
        const res = await getPostById(postId)

        // Map the FeatureCollection response back into a local post object
        const postData = res.data

        const fetchedPost = {
          ...postData.properties,
          location: {
            type: postData.geometry.type,
            coordinates: postData.geometry.coordinates
          }
        }

        // Find the current selected post in the main 'posts' array
        const selectedId = String(postId)
        const idx = this.posts.findIndex(
          (p) => String(p.id ?? p._id) === selectedId
        )

        if (idx !== -1) {
          // 1. Replace the object in the main array (for the card view)
          this.posts.splice(idx, 1, fetchedPost)

          // 2. Update the modal's reference
          this.selectedPost = this.posts[idx]
        }
      } catch (err) {
        console.error('Failed to refresh post data', err)
      }
    },

    async fetchTags() {
      try {
        const res = await getAllTags()
        this.availableTags = res.data._embedded?.tags || res.data || []
      } catch (err) {
        console.error('fetchTags error', err)
      }
    },

    getGeoLocation() {
      if ('geolocation' in navigator) {
        this.isLoadingLocation = true

        navigator.geolocation.getCurrentPosition(
          (position) => {
            this.userLatitude = position.coords.latitude
            this.userLongitude = position.coords.longitude
            this.isLoadingLocation = false
          },
          (error) => {
            this.isLoadingLocation = false
            this.locationErrorMessage = `Error: ${error.message}`
          }
        )
      } else {
        this.locationErrorMessage =
          'Geolocation is not supported by your browser.'
      }
    },

    openPost(post) {
      // open modal and set selected post (reference to object from posts array)
      this.selectedPost = post
      this.galleryIndex = 0
      this.showAddCommentModal = false
      document.body.style.overflow = 'hidden'
    },

    closePost() {
      this.selectedPost = null
      this.showAddCommentModal = false
      document.body.style.overflow = 'auto'
    },

    nextImage() {
      if (!this.selectedPost?.images) return
      this.galleryIndex =
        (this.galleryIndex + 1) % this.selectedPost.images.length
    },

    prevImage() {
      if (!this.selectedPost?.images) return
      this.galleryIndex =
        (this.galleryIndex - 1 + this.selectedPost.images.length) %
        this.selectedPost.images.length
    },

    async fetchInitialPosts() {
      try {
        const res = await getPosts()
        this.posts = res.data.features.map((f) => ({
          ...f.properties,
          location: {
            type: f.geometry.type,
            coordinates: f.geometry.coordinates
          }
        }))
      } catch (err) {
        console.error('fetchInitialPosts error', err)
      }
    },

    onAddCommentClick() {
      const token = localStorage.getItem('token')
      if (!token) {
        // if not logged in, redirect to login (existing app behaviour)
        window.location.href = '/login'
        return
      }
      this.showAddCommentModal = true
    },

    async handleAddComment(text) {
      if (!this.selectedPost) return
      const postId = this.selectedPost.id || this.selectedPost._id // Get the ID

      try {
        // 1. Call API to create comment (we don't need the response data anymore)
        await addComment(postId, text)

        // 2. RELOAD THE POST DATA from the server
        await this.fetchSelectedPost(postId)
      } catch (err) {
        console.error('Failed to add comment', err)
        const msg = err?.response?.data?.message || 'Failed to add comment'
        alert(msg)
      } finally {
        this.showAddCommentModal = false
      }
    },

    formatDate(dateStr) {
      if (!dateStr) return ''
      const d = new Date(dateStr)
      return d.toLocaleString()
    }
  }
}
</script>

<style scoped>
/* (your existing CSS; unchanged) */
.discovery-page {
  padding: 30px;
  max-width: 1600px;
  margin: auto;
}
.controls {
  display: flex;
  gap: 15px;
  align-items: center;
  margin-bottom: 25px;
}
.search-input {
  flex: 1;
  padding: 10px 15px;
  border-radius: 50px;
  border: 1px solid #ccc;
  background: #f5f5f5;
}
.multiselect {
  width: 180px;
  font-size: 14px;
}
.multiselect-single-label {
  padding: 6px 10px;
}
.dropdown {
  padding: 10px 15px;
  border-radius: 25px;
  border: 1px solid #ccc;
  background: #f5f5f5;
}
.posts-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 25px;
}
.post-card {
  background: #fff;
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.post-header h3 {
  margin: 0;
  font-size: 20px;
  text-align: left;
}
.username {
  font-size: 12px;
  color: gray;
  text-align: left;
}
.images {
  width: 100%;
  height: 150px;
  background: #eee;
  border-radius: 10px;
  margin: 15px 0;
}
.coordinates {
  font-size: 12px;
  color: #444;
  text-align: left;
}
.description {
  font-size: 13px;
  margin: 10px 0;
  text-align: left;
}
.hashtags span {
  margin-right: 5px;
  color: #0077ff;
  font-size: 12px;
}
.hashtags {
  text-align: left;
}
.post-footer {
  margin-top: 10px;
  display: flex;
  gap: 15px;
  font-size: 14px;
  text-align: left;
}

/* Overlay */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(2px);
  z-index: 1000;
}

/* Modal box */
.modal-container {
  background: white;
  display: flex;
  gap: 25px;
  width: 900px;
  height: 550px;
  border-radius: 20px;
  padding: 20px;
}

/* Left section */
.modal-gallery {
  flex: 3;
  position: relative;
}
.modal-gallery h2 {
  margin: 0;
}
.user {
  color: gray;
  margin-bottom: 15px;
}
.gallery-image {
  position: relative;
  width: 100%;
  height: 300px;
  background: #eee;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 12px;
  overflow: hidden;
}
.gallery-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: white;
  border: none;
  padding: 10px;
  border-radius: 50%;
  cursor: pointer;
}
.arrow.left {
  left: 10px;
}
.arrow.right {
  right: 10px;
}

/* Right sidebar */
.modal-sidebar {
  flex: 1;
  border-left: 1px solid #ddd;
  padding-left: 15px;
  display: flex;
  flex-direction: column;
}
.close-btn {
  align-self: flex-end;
  background: transparent;
  border: none;
  font-size: 20px;
  cursor: pointer;
}
.sidebar-section {
  margin-top: 10px;
  font-size: 18px;
}
.comments {
  margin-top: 20px;
  overflow-y: auto;
  text-align: left;
}
.comment {
  margin-bottom: 15px;
  text-align: left;
}
.comment-user {
  font-weight: bold;
  text-align: left;
}
</style>
