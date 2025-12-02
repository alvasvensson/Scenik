<template>
  <div class="post-creation-page">
    <div v-if="success" class="success-box">
      <p>Post created successfully</p>

      <button @click="resetForm">Create another post</button>
      <button @click="goToDiscovery">Got to Discovery</button>
    </div>

    <input
      v-model="title"
      type="text"
      name="title"
      placeholder="Title"
      required
    />
    <textarea
      v-model="description"
      type="text"
      name="description"
      placeholder="Description"
      required
    ></textarea>
    <div class="coords">
      <input
        v-model="longitude"
        type="text"
        name="longitude"
        placeholder="Longitude"
        required
      />
      <input
        v-model="latitude"
        type="text"
        name="latitude"
        placeholder="Latitude"
        required
      />
      <button
        class="current-location"
        :disabled="isLoadingLocation"
        @click="useUserLocation"
      >
        {{ isLoadingLocation ? 'Locating...' : 'Use current location' }}
      </button>
    </div>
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
    <button class="create-btn" :disabled="isSubmitting" @click="createPost">
      {{ isSubmitting ? 'Creating...' : 'Create Post' }}
    </button>
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import { sendPost, getAllTags } from '../Api'
export default {
  components: { Multiselect },
  data() {
    return {
      availableTags: [],
      selectedTags: [],
      title: '',
      description: '',
      longitude: '',
      latitude: '',
      isLoadingLocation: false,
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
        sendPost({
          title: this.title,
          description: this.description,
          location: {
            type: 'Point',
            coordinates: [Number(this.longitude), Number(this.latitude)]
          },
          tags: this.selectedTags
        })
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
      this.longitude = ''
      this.latitude = ''
      this.selectedTags = []

      this.success = false
    },
    goToDiscovery() {
      this.$router.push('/discovery')
    },
    async fetchTags() {
      try {
        const res = await getAllTags()
        this.availableTags = res.data._embedded?.tags ?? []
      } catch (err) {
        console.error('fetchTags error', err)
      }
    },
    useUserLocation() {
      if ('geolocation' in navigator) {
        this.isLoadingLocation = true

        navigator.geolocation.getCurrentPosition(
          (position) => {
            this.latitude = position.coords.latitude
            this.longitude = position.coords.longitude
            this.isLoadingLocation = false
          },
          (error) => {
            this.isLoadingLocation = false
            this.errorMessage = `Error: ${error.message}`
          }
        )
      } else {
        this.errorMessage = 'Geolocation is not supported by your browser.'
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
.coords {
  display: flex;
  gap: 10px;
}
</style>
