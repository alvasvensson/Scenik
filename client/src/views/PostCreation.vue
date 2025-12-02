<template>
  <div class="post-creation-page">
    <input type="text" name="title" placeholder="Title" required />
    <textarea
      type="text"
      name="description"
      placeholder="Description"
      required
    ></textarea>
    <div class="coords">
      <input type="text" name="longitude" placeholder="Longitude" required />
      <input type="text" name="latitude" placeholder="Latitude" required />
      <button class="current-location" @click="useUserLocation">
        Use current location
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
      label="name"
      track-by="id"
      placeholder="Select tags"
      multiple
      :searchable="true"
      :clearable="true"
    />
    <button class="create-btn" @click="createPost">Create Post</button>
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
      latitude: ''
    }
  },
  async mounted() {
    await this.fetchTags()
    this.useUserLocation()
  },
  methods: {
    createPost() {
      sendPost({
        title: this.title,
        description: this.description,
        longitude: this.longitude,
        latitude: this.latitude,
        tags: this.selectedTags
      })
    },
    async fetchTags() {
      try {
        const res = await getAllTags()
        this.availableTags = res.data._embedded?.tags || res.data || []
      } catch (err) {
        console.error('fetchTags error', err)
      }
    },
    useUserLocation() {
      if ('geolocation' in navigator) {
        this.isLoading = true

        navigator.geolocation.getCurrentPosition(
          (position) => {
            this.latitude = position.coords.latitude
            this.longitude = position.coords.longitude
            this.isLoading = false
          },
          (error) => {
            this.isLoading = false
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
