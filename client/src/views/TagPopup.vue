<template>
  <div class="modal-overlay" @click.self="close">
    <div class="modal-container">
        <div class="modal-header">
            <h3 class="tag-name">{{ tag?.name }}</h3>
            <button class="close-button" @click="close">×</button>
        </div>
        <div class="modal-body">
            <p class="tag-description">{{ tag?.description }}</p>
        </div>
    </div>
  </div>
</template>

<script>
import {
  getTagById
} from '../Api'

export default {
  name: 'TagPopup',
  data() {
    return {
      tag: null,
      isLoading: false
    }
  },
  watch: {
    '$route.params.id': {
      immediate: true,
      handler(newId) {
        if (newId) {
          this.fetchTagDetails(newId)
        } else {
          this.close()
        }
      }
    }
  },
  mounted() {
    document.body.style.overflow = 'hidden'
  },
  beforeUnmount() {
    document.body.style.overflow = 'auto'
  },
  methods: {
    close() {
      this.$router.back()
    },
    async fetchTagDetails(id) {
      this.isLoading = true
      this.tag = null
      try {
        const res = await getTagById(id)
        this.tag = res.data
      } catch (err) {
        console.error('Failed loading tag: ', err)
        this.close()
      } finally {
        this.isLoading = false
      }
    }
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-container {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  width: 90%;
  max-width: 400px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.tag-name {
  margin: 0;
  font-size: 1.5em;
  color: #333;
}

.tag-description {
  color: #666;
  line-height: 1.5;
}

.close-button {
  background: none;
  border: none;
  font-size: 1.5em;
  font-weight: bold;
  cursor: pointer;
  color: #aaa;
  padding: 0;
}

.close-button:hover {
  color: #333;
}
</style>
