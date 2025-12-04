<template>
  <div class="post-card" @click="$emit('click')">
    <div class="post-header">
      <h3>{{ post.title }}</h3>
      <p class="username">@{{ post.made_by.username }}</p>
      <button
        v-if="userId && post.made_by?._id === userId"
        @click.stop="editPost(post)"
      >
        Edit
      </button>
    </div>

    <div class="images"></div>

    <p class="coordinates">
      {{ post.location.coordinates }}
    </p>

    <p class="description">
      {{ post.description }}
    </p>

    <p class="hashtags">
      <span v-for="tag in post.tags" :key="tag"> #{{ getTagName(tag) }} </span>
    </p>

    <div class="post-footer">
      <span>❤️ {{ post.likes }}</span>
      <span>💬 {{ (post.comments || []).length }}</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PostCard',
  props: {
    post: { type: Object, required: true },
    availableTags: { type: Array, default: () => [] },
    userId: { type: String, default: null }
  },
  methods: {
    getTagName(id) {
      const tag = this.availableTags.find((t) => t.id === id)
      return tag ? tag.name : id
    },
    editPost(post) {
      this.$router.push(`/edit-post/${post.id}`)
    }
  }
}
</script>

<style scoped>
.post-card {
  background: #fff;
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
  color: gray;
  text-align: left;
}
.images {
  width: 100%;
  height: 150px;
  background: #eee;
  border-radius: 10px;
  margin: 15px 0;
}
.coordinates {
  font-size: 12px;
  color: #444;
  text-align: left;
}
.description {
  font-size: 13px;
  margin: 10px 0;
  text-align: left;
}
.hashtags span {
  margin-right: 5px;
  color: #0077ff;
  font-size: 12px;
}
.hashtags {
  text-align: left;
}
.post-footer {
  margin-top: 10px;
  display: flex;
  gap: 15px;
  font-size: 14px;
  text-align: left;
}
</style>
