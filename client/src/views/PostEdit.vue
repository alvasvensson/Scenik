<template>
  <div class="edit-post-page">
    <div v-if="isLoading" class="loading">Loading...</div>
    <div v-else>
      <p>Title</p>
      <input v-model="title" type="text" />
      <p>Description</p>
      <textarea v-model="description"></textarea>
      <p>Location (Longitude, Latitude)</p>
      <div class="coords">
        <input v-model="longitude" type="text" />
        <input v-model="latitude" type="text" />
        <button
          class="current-location"
          :disabled="isLoadingLocation"
          @click="useUserLocation"
        >
          {{ isLoadingLocation ? 'Locating...' : 'Use current location' }}
        </button>
      </div>

      <p>Tags</p>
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
      <div class="actions">
        <button type="button" class="cancel-btn" @click="cancelEdit">
          Cancel
        </button>
        <button type="button" class="save-btn" @click="saveEdit">
          Save Changes
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import { getPostById, updatePost, getAllTags } from '../Api'
export default {
  components: {
    Multiselect
  },
  data() {
    return {
      isLoading: true,
      postId: null,
      title: '',
      description: '',
      selectedTags: [],
      longitude: '',
      latitude: '',
      availableTags: [],
      isLoadingLocation: false
    }
  },
  async mounted() {
    this.postId = this.$route.params.id
    await this.fetchTags()
    await this.fetchPost()
  },
  methods: {
    async fetchTags() {
      try {
        const res = await getAllTags()
        this.availableTags = res.data._embedded?.tags ?? []
      } catch (err) {
        console.error('fetchTags error', err)
      }
    },
    async fetchPost() {
      try {
        const res = await getPostById(this.postId)
        console.log('Post data:', res.data)
        const feature = res.data
        console.log('feature', feature)
        if (!feature) throw new Error('Post not found')

        const post = {
          ...feature.properties,
          location: {
            type: feature.geometry.type,
            coordinates: feature.geometry.coordinates
          }
        }
        this.title = post.title
        this.description = post.description
        this.longitude = post.location.coordinates[0]
        this.latitude = post.location.coordinates[1]
        this.selectedTags = post.tags.map((tag) => tag.id)
        this.isLoading = false
      } catch (err) {
        console.error('Error loading post:', err)
      }
    },
    useUserLocation() {
      if (!('geolocation' in navigator)) {
        this.errorMessage = 'Geolocation is not supported by your browser.'
        return
      }
      this.isLoadingLocation = true
      const timeout = setTimeout(() => {
        this.isLoadingLocation = false
        console.warn('Geolocation request timed out.')
      }, 8000)

      navigator.geolocation.getCurrentPosition(
        (position) => {
          clearTimeout(timeout)
          this.latitude = position.coords.latitude
          this.longitude = position.coords.longitude
          this.isLoadingLocation = false
        },
        (error) => {
          clearTimeout(timeout)
          this.errorMessage = `Error: ${error.message}`
          this.isLoadingLocation = false
        },
        {
          enableHighAccuracy: true,
          timeout: 7000,
          maximumAge: 0
        }
      )
    },
    async saveEdit() {
      try {
        await updatePost(this.postId, {
          title: this.title,
          description: this.description,
          tags: this.selectedTags,
          location: {
            type: 'Point',
            coordinates: [
              Number(this.longitude) || 0,
              Number(this.latitude) || 0
            ]
          }
        })

        this.$router.push('/discovery')
      } catch (err) {
        console.error('Update failed:', err)
      }
    },
    cancelEdit() {
      this.$router.push('/discovery')
    }
  }
}
</script>

<style scoped>
.edit-post-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin-left: 10rem;
  margin-right: 10rem;
  padding: 1rem;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

p {
  margin-top: 1rem;
  margin-bottom: 0rem;
}
</style>
