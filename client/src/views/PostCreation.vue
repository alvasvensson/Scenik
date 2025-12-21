<template>
  <div class="container py-4">
    <div
      v-if="success"
      class="alert alert-success text-center p-4 shadow-sm rounded mx-auto mb-4"
      style="max-width: 450px"
    >
      <p class="mb-3">Post created successfully</p>

      <button @click="resetForm" class="btn btn-primary btn-sm w-100 mb-3">Create another post</button>
      <button @click="goToDiscovery" class="btn btn-primary btn-sm w-100 mb-3">Go to Discovery</button>
    </div>

    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6">
        <div class="card p-4 shadow-sm">
          <div class="mb-3">
            <input
              v-model="title"
              type="text"
              name="title"
              placeholder="Title"
              required
              class="form-control"
            />
          </div>

          <div class="mb-3">
            <textarea
              class="form-control"
              style="height: 20vh"
              v-model="description"
              type="text"
              name="description"
              maxlength="300"
              placeholder="Description"
              required
            ></textarea>
          </div>

          <div class="form-check d-flex align-items-center mb-3 gap-2">
            <input
              type="checkbox"
              class="form-check-input"
              id="hasRoute"
              v-model="hasRoute"
            />
            <label class="form-check-label" for="hasRoute">
              Add a Route
            </label>
          </div>

          <div v-if="!hasRoute" class="mb-3">
            <label class="form-label">Location</label>
            <LocationPicker class="mb-2" v-model="location" />
          </div>

          <div v-if="hasRoute" class="mb-3">
            <label class="form-label">Route</label>

            <div class="mb-3">
              <Multiselect
              v-model="profile"
              :options="['bike','foot']"
              placeholder= "Select means of transport"
              :clearable="true"
              :required="true"
              />
            </div>

            <div
              v-for="(point, index) in routePoints"
              :key="index"
              class="mb-2"
            >
              <LocationPicker class="mb-2" v-model="routePoints[index]" />
              <button class="close-btn" @click="removeRoutePoint">x</button>
            </div>

            <button class="btn btn-primary w-50 mb-2" @click="addRoutePoint">
              Add Point
            </button>
          </div>

          <div class="mb-3">
            <Multiselect
              v-model="selectedTags"
              :options="
                availableTags.map((t) => ({
                  label: t.name,
                  value: t.id
                }))
              "
              placeholder="Select tags"
              multiple
              :searchable="true"
              :clearable="true"
            />
          </div>

          <!-- image handling component -->
          <ImageUpload v-model="images" />

          <button
            class="btn btn-primary w-100"
            :disabled="isSubmitting"
            @click="createPost"
          >
            {{ isSubmitting ? 'Creating...' : 'Create Post' }}
          </button>
          <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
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
      profile: null
    }
  },
  async mounted() {
    await this.fetchTags()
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
            this.errorMessage = 'Invalid route format or out of website bounds. Please check your points.'
            return
          }
          const routeLocation = {
            type: 'LineString',
            coordinates: routeCoords
          }
          formData.append('location', JSON.stringify(routeLocation))
        } else {
          if (!this.location.latitude || !this.location.longitude) { this.errorMessage = 'Location not selected'; return }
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
          points: this.routePoints.map(p => ({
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
