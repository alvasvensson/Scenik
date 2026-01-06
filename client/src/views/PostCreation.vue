<template>
  <div>
    <Navigation />
    <div class="container py-4">
      <div v-if="success" class="modal-overlay">
        <div class="modal-card text-center p-4">
          <div class="success-icon mb-3">
            <i
              class="pi pi-check-circle"
              style="font-size: 3rem; color: #28a745"
            ></i>
          </div>
          <h2 class="mb-3">Post Created Successfully!</h2>
          <p class="text-muted mb-4">
            Your post is now visible to everyone on the discovery map.
          </p>
          <div class="d-flex flex-column gap-2">
            <button @click="goToDiscovery" class="btn btn-primary w-100">
              Continue to Discovery
            </button>
            <button
              @click="resetForm"
              class="btn btn-link btn-sm text-decoration-none"
            >
              Create another post
            </button>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-md-5">
          <div class="card p-3 shadow-sm">
            <input
              v-model="title"
              type="text"
              class="form-control mb-3"
              placeholder="Title"
            />
            <textarea
              v-model="description"
              class="form-control mb-3"
              placeholder="Description"
              style="height: 100px"
            ></textarea>

            <Multiselect
              v-model="selectedTags"
              :key="tagStore.availableTags.length"
              :options="tagStore.availableTags"
              value-prop="value"
              label="label"
              placeholder="Select tags"
              mode="tags"
              :searchable="true"
            />

            <div class="btn-group mb-3 w-100" role="group">
              <button
                type="button"
                class="btn"
                :class="!hasRoute ? 'btn-primary' : 'btn-outline-primary'"
                @click="hasRoute = false"
              >
                Point
              </button>

              <button
                type="button"
                class="btn"
                :class="hasRoute ? 'btn-primary' : 'btn-outline-primary'"
                @click="hasRoute = true"
              >
                Route
              </button>
            </div>

            <div v-if="hasRoute">
              <Multiselect
                v-model="profile"
                :options="['foot', 'bike']"
                placeholder="Transport"
                class="mb-3"
              />
              <div
                v-for="(point, index) in routePoints"
                :key="index"
                class="mb-2 p-2 border rounded position-relative bg-light"
              >
                <LocationPicker v-model="routePoints[index]" />
                <button
                  class="btn btn-sm text-danger position-absolute top-0 end-0"
                  @click="removeRoutePoint(index)"
                >
                  ×
                </button>
              </div>
              <button
                class="btn btn-sm btn-outline-primary w-100 mb-3"
                @click="addRoutePoint"
              >
                + Add Point Manually
              </button>
            </div>

            <div v-else class="mb-3">
              <label class="small text-muted">Selected Location</label>
              <LocationPicker v-model="location" />
            </div>

            <ImageUpload v-model="images" class="mb-3" />

            <button
              class="btn btn-primary w-100"
              :disabled="isSubmitting"
              @click="createPost"
            >
              {{ isSubmitting ? 'Publishing...' : 'Publish Post' }}
            </button>
            <p v-if="errorMessage" class="text-danger small mt-2">
              {{ errorMessage }}
            </p>
          </div>
        </div>

        <div class="col-md-7">
          <div class="card p-2 shadow-sm sticky-top" style="top: 20px">
            <p class="small text-muted mb-2 px-2">
              <i class="pi pi-info-circle me-1"></i>
              Click on the map to set
              {{ hasRoute ? 'route points' : 'the location' }}
            </p>
            <div class="rounded border" style="height: 600px; width: 100%">
              <PostMap
                ref="pickerMap"
                :posts="[]"
                :show-markers="true"
                @map-click="handleMapClick"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { tagStore } from '@/store/tagStore'
import Multiselect from '@vueform/multiselect'
import LocationPicker from '@/components/LocationPicker.vue'
import ImageUpload from '@/components/ImageUpload.vue'
import { sendPost, sendRoute } from '../Api'
import Navigation from './Navigation.vue'
export default {
  components: { Multiselect, LocationPicker, ImageUpload, Navigation },
  data() {
    return {
      tagStore,
      selectedTags: [],
      title: '',
      description: '',
      location: {
        latitude: null,
        longitude: null
      },
      images: [],
      hasRoute: false,
      routePoints: [],
      isSubmitting: false,
      errorMessage: '',
      success: false,
      profile: 'foot'
    }
  },
  watch: {
    hasRoute() {
      this.location = { latitude: null, longitude: null }
      this.routePoints = []
      this.refreshMap()
    },
    location: {
      deep: true,
      handler() {
        this.refreshMap()
      }
    },
    routePoints: {
      deep: true,
      handler() {
        this.refreshMap()
      }
    }
  },
  async mounted() {
    await this.tagStore.fetchTags()
    this.initPickerMap()
  },
  methods: {
    async createPost() {
      if (this.isSubmitting) return
      this.isSubmitting = true
      this.errorMessage = ''

      // Check for title and desciption
      if (!this.title?.trim()) {
        this.errorMessage = 'Title is required.'
        this.isSubmitting = false
        return
      }

      if (!this.description?.trim()) {
        this.errorMessage = 'Description is required.'
        this.isSubmitting = false
        return
      }

      try {
        // sends request in form data format to handle file uploads
        const formData = new FormData()
        formData.append('title', this.title)
        formData.append('description', this.description)

        if (this.hasRoute) {
          // Check that user has selected atleast 2 points
          if (!Array.isArray(this.routePoints) || this.routePoints.length < 2) {
            this.errorMessage =
              'Routes require at least two points. Please try again.'
            this.isSubmitting = false
            return
          }

          const routeInSweden = this.routePoints.flat().every(this.checkPointInSweden)

          if (!routeInSweden) {
            this.errorMessage =
              'Routes must be inside of Sweden. Please try again.'
            return
          }

          // get and save route coordinates to be stored in post location
          const routeCoords = await this.getRoute()

          const routeLocation = {
            type: 'LineString',
            coordinates: routeCoords,
            profile: this.profile || 'foot'
          }
          formData.append('location', JSON.stringify(routeLocation))
        } else {
          if (!this.location.latitude || !this.location.longitude) {
            this.errorMessage = 'Location not selected'
            return
          }
          const plainLocation = {
            type: 'Point',
            coordinates: [
              Number(this.location.longitude),
              Number(this.location.latitude)
            ]
          }
          formData.append('location', JSON.stringify(plainLocation))
        }

        const tagsArray = Array.isArray(this.selectedTags)
          ? this.selectedTags
          : this.selectedTags
            ? [this.selectedTags]
            : []

        tagsArray.forEach((tag) => {
          formData.append('tags[]', tag)
        })

        this.images.forEach((file) => {
          formData.append('images', file)
        })
        await sendPost(formData)
        this.success = true
      } catch (err) {
        if (err.response?.status === 400) {
          this.errorMessage = 'Route must be inside Sweden. Please try again.'
        } else {
          console.error('createPost error', err)
          this.errorMessage = err.response?.data?.message || err.message || 'Failed to create post. Please try again.'
        }
      } finally {
        this.isSubmitting = false
      }
    },
    checkPointInSweden(point) {
      const SWEDEN_BOUNDS = {
        minLat: 55.0,
        maxLat: 69.1,
        minLng: 10.5,
        maxLng: 24.2
      }

      const { latitude, longitude } = point

      return (
        latitude >= SWEDEN_BOUNDS.minLat &&
        latitude <= SWEDEN_BOUNDS.maxLat &&
        longitude >= SWEDEN_BOUNDS.minLng &&
        longitude <= SWEDEN_BOUNDS.maxLng
      )
    },
    initPickerMap() {
      this.$nextTick(() => {
        if (this.$refs.pickerMap?.map) {
          this.$refs.pickerMap.map.setView([48.85, 2.35], 5)
        }
      })
    },

    refreshMap() {
      const mapComp = this.$refs.pickerMap
      if (!mapComp) return

      if (this.hasRoute) {
        mapComp.drawPreview('LineString', this.routePoints, this.profile)
      } else if (this.location.latitude && this.location.longitude) {
        mapComp.drawPreview('Point', this.location)
      }
    },

    handleMapClick(latlng) {
      const { lat, lng } = latlng
      if (this.hasRoute) {
        // Find the first slot that was added manually but hasn't been set yet
        const emptyIndex = this.routePoints.findIndex(
          (p) => p.latitude === null
        )

        if (emptyIndex !== -1) {
          // Fill that specific manual slot
          this.routePoints[emptyIndex] = { latitude: lat, longitude: lng }
        } else {
          // Otherwise, just append a new point as usual
          this.routePoints.push({ latitude: lat, longitude: lng })
        }
      } else {
        // Point mode: just update the single location
        this.location = { latitude: lat, longitude: lng }
      }
    },
    resetForm() {
      this.title = ''
      this.description = ''
      this.location = { latitude: null, longitude: null }
      this.selectedTags = []
      this.success = false
      this.images = []
    },
    goToDiscovery() {
      this.$router.push('/')
    },
    addRoutePoint() {
      this.routePoints.push({ latitude: null, longitude: null })
    },
    removeRoutePoint(index) {
      this.routePoints.splice(index, 1)
    },
    async getRoute() {
      // Filter out any incomplete points before communicating with the API
      const validPoints = this.routePoints.filter(
        (p) => p.latitude !== null && p.longitude !== null
      )

      if (validPoints.length < 2) {
        throw new Error('Must have atleast two route points')
      }

      // Remaps latitude and longitude to lat and lon for backend compatibility
      const routePayload = {
        points: validPoints.map((p) => ({
          lat: p.latitude,
          lon: p.longitude
        })),
        profile: this.profile || 'foot'
      }

      // Gets route from backend
      const res = await sendRoute(routePayload)
      const coords = res?.data?.paths?.[0]?.points?.coordinates

      if (!coords || coords.length === 0) {
        throw new Error('Get route failed')
      }

      return coords
    }
  }
}
</script>
<style scoped>
/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6); /* Dims the background */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999; /* Ensures it is on top of everything */
}

.modal-card {
  background: white;
  width: 90%;
  max-width: 400px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.post-creation-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-top: 30px;
  padding-left: 50px;
  padding-right: 50px;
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
</style>
