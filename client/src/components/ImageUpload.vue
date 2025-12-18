<template>
  <div class="mb-3">
    <label class="form-label">Images</label>

    <input
      ref="fileInput"
      type="file"
      class="form-control"
      multiple
      accept="image/*"
      @change="onFileChange"
    />

    <div class="d-flex flex-wrap gap-2 mt-3">
      <!-- to display existing images for edit mode -->
      <div
        v-for="(img, index) in existingImages"
        :key="'existing-' + index"
        class="position-relative"
      >
        <img
          :src="img"
          class="rounded"
          style="width: 100px; height: 100px; object-fit: cover"
        />
        <button
          type="button"
          class="btn btn-sm btn-danger position-absolute top-0 end-0"
          @click="removeExistingImage(index)"
        >
          ✕
        </button>
      </div>
      <!-- for adding new images when creating or editing post -->
      <div
        v-for="(img, index) in previews"
        :key="index"
        class="position-relative"
      >
        <img
          :src="img"
          class="rounded"
          style="width: 100px; height: 100px; object-fit: cover"
        />
        <button
          type="button"
          class="btn btn-sm btn-danger position-absolute top-0 end-0"
          @click="removeNewImage(index)"
        >
          ✕
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ImageUpload',
  props: {
    modelValue: {
      type: Array,
      default: () => []
    },
    existingImages: {
      type: Array,
      default: () => []
    }
  },
  emits: ['update:modelValue', 'update:existingImages'],
  data() {
    return {
      previews: []
    }
  },
  watch: {
    modelValue(newVal) {
      if (!newVal || newVal.length === 0) {
        // Clear previews
        this.previews.forEach((url) => URL.revokeObjectURL(url))
        this.previews = []

        // Clear file input
        if (this.$refs.fileInput) {
          this.$refs.fileInput.value = ''
        }
      }
    }
  },
  methods: {
    onFileChange(event) {
      const selectedFiles = Array.from(event.target.files)
      this.previews.push(
        ...selectedFiles.map((file) => URL.createObjectURL(file))
      )

      this.$emit('update:modelValue', [...this.modelValue, ...selectedFiles])
      event.target.value = ''
    },
    removeNewImage(index) {
      URL.revokeObjectURL(this.previews[index])
      const updatedFiles = [...this.modelValue]
      updatedFiles.splice(index, 1)
      this.previews.splice(index, 1)

      this.$emit('update:modelValue', updatedFiles)
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = ''
      }
    },
    removeExistingImage(index) {
      if (!this.existingImages) return
      const updatedExisting = [...this.existingImages]
      updatedExisting.splice(index, 1)
      this.$emit('update:existingImages', updatedExisting)
    }
  }
}
</script>
