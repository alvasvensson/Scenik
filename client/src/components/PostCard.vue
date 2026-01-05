<template>
  <div class="post-card" @click="$emit('click')">
    <div class="post-header">
      <h3>{{ post.title }}</h3>
      <p class="username">@{{ post.made_by.username }}</p>
      <div v-if="post.images.length > 0" class="image-container">
        <img
          :src="post.images && post.images.length ? post.images[0] : ''"
          alt="Post Image"
          class="images"
        />
      </div>

      <p v-if="post.location.type === 'LineString'" class="coordinates">
        {{ post.location.coordinates[0][0] }},
        {{ post.location.coordinates[0][1] }}
      </p>
      <p v-else class="coordinates">
        {{ post.location.coordinates[0] }}, {{ post.location.coordinates[1] }}
      </p>

      <p class="description">
        {{ post.description }}
      </p>

      <p class="hashtags">
        <span v-for="tag in post.tags" :key="tag">
          #{{ getTagName(tag) }}
        </span>
      </p>
    </div>

    <div class="post-footer">
      <div class="left-actions">
        <div class="action-item">
          <i class="pi action-icon" :class="likedIconClass"></i>
          <span class="action-count">{{ post.likes }}</span>
        </div>
        <div class="action-item">
          <i class="pi pi-comments action-icon"></i>
          <span class="action-count">{{ (post.comments || []).length }}</span>
        </div>
      </div>
      <div class="right-actions">
        <i
          class="pi pi-pencil action-item"
          v-if="(userId && post.made_by?._id === userId) || isAdmin"
          @click.stop="$emit('edit-post', post)"
        >
        </i>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PostCard',
  props: {
    post: { type: Object, required: true },
    availableTags: { type: Array, default: () => [] },
    userId: { type: String, default: null },
    isAdmin: { type: Boolean, default: false }
  },
  computed: {
    likedIconClass() {
      return this.post.isLiked ? 'pi-heart-fill liked-color' : 'pi-heart'
    }
  },
  methods: {
    getTagName(id) {
      if (!id) return ''
      const searchId = String(id)
      const tag = this.availableTags.find((t) => String(t.value) === searchId)
      return tag ? tag.label : 'loading...'
    }
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&display=swap');
.post-card {
  background: #fff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s;
}
.post-card:hover {
  transform: translateY(-2px);
}
.post-header h3 {
  margin: 0;
  font-size: 20px;
  text-align: left;
}
.username {
  font-size: 12px;
  color: #444;
  text-align: left;
}

.image-container {
  width: 100%;
  aspect-ratio: 4/3;
  border-radius: 10px;
  overflow: hidden;
  background: #eee;
  margin: 15px 0;
  position: relative;
}
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
}
.coordinates {
  font-family: 'Lato', sans-serif;
  font-weight: 300;
  font-size: 12px;
  color: #444;
  text-align: left;
}
.description {
  font-size: 13px;
  margin: 10px 0;
  text-align: left;

  display: -webkit-box;
  -webkit-line-clamp: 3; /* adjust number of visible lines */
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.hashtags span {
  margin-right: 5px;
  color: #555;
  font-size: 12px;
}
.hashtags {
  text-align: left;
}
.post-footer {
  margin-top: 10px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 15px;
  font-size: 14px;
  text-align: left;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.action-icon {
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s, color 0.2s;
}
.left-actions {
  display: flex;
  gap: 15px;
}
.right-actions {
  display: flex;
  gap: 15px;
}

.pi-comments {
  color: #555;
}

.pi-pencil {
  color: #555;
  align-self: right;
}

.liked-color {
  color: #e23636; /* Red color for filled heart */
}
</style>
