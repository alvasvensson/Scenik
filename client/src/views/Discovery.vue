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
      <PostCard
        v-for="post in posts"
        :key="post.id"
        :post="post"
        :available-tags="availableTags"
        @click="openPost(post)"
      />
    </div>

    <PostDetailModal
      v-if="selectedPost"
      :post="selectedPost"
      :available-tags="availableTags"
      @close="closePost"
      @add-comment-click="onAddCommentClick"
      @like-click="handleLikePost"
    />

    <AddCommentModal v-model="showAddCommentModal" @submit="handleAddComment" />
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import {
  getPosts,
  getAllTags,
  getNearbyPosts,
  addComment,
  getPostById,
  likePost // Added import
} from '../Api'
import AddCommentModal from '../components/AddCommentModal.vue'
import PostCard from '../components/PostCard.vue'
import PostDetailModal from '../components/PostDetailModal.vue'

export default {
  name: 'Discovery',
  components: {
    Multiselect,
    AddCommentModal,
    PostCard,
    PostDetailModal
  },
  data() {
    return {
      posts: [],
      selectedPost: null, // Holds the active post object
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
    // --- Data Fetching ---
    async fetchTags() {
      try {
        const res = await getAllTags()
        this.availableTags = res.data._embedded?.tags || res.data || []
      } catch (err) {
        console.error('fetchTags error', err)
      }
    },

    async fetchInitialPosts() {
      try {
        const res = await getPosts()
        this.normalizeAndSetPosts(res)
      } catch (err) {
        console.error('fetchInitialPosts error', err)
      }
    },

    async fetchPosts(params = {}) {
      try {
        const p = { ...params }
        // Handle sort logic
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

        // Handle Tag Logic
        const tagValue =
          this.tagFilterOption?.value || this.tagFilterOption?.label
        if (tagValue) p.tags = tagValue

        let res = null
        if (p.sort === 'distance') {
          res = await getNearbyPosts(p)
        } else {
          res = await getPosts(p)
        }
        this.normalizeAndSetPosts(res)
      } catch (err) {
        console.error('fetchPosts error', err)
      }
    },

    // Helper to map GeoJSON to flat objects
    normalizeAndSetPosts(res) {
      this.posts = res.data.features.map((f) => ({
        ...f.properties,
        location: {
          type: f.geometry.type,
          coordinates: f.geometry.coordinates
        }
      }))
    },

    onControlsChanged() {
      this.fetchPosts()
    },

    // --- Modal Logic ---
    openPost(post) {
      this.selectedPost = post
      this.showAddCommentModal = false
    },

    closePost() {
      this.selectedPost = null
      this.showAddCommentModal = false
    },

    onAddCommentClick() {
      const token = localStorage.getItem('token')
      if (!token) {
        window.location.href = '/login'
        return
      }
      this.showAddCommentModal = true
    },

    // --- Like Logic (New) ---
    async handleLikePost() {
      if (!this.selectedPost) return

      // Authentication Check
      const token = localStorage.getItem('token')
      if (!token) {
        window.location.href = '/login'
        return
      }

      const postId = this.selectedPost.id || this.selectedPost._id

      // Optimistic UI Update: Toggle immediately for better UX
      const wasLiked = this.selectedPost.isLiked
      this.selectedPost.isLiked = !wasLiked
      this.selectedPost.likes += wasLiked ? -1 : 1

      try {
        await likePost(postId)
        // Note: You can call fetchSelectedPost(postId) here if you want to
        // ensure the count matches the server exactly, but optimistic is usually fine.
      } catch (err) {
        console.error('Like failed', err)
        // Revert UI if API call fails
        this.selectedPost.isLiked = wasLiked
        this.selectedPost.likes += wasLiked ? 1 : -1
        alert('Failed to like post. Please try again.')
      }
    },

    // --- Comment Logic ---
    async handleAddComment(text) {
      if (!this.selectedPost) return
      const postId = this.selectedPost.id || this.selectedPost._id

      try {
        await addComment(postId, text)
        // Refresh the single post to get the new comment with correct user data
        await this.fetchSelectedPost(postId)
      } catch (err) {
        console.error('Failed to add comment', err)
        const msg = err?.response?.data?.message || 'Failed to add comment'
        alert(msg)
      } finally {
        this.showAddCommentModal = false
      }
    },

    async fetchSelectedPost(postId) {
      try {
        const res = await getPostById(postId)
        const postData = res.data
        const fetchedPost = {
          ...postData.properties,
          location: {
            type: postData.geometry.type,
            coordinates: postData.geometry.coordinates
          }
        }

        const selectedId = String(postId)
        const idx = this.posts.findIndex(
          (p) => String(p.id ?? p._id) === selectedId
        )

        if (idx !== -1) {
          this.posts.splice(idx, 1, fetchedPost)
          this.selectedPost = this.posts[idx]
        }
      } catch (err) {
        console.error('Failed to refresh post data', err)
      }
    },

    // --- Location Logic ---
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
.posts-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 25px;
}

/* Multiselect specific styling overrides if needed */
.multiselect {
  width: 180px;
  font-size: 14px;
}
</style>
