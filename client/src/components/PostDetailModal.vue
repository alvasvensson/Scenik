<template>
  <div class="h-100 w-100">
    <div class="d-flex flex-column p-3">
      <div class="w-100 mb-4">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h2 class="h4 mb-0">{{ post.title }}</h2>
          <button class="btn-close" @click="close"></button>
        </div>
        <p class="text-muted small">@{{ post.made_by.username }}</p>

        <div class="gallery-image" v-if="post.images && post.images.length">
          <div class="image-container">
            <img :src="post.images[galleryIndex]" alt="post image" />
          </div>
          <button
            v-if="post.images.length > 1"
            class="arrow left"
            @click="prevImage"
          >
            <i class="pi pi-chevron-left"></i>
          </button>
          <button
            v-if="post.images.length > 1"
            class="arrow right"
            @click="nextImage"
          >
            <i class="pi pi-chevron-right"></i>
          </button>
        </div>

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
            <div class="comment-content-wrapper">
              <p class="comment-user">
                @{{ comment.user?.username || 'Anonymous' }}
              </p>
              <i
                v-if="userId && (comment.user?._id === userId || isAdmin)"
                class="pi pi-trash delete-comment-icon"
                @click.stop="
                  $emit(
                    'delete-comment',
                    comment._id || comment.id,
                    post.id || post._id
                  )
                "
              ></i>
            </div>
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
    availableTags: { type: Array, default: () => [] },
    userId: { type: String, default: null },
    isAdmin: { type: Boolean, default: false }
  },
  emits: [
    'close',
    'add-comment-click',
    'like-click',
    'delete-comment',
    'show-route'
  ],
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
      if (!id) return ''
      const searchId = String(id)
      const tag = this.availableTags.find((t) => String(t.value) === searchId)
      return tag ? tag.label : 'loading...'
    },
    getTagLink(id) {
      const tag = this.availableTags.find((t) => t.value === id)
      return tag ? tag.value : id
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      return new Date(dateStr).toLocaleString()
    },
    showRoute() {
      this.$emit('show-route', this.post._id || this.post.id)
    }
  }
}
</script>

<style scoped>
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
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}
.image-container {
  width: 70%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #eee;
  position: relative;
  border-radius: 12px;
}
.image-container img {
  position: absolute;
  inset: 0;
  height: 100%;
  width: 100%;
  object-fit: cover;
  object-position: center center;
}
@media (max-width: 650px) {
  .image-container {
    width: 100%;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    background: #eee;
    position: relative;
    border-radius: 12px;
  }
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

/* --- ACTION STYLES --- */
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
  position: relative; /* Base for positioning the delete icon */
}

/* NEW WRAPPER STYLES for the icon/username alignment */
.comment-content-wrapper {
  display: flex;
  justify-content: space-between; /* Pushes the icon to the right */
  align-items: flex-start;
}

.comment-user {
  font-weight: bold;
  text-align: left;
  flex-grow: 1; /* Allow username to take up space */
  margin-right: 10px;
}

/* NEW DELETE ICON STYLES */
.delete-comment-icon {
  font-size: 0.8rem;
  color: #dc3545; /* Red color for danger */
  cursor: pointer;
  padding: 2px;
  transition: color 0.2s;
  flex-shrink: 0; /* Prevents icon from shrinking */
}

.delete-comment-icon:hover {
  color: #a82020;
}

/* On smaller screens like and comment icons are displayed horizontally */
@media (max-width: 768px) {
  .sidebar-actions {
    display: flex;
    flex-direction: row;
  }

  .sidebar-actions .action-item {
    display: flex;
    flex-direction: column;
  }
}
</style>
