<template>
  <div class="container py-4">
    <div v-if="isLoading" class="loading">Loading...</div>
    <div v-else>
      <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6">
        <div class="card p-4 shadow-sm">
          <div class="mb-3">
            <input
              v-model="title"
              type="text"
              name="title"
              placeholder="Title"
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
          <div class="actions">
            <button type="button" class="btn btn-secondary w-100" @click="cancelEdit">
              Cancel
            </button>
            <button type="button" class="btn btn-primary w-100" @click="saveEdit">
              Save Changes
            </button>
          </div>
          <i class="pi pi-trash action-item" @click="wantDeletePost"></i>
          </div>
        </div>
      </div>
      <p>Title</p>
      <input v-model="title" type="text" />
      <p>Description</p>
      <textarea v-model="description"></textarea>
      <LocationPicker
        v-model="location"
        label="Location (Longitude, Latitude)"
      />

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
      <i class="pi pi-trash action-item" @click="wantDeletePost"></i>
    </div>
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import LocationPicker from '../components/LocationPicker.vue'
import { getPostById, updatePost, getAllTags, deletePost } from '../Api'
export default {
  components: {
    Multiselect,
    LocationPicker
  },
  data() {
    return {
      isLoading: true,
      postId: null,
      title: '',
      description: '',
      selectedTags: [],
      location: {
        longitude: '',
        latitude: ''
      },
      availableTags: []
    }
  },
  async mounted() {
    this.postId = this.$route.params.id
    await this.fetchTags()
    await this.fetchPost()
    this.$nextTick(() => {
      this.selectedTags = [...this.selectedTags]
    })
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
        const feature = res.data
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
        this.location.longitude = post.location.coordinates[0]
        this.location.latitude = post.location.coordinates[1]
        this.selectedTags = Array.isArray(post.tags) ? post.tags : []
        this.isLoading = false
      } catch (err) {
        console.error('Error loading post:', err)
      }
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
              Number(this.location.longitude) || 0,
              Number(this.location.latitude) || 0
            ]
          }
        })

        this.$router.push('/')
      } catch (err) {
        console.error('Update failed:', err)
      }
    },
    async wantDeletePost() {
      if (confirm('Are you sure you want to delete this post?')) {
        await this.deletePost()
      }
    },
    async deletePost() {
      try {
        await deletePost(this.postId)
        this.$router.push('/')
      } catch (err) {
        console.error('Delete failed:', err)
      }
    },
    cancelEdit() {
      this.$router.push('/')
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

.pi-trash {
  color: #e23636;
  cursor: pointer;
  margin-top: 1rem;
}
</style>
