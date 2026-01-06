<template>
  <div class="discovery-page container-fluid p-0">
    <div class="background-map-wrapper">
      <PostMap
        ref="postMap"
        key="leaflet-fixed-instance"
        :posts="posts"
        :show-markers="isMapMode"
        @node-click="openPost"
      />
    </div>

    <div class="map-tint" :class="{ active: !isMapMode }"></div>

    <div class="content-layer position-relative">
      <div class="menu-wrapper">
        <Navigation />
      </div>
      <div
        class="controls-bar d-flex flex-wrap align-items-center gap-2 gap-lg-0 p-2"
      >
        <MapToggle v-model="isMapMode" class="toggle-fixed" />

        <div class="flex-grow-1"></div>

        <div
            v-show="!isMapMode"
            class="filters-group d-flex align-items-center"
          >
          <Multiselect
            v-model="sortOption"
            :options="sortOptions"
            placeholder="Sort by"
            label="label"
            track-by="value"
            :searchable="false"
            class="flex-grow-0"
          />

          <Multiselect
            v-model="tagFilterOption"
            :options="tagStore.availableTags"
            value-prop="value"
            label="label"
            placeholder="Filter by tag"
            class="flex-grow-0"
          />
        </div>
      </div>

      <Transition name="fade-grid">
        <div v-if="!isMapMode" class="posts-grid row g-3 mt-2">
          <PostCard
            v-for="post in posts"
            :key="post.id"
            :post="post"
            :available-tags="tagStore.availableTags"
            :user-id="userId"
            :is-Admin="isAdmin"
            @click="openPost(post)"
            @edit-post="(post) => $router.push(`/edit-post/${post.id}`)"
          />
        </div>
      </Transition>
    </div>

    <div
      v-if="selectedPost"
      class="d-flex vw-100 vh-100 bg-white position-fixed top-0 start-0"
      style="z-index: 1050"
    >
      <div class="flex-grow-1 h-100 position-relative">
        <PostMap
          ref="detailMap"
          :posts="[selectedPost]"
          :show-markers="true"
          @node-click="openPost"
        />
      </div>

      <div class="detail-column">
        <PostDetailModal
          :post="selectedPost"
          :available-tags="tagStore.availableTags"
          :user-id="userId"
          :is-admin="isAdmin"
          @close="closePost"
          @add-comment-click="onAddCommentClick"
          @like-click="handleLikePost"
          @delete-comment="handleDeleteComment"
        />
      </div>
    </div>

    <AddCommentModal v-model="showAddCommentModal" @submit="handleAddComment" />
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import {
  getPosts,
  getNearbyPosts,
  addComment,
  getPostById,
  likePost,
  deleteComment
} from '../Api'
import AddCommentModal from '../components/AddCommentModal.vue'
import PostCard from '../components/PostCard.vue'
import PostDetailModal from '../components/PostDetailModal.vue'
import MapToggle from '../components/MapToggle.vue'
import PostMap from '../components/PostMap.vue'
import { tagStore } from '@/store/tagStore'
import Navigation from './Navigation.vue'


export default {
  name: 'Discovery',
  beforeRouteEnter(to, from, next) {
    next((vm) => {
      vm.fetchPosts()
    })
  },
  components: {
    Multiselect,
    AddCommentModal,
    PostCard,
    PostDetailModal,
    MapToggle,
    PostMap,
    Navigation
  },
  data() {
    return {
      posts: [],
      selectedPost: null,
      sortOption: null,
      tagFilterOption: null,
      sortOptions: [
        { label: 'Most Liked', value: 'likes' },
        { label: 'Closest', value: 'distance' },
        { label: 'Newest', value: 'newest' }
      ],
      tagStore,
      userLongitude: null,
      userLatitude: null,
      locationErrorMessage: null,
      isLoadingLocation: false,
      searchQuery: '',
      showAddCommentModal: false,
      userId: localStorage.getItem('userId'),
      isAdmin: localStorage.getItem('isAdmin') === 'true',
      isMapMode: true
    }
  },

  async mounted() {
    await tagStore.fetchTags()
    console.log(this.tagStore.availableTags)
    await this.fetchInitialPosts()
    this.getGeoLocation()
  },

  watch: {
    sortOption() {
      this.fetchPosts()
    },
    tagFilterOption(newValue) {
      this.fetchPosts()
    },

    // Watcher to Freeze/Unfreeze Map on mode switch
    isMapMode(newMode) {
      if (!this.$refs.postMap) return

      if (newMode) {
        this.$refs.postMap.unfreezeMap() // Unfreeze on map mode switch
      } else {
        this.$refs.postMap.freezeMap() // Freeze on grid mode switch
      }
    },

    selectedPost(newVal) {
      if (!this.$refs.postMap) return

      if (newVal) {
        // Freeze the background map.
        // Stop it from doing any work while the user is in the detail view.
        this.$refs.postMap.freezeMap()
      } else {
        // On closing modal: Wait for DOM to settle, then wake up the background.
        this.$nextTick(() => {
          setTimeout(() => {
            if (this.$refs.postMap) {
              this.$refs.postMap.unfreezeMap()
              this.$refs.postMap.updateMarkers() // Refresh markers once on exit
            }
          }, 300) // 300ms allows the modal transition to finish
        })
      }
    }
  },

  methods: {
    async fetchInitialPosts() {
      try {
        const res = await getPosts({ limit: 30 })
        this.normalizeAndSetPosts(res)
      } catch (err) {
        console.error('fetchInitialPosts error', err)
      }
    },

    async fetchPosts(params = {}) {
      try {
        const p = { ...params }
        const sortVal =
          this.sortOption && typeof this.sortOption === 'object'
            ? this.sortOption.value
            : this.sortOption
        if (sortVal) {
          switch (sortVal) {
            case 'likes':
              p.sort = '-likes'
              break
            case 'newest':
              p.sort = '-createdAt'
              break
            case 'distance':
              p.sort = 'distance'
              if (this.userLatitude && this.userLongitude) {
                p.lat = this.userLatitude
                p.lon = this.userLongitude
              } else if (!this.isLoadingLocation) {
                alert(
                  'Cannot sort by distance without location. Please enable location services and try again.'
                )
                p.sort = null
                this.sortOption = null
              }
              break
            default:
              p.sort = sortVal
          }
        }
        const tagValue =
          this.tagFilterOption && typeof this.tagFilterOption !== 'object'
            ? this.tagFilterOption // This is the ID/Value when track-by is used
            : this.tagFilterOption?.value || this.tagFilterOption?.label
        if (tagValue) p.tags = tagValue

        p.limit = 30 // Returns 30 posts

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

    normalizeAndSetPosts(res) {
      const features = res?.data?.features || []

      // Create a brand new array reference to ensure reactivity triggers
      this.posts = features.map((f) => ({
        ...f.properties,
        location: {
          type: f.geometry.type,
          coordinates: f.geometry.coordinates,
          profile: f.geometry.profile
        }
      }))

      // Debug: confirm data reached Discovery
      console.log(`Loaded ${this.posts.length} posts.`)
    },

    openPost(post) {
      this.selectedPost = post
      this.showAddCommentModal = false

      // Waits for the v-if="selectedPost" to render the new PostMap
      this.$nextTick(() => {
        // Small delay to ensure Leaflet has finished its internal initMap setView
        setTimeout(() => {
          const detailMap = this.$refs.detailMap
          if (!detailMap) return

          if (post.location.type === 'LineString') {
            detailMap.drawRoute(post.location, true) // true = fitBounds
          } else {
            const [lng, lat] = post.location.coordinates
            detailMap.showPoint(lat, lng, true) // true = zoom in
          }
        }, 50)
      })
    },

    closePost() {
      this.selectedPost = null
      this.showAddCommentModal = false
    },

    onAddCommentClick() {
      this.showAddCommentModal = true
    },

    async handleLikePost() {
      if (!this.selectedPost) return

      const postId = this.selectedPost.id || this.selectedPost._id
      const wasLiked = this.selectedPost.isLiked

      this.selectedPost.isLiked = !wasLiked
      this.selectedPost.likes += wasLiked ? -1 : 1

      try {
        await likePost(postId)
        await this.fetchSelectedPost(postId)
      } catch (err) {
        this.selectedPost.isLiked = wasLiked
        this.selectedPost.likes += wasLiked ? 1 : -1
        alert('Failed to like post. Please try again.')
      }
    },

    async handleAddComment(text) {
      if (!this.selectedPost) return
      const postId = this.selectedPost.id || this.selectedPost._id

      try {
        await addComment(postId, text)
        await this.fetchSelectedPost(postId)
      } catch (err) {
        console.error('Failed to add comment', err)
        const msg = err?.response?.data?.message || 'Failed to add comment'
        alert(msg)
      } finally {
        this.showAddCommentModal = false
      }
    },

    async handleDeleteComment(commentId, postId) {
      if (!confirm('Are you sure you want to delete this comment?')) return

      try {
        await deleteComment(postId, commentId)

        // Refresh the selected post data to update the modal comments list
        await this.fetchSelectedPost(postId)
      } catch (err) {
        console.error('Failed to delete comment', err)
        const msg = err?.response?.data?.message || 'Failed to delete comment'
        alert(msg)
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

        const idx = this.posts.findIndex(
          (p) => String(p.id ?? p._id) === String(postId)
        )

        if (idx !== -1) {
          // This update will trigger watchers.
          this.posts[idx] = fetchedPost
          this.selectedPost = this.posts[idx]

          this.$nextTick(() => {
            // Use optional chaining for safety
            const detailMap = this.$refs.detailMap
            if (detailMap) {
              detailMap.refresh()
              if (this.selectedPost.location.type === 'LineString') {
                detailMap.drawRoute(this.selectedPost.location)
              }
            }
          })
        }
      } catch (err) {
        console.error('Failed to refresh post data', err)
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
    async showRoute(post) {
      this.$nextTick(() => {
        this.$refs.detailMap.drawRoute(post.location)
      })
    },
    showPoint(post) {
      this.$nextTick(() => {
        const map = this.$refs.detailMap
        if (!map) return

        const [lng, lat] = post.location.coordinates
        map.showPoint(lat, lng)
      })
    }
  }
}
</script>

<style scoped>
/* 1. Base Page Layout */
.discovery-page {
  position: relative;
  width: 100%;
  height: 100vh; /* Full viewport height */
  overflow: hidden; /* Prevent body scroll, we scroll content-layer instead */
}

/* 2. Background Map */
.background-map-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

/* 3. Tint Overlay */
.map-tint {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.6);
  z-index: 1;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.5s ease;
}

.map-tint.active {
  opacity: 1;
}

/* 4. Content Layer (Holds Grid + Controls) */
.content-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  overflow-y: auto; /* Allow scrolling for the grid */
  pointer-events: none; /* Let clicks fall through to the map */
}
.menu-wrapper {
  pointer-events: auto; /* Re-enable clicks for navigation */
  position: relative;
  top: 0;
  width: 100%;
  z-index: 11;
}

/* 5. Controls Bar */
.controls-bar {
  position: sticky;
  top: 20px;
  width: 90%;
  min-height: 64px;
  max-width: 1600px;
  margin: 0 auto;
  display: flex;
  gap: 20px;
  align-items: center;
  pointer-events: auto; /* Re-enable clicks for controls */
  z-index: 10;
}

/* Filter Group Styling */
.filters-group {
  display: flex;
  flex-direction: row;
  gap: 15px;
  flex: 1;
  transition: opacity 0.3s, filter 0.3s;
}

/* 6. Grid Styling */
.posts-grid {
  width: 90%;
  max-width: 1600px;
  margin: 0 auto 50px auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 25px;
  pointer-events: auto; /* Re-enable clicks for the post cards */
}

/* Transition for Grid */
.fade-grid-enter-active,
.fade-grid-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}
.fade-grid-enter-from,
.fade-grid-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* Multiselect override for visibility */
.multiselect {
  min-width: 180px;
  font-size: 14px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

<<<<<<< client/src/views/Discovery.vue
.map-column {
  height: 100%;
  position: relative;
}

.detail-column {
  width: 450px;
  height: 100%;
  overflow-y: auto;
  border-left: 1px solid #ddd;
  background: #fff;
}

.map-column .leaflet-container {
  height: 100%;
  width: 100%;
}

/* Change layout of post detail view if on small screen */
@media (max-width: 768px) {
  .d-flex.vw-100.vh-100 {
    flex-direction: column;
  }

  .d-flex.vw-100.vh-100 > .flex-grow-1 {
    flex-grow: 0;
    height: 30vh !important;
  }

  .detail-column {
    width: 100%;
    height: auto;
    overflow-y: auto;
  }
=======
@media (max-width: 576px) {

>>>>>>> client/src/views/Discovery.vue
}
</style>
