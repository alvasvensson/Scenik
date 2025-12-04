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
        :options="
          availableTags.map((t) => ({
            label: t.name,
            value: t.id
          }))
        "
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
          <div>
            <h3>{{ post.title }}</h3>
            <p class="username">@{{ post.made_by?.username }}</p>
          </div>
          <button
            v-if="userId && post.made_by?._id === userId"
            @click.stop="editPost(post)"
          >
            Edit
          </button>
        </div>
        <div class="images"></div>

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
          <span>💬 {{ post.comments.length }}</span>
        </div>
      </div>
    </div>
    <div v-if="selectedPost" class="modal-overlay" @click.self="closePost">
      <div class="modal-container">
        <div class="modal-gallery">
          <h2>{{ selectedPost.title }}</h2>
          <p class="username">@{{ post.made_by.username }}</p>
          <div class="gallery-image">
            <img :src="selectedPost.images[galleryIndex]" alt="post image" />
            <button class="arrow left" @click="prevImage">←</button>
            <button class="arrow right" @click="nextImage">→</button>
          </div>

          <p class="coords">
            {{ selectedPost.location.coordinates }}
          </p>

          <p class="description">{{ selectedPost.description }}</p>

          <p class="tags">
            <span v-for="tag in selectedPost.tags" :key="tag"
              >#{{ tag.name }}</span
            >
          </p>
        </div>
        <div class="modal-sidebar">
          <button class="close-btn" @click="closePost">✕</button>

          <div class="sidebar-section">
            <p>❤️ {{ selectedPost.likes }}</p>
            <p>💬 {{ selectedPost.comments.length }}</p>
          </div>
          <div class="comments">
            <div
              v-for="comment in selectedPost.comments"
              :key="comment.id"
              class="comment"
            >
              <p class="comment-user">@{{ comment.user.username }}</p>
              <p>{{ comment.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import { getPosts, getAllTags, getNearbyPosts } from '../Api'

export default {
  components: {
    Multiselect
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
      userId: localStorage.getItem('userId')
    }
  },

  async mounted() {
    this.posts = await getPosts()
    await this.fetchTags()
    await this.fetchInitialPosts()
    this.getGeoLocation()
  },

  watch: {
    sortOption(newValue) {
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

        // tags (from multiselect)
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
    async fetchTags() {
      try {
        const res = await getAllTags()
        // adjust depending on API shape
        this.availableTags = res.data._embedded?.tags || res.data || []
      } catch (err) {
        console.error('fetchTags error', err)
      }
    },
    getGeoLocation() {
      if ('geolocation' in navigator) {
        this.isLoading = true // Set loading to true while waiting for geolocation

        // Request the user's current position
        navigator.geolocation.getCurrentPosition(
          (position) => {
            // Success callback: update latitude and longitude
            this.userLatitude = position.coords.latitude
            this.userLongitude = position.coords.longitude
            this.isLoading = false // Stop loading once we have the coordinates
          },
          (error) => {
            // Error callback: handle different error cases
            this.isLoading = false
            this.errorMessage = `Error: ${error.message}` // Show the error message
          }
        )
      } else {
        // If geolocation is not supported by the browser
        this.errorMessage = 'Geolocation is not supported by your browser.'
      }
    },
    editPost(post) {
      console.log('EDIT PAGE ID:', this.$route.params.id)
      this.$router.push(`/edit-post/${post.id}`)
    },
    openPost(post) {
      this.selectedPost = post
      this.galleryIndex = 0
      document.body.style.overflow = 'hidden'
    },
    closePost() {
      this.selectedPost = null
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
      const res = await getPosts() // default sorting from backend
      this.posts = res.data.features.map((f) => ({
        ...f.properties,
        location: {
          type: f.geometry.type,
          coordinates: f.geometry.coordinates
        }
      }))
    }
  }
}
</script>

<style scoped>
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
  display: flex;
  flex-direction: column;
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
