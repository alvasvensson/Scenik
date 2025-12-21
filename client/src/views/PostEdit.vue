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
            <!-- image handling component -->
            <ImageUpload
              v-model="newImages"
              :existing-images="existingImages"
              @update:existingImages="existingImages = $event"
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
            <button
              type="button"
              class="btn btn-secondary w-100"
              @click="cancelEdit"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-primary w-100"
              @click="saveEdit"
            >
              Save Changes
            </button>
          </div>
          <i class="pi pi-trash action-item" @click="wantDeletePost"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Multiselect from '@vueform/multiselect'
import LocationPicker from '../components/LocationPicker.vue'
import ImageUpload from '../components/ImageUpload.vue'
import { getPostById, updatePost, getAllTags, deletePost } from '../Api'
export default {
  components: {
    Multiselect,
    LocationPicker,
    ImageUpload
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
      availableTags: [],
      existingImages: [], // for images already on the server
      newImages: [] // for images added during edit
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
        this.existingImages = Array.isArray(post.images) ? post.images : []
        this.isLoading = false
      } catch (err) {
        console.error('Error loading post:', err)
      }
    },

    async saveEdit() {
      try {
        // sends request in form data format to handle file uploads
        const formData = new FormData()

        formData.append('title', this.title)
        formData.append('description', this.description)
        formData.append('tags', JSON.stringify(this.selectedTags))
        formData.append(
          'location',
          JSON.stringify({
            type: 'Point',
            coordinates: [
              Number(this.location.longitude) || 0,
              Number(this.location.latitude) || 0
            ]
          })
        )

        // remaining existing images
        formData.append('existingImages', JSON.stringify(this.existingImages))

        // new images
        this.newImages.forEach((file) => {
          formData.append('images', file)
        })

        await updatePost(this.postId, formData)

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
