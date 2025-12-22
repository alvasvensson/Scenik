<template>
  <div class="container py-4">
    <div
      v-if="success"
      class="alert alert-success text-center p-4 shadow-sm mb-4 mx-auto"
      style="max-width: 500px"
    >
      <p>Post created successfully!</p>
      <div class="d-flex gap-2">
        <button @click="resetForm" class="btn btn-primary btn-sm w-100">
          Create Another
        </button>
        <button
          @click="goToDiscovery"
          class="btn btn-outline-primary btn-sm w-100"
        >
          Go to Map
        </button>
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
            :options="
              availableTags.map((t) => ({ label: t.name, value: t.id }))
            "
            placeholder="Tags"
            multiple
            class="mb-3"
          />

          <div class="form-check form-switch mb-3">
            <input
              class="form-check-input"
              type="checkbox"
              id="routeCheck"
              v-model="hasRoute"
            />
            <label class="form-check-label" for="routeCheck"
              >This is a Route</label
            >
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
          <div
            id="selection-map"
            class="rounded border"
            style="height: 600px; width: 100%"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import LocationPicker from '@/components/LocationPicker.vue'
import ImageUpload from '@/components/ImageUpload.vue'
import { sendPost, getAllTags, sendRoute } from '../Api'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MAP_CONFIG, createCustomIcon } from '@/utils/mapHelpers'
export default {
  components: { Multiselect, LocationPicker, ImageUpload },
  data() {
    return {
      availableTags: [],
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
      profile: null,
      map: null,
      selectionLayer: L.layerGroup(),
      polyline: L.polyline([], { color: '#2c7be5', weight: 4 })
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
    await this.fetchTags()
    this.initPickerMap()
  },
  methods: {
    async createPost() {
      if (this.isSubmitting) return
      this.isSubmitting = true
      try {
        // sends request in form data format to handle file uploads
        const formData = new FormData()
        formData.append('title', this.title)
        formData.append('description', this.description)

        if (this.hasRoute) {
          // get and save route coordinates to be stored in post location
          const routeCoords = await this.getRoute()

          if (!routeCoords) {
            this.errorMessage =
              'Invalid route format or out of website bounds. Please check your points.'
            return
          }
          const routeLocation = {
            type: 'LineString',
            coordinates: routeCoords,
            profile: this.profile || 'foot'
          }
          console.log('Frontend profile: ', this.profile)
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
        console.error('createPost error', err)
        this.errorMessage = 'Failed to create post. Please try again.'
      } finally {
        this.isSubmitting = false
      }
    },

    initPickerMap() {
      // Uses identical config as Discovery map
      this.map = L.map('selection-map', MAP_CONFIG.options).setView(
        [45.46, 9.19],
        12
      )
      L.tileLayer(MAP_CONFIG.tileLayer).addTo(this.map)
      this.map.setMaxBounds(MAP_CONFIG.maxBounds)

      this.selectionLayer.addTo(this.map)
      this.polyline.addTo(this.map)

      this.map.on('click', (e) => {
        const { lat, lng } = e.latlng
        if (this.hasRoute) {
          this.routePoints.push({ latitude: lat, longitude: lng })
        } else {
          this.location = { latitude: lat, longitude: lng }
        }
      })
    },

    refreshMap() {
      if (!this.map) return
      this.selectionLayer.clearLayers()
      const latLngs = []

      if (this.hasRoute) {
        this.routePoints.forEach((p, index) => {
          if (p.latitude && p.longitude) {
            const ll = [p.latitude, p.longitude]
            latLngs.push(ll)

            // Uses the custom icon for the start point of the route
            if (index === 0) {
              L.marker(ll, {
                icon: createCustomIcon('LineString', this.profile)
              }).addTo(this.selectionLayer)
            } else {
              L.circleMarker(ll, { radius: 5, color: '#28a745' }).addTo(
                this.selectionLayer
              )
            }
          }
        })
        this.polyline.setLatLngs(latLngs).setStyle({ color: '#28a745' })
      } else if (this.location.latitude && this.location.longitude) {
        const ll = [this.location.latitude, this.location.longitude]
        // Uses the standalone point icon for the preview
        L.marker(ll, { icon: createCustomIcon('Point') }).addTo(
          this.selectionLayer
        )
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
    async fetchTags() {
      try {
        const res = await getAllTags()
        this.availableTags = res.data._embedded?.tags ?? []
      } catch (err) {
        console.error('fetchTags error', err)
      }
    },
    async getRoute() {
      try {
        if (this.routePoints.length < 2) {
          return null
        }

        // Remaps latitude and longitude to lat and lon to be compatible with backend
        const routePayload = {
          points: this.routePoints.map((p) => ({
            lat: p.latitude,
            lon: p.longitude
          })),
          profile: this.profile
        }

        // Gets route from backend and extracts only the coordinates from the response
        const res = await sendRoute(routePayload)
        const coords = res?.data?.paths?.[0]?.points?.coordinates

        if (!coords || coords.length === 0) {
          return null
        }

        return coords
      } catch (err) {
        console.error('Get route error', err)
        return null
      }
    }
  }
}
</script>
<style>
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
