<template>
  <div class="modal-overlay" @click.self="close">
    <div class="modal-container">
      <div class="modal-gallery">
        <h2>{{ post.title }}</h2>
        <p class="user">@{{ post.made_by.username }}</p>

        <div class="gallery-image" v-if="post.images && post.images.length">
          <img :src="post.images[galleryIndex]" alt="post image" />
          <button class="arrow left" @click="prevImage">
            <i class="pi pi-chevron-left"></i>
          </button>
          <button class="arrow right" @click="nextImage">
            <i class="pi pi-chevron-right"></i>
          </button>
        </div>

        <p class="coords">{{ post.location.coordinates }}</p>
        <p class="description">{{ post.description }}</p>

        <p class="tags">
          <span v-for="tag in post.tags" :key="tag">
            <router-link :to="`/tags/${tag}`" class="tag-link">
              #{{ getTagName(tag) }}</router-link
            >
          </span>
        </p>
      </div>

      <div class="modal-sidebar">
        <button class="close-btn" @click="close">✕</button>

        <div class="sidebar-actions">
          <div class="action-item">
            <i
              class="pi action-icon"
              :class="likedIconClass"
              @click="$emit('like-click')"
            ></i>
            <span class="action-count">{{ post.likes }}</span>
          </div>

          <div class="action-item">
            <i
              class="pi pi-comment action-icon"
              @click="$emit('add-comment-click')"
            ></i>
            <span class="action-count">{{ (post.comments || []).length }}</span>
          </div>
        </div>

        <div class="comments">
          <div
            v-for="comment in post.comments"
            :key="comment._id || comment.id"
            class="comment"
          >
            <p class="comment-user">
              @{{ comment.user?.username || 'Anonymous' }}
            </p>
            <p>{{ comment.text }}</p>
            <div class="small text-muted">
              {{ formatDate(comment.createdAt) }}
            </div>
          </div>

          <div
            v-if="!(post.comments && post.comments.length)"
            class="text-muted"
          >
            No comments yet — be the first to comment.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PostDetailModal',
  props: {
    post: { type: Object, required: true },
    availableTags: { type: Array, default: () => [] }
  },
  data() {
    return {
      galleryIndex: 0
    }
  },
  computed: {
    likedIconClass() {
      return this.post.isLiked ? 'pi-heart-fill liked-color' : 'pi-heart'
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
      this.$emit('close')
    },
    nextImage() {
      if (!this.post?.images) return
      this.galleryIndex = (this.galleryIndex + 1) % this.post.images.length
    },
    prevImage() {
      if (!this.post?.images) return
      this.galleryIndex =
        (this.galleryIndex - 1 + this.post.images.length) %
        this.post.images.length
    },
    getTagName(id) {
      const tag = this.availableTags.find((t) => t.id === id)
      return tag ? tag.name : id
    },
    getTagLink(id) {
      const tag = this.availableTags.find((t) => t.id === id)
      return tag ? tag.link : id
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      return new Date(dateStr).toLocaleString()
    }
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(2px);
  z-index: 1000;
}
.modal-container {
  background: white;
  display: flex;
  gap: 25px;
  width: 900px;
  height: 550px;
  border-radius: 20px;
  padding: 20px;
}
.modal-gallery {
  flex: 3;
  position: relative;
}
.modal-gallery h2 {
  margin: 0;
  text-align: left;
}
.coords {
  text-align: center;
}
p {
  text-align: left;
}
.user {
  color: gray;
  margin-bottom: 15px;
}
.gallery-image {
  position: relative;
  width: 100%;
  height: 300px;
  background: #eee;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 12px;
  overflow: hidden;
}
.gallery-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
  border: none;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  padding: 0;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}
.arrow i {
  font-size: 1.5rem;
  color: #444;
}
.arrow.left {
  left: 10px;
}
.arrow.right {
  right: 10px;
}
.arrow:hover {
  background: white;
  transform: translateY(-50%) scale(1.05);
}

.tag-link {
  text-decoration: none;
  color: blue;
}

.tag-link:hover {
  text-decoration: underline;
  color: rgb(0, 0, 94);
}

.modal-sidebar {
  flex: 1;
  border-left: 1px solid #ddd;
  padding-left: 15px;
  display: flex;
  flex-direction: column;
}
.close-btn {
  align-self: flex-end;
  background: transparent;
  border: none;
  font-size: 20px;
  cursor: pointer;
}

/* --- NEW STYLES FOR ICONS --- */
.sidebar-actions {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
}

.action-icon {
  font-size: 1.8rem;
  cursor: pointer;
  transition: transform 0.2s, color 0.2s;
}

.action-icon:hover {
  transform: scale(1.1);
}

.pi-comment {
  color: #555;
}
.pi-comment:hover {
  color: #0077ff;
}

.liked-color {
  color: #e23636; /* Red color for filled heart */
}
/* --------------------------- */

.comments {
  margin-top: 20px;
  overflow-y: auto;
  text-align: left;
  flex: 1; /* Allow comments to take remaining height */
}
.comment {
  margin-bottom: 15px;
  text-align: left;
}
.comment-user {
  font-weight: bold;
  text-align: left;
}
</style>
