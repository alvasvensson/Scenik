<template>
  <div class="container py-4">
    <div
      v-if="success"
      class="alert alert-success text-center p-4 shadow-sm rounded mx-auto mb-4"
      style="max-width: 450px"
    >
      <p class="mb-3">Post created successfully</p>

      <button @click="resetForm" class="btn btn-primary btn-sm w-100 mb-3">
        Create another post
      </button>
      <button @click="goToDiscovery" class="btn btn-primary btn-sm w-100 mb-3">
        Go to Discovery
      </button>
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

          <div class="mb-3">
            <LocationPicker v-model="location" />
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
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import LocationPicker from '@/components/LocationPicker.vue'
import ImageUpload from '@/components/ImageUpload.vue'
import { sendPost, getAllTags } from '../Api'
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
      isSubmitting: false,
      errorMessage: '',
      success: false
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
        if (!this.location.latitude || !this.location.longitude) {
          throw new Error('Location not selected')
        }
        // sends request in form data format to handle file uploads
        const formData = new FormData()
        formData.append('title', this.title)
        formData.append('description', this.description)

        const plainLocation = {
          type: 'Point',
          coordinates: [
            Number(this.location.longitude),
            Number(this.location.latitude)
          ]
        }
        formData.append('location', JSON.stringify(plainLocation))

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
    async fetchTags() {
      try {
        const res = await getAllTags()
        this.availableTags = res.data._embedded?.tags ?? []
      } catch (err) {
        console.error('fetchTags error', err)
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
</style>
