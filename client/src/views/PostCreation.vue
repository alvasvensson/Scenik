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
    <LocationPicker v-model="location" />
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
import LocationPicker from '@/components/LocationPicker.vue'
import { sendPost, getAllTags } from '../Api'
export default {
  components: { Multiselect, LocationPicker },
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
        const formattedLocation = {
          type: 'Point',
          coordinates: [this.location.longitude, this.location.latitude]
        }
        await sendPost({
          title: this.title,
          description: this.description,
          location: formattedLocation,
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
      this.location = { latitude: null, longitude: null }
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
