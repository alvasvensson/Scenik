<!-- src/components/AddCommentModal.vue -->
<template>
  <transition name="fade">
    <div v-if="modelValue" class="acm-overlay" @click.self="close" @keydown.esc="close" tabindex="-1">
      <div class="acm-card" role="dialog" aria-modal="true" aria-labelledby="acm-title">
        <header class="acm-header">
          <h4 id="acm-title">Add comment</h4>
        </header>

        <section class="acm-body">
          <textarea
            v-model="text"
            :disabled="submitting"
            rows="5"
            placeholder="Write your comment..."
            class="form-control"
          ></textarea>
        </section>

        <footer class="acm-footer d-flex justify-content-end">
          <button class="btn btn-secondary me-2" @click="close" :disabled="submitting">Cancel</button>
          <button class="btn btn-primary" :disabled="!canSubmit || submitting" @click="onSubmit">
            <span v-if="submitting">Adding…</span>
            <span v-else>Add</span>
          </button>
        </footer>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'AddCommentModal',
  props: {
    modelValue: { type: Boolean, required: true }
  },
  data() {
    return {
      text: '',
      submitting: false
    }
  },
  computed: {
    canSubmit() {
      return this.text && this.text.trim().length > 0
    }
  },
  watch: {
    modelValue(newVal) {
      if (newVal) this.text = '' // reset when opened
    }
  },
  methods: {
    close() {
      this.$emit('update:modelValue', false)
    },
    async onSubmit() {
      if (!this.canSubmit) return
      this.submitting = true
      try {
        // emit to parent and allow parent to handle API errors
        await this.$emit('submit', this.text.trim())
      } finally {
        this.submitting = false
        this.close()
      }
    }
  }
}
</script>

<style scoped>
.acm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
  padding: 1rem;
}
.acm-card {
  width: 100%;
  max-width: 640px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 12px 30px rgba(0,0,0,0.18);
  overflow: hidden;
}
.acm-header { padding: 1rem; border-bottom: 1px solid #eee; }
.acm-body { padding: 1rem; }
.acm-footer { padding: 0.75rem 1rem; border-top: 1px solid #eee; }
.fade-enter-active, .fade-leave-active { transition: opacity .12s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
textarea.form-control { min-height: 120px; resize: vertical; }
</style>
