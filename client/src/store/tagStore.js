import { reactive } from 'vue'
import { getAllTags } from '@/Api'

export const tagStore = reactive({
  availableTags: [],
  isLoading: false,

  async fetchTags() {
    this.isLoading = true
    try {
      const res = await getAllTags()
      this.availableTags = (res.data._embedded?.tags ?? []).map(t => ({
        // Map these to value/label for the Multiselect component
        value: t.id,
        label: t.name
      }))
    } catch (err) {
      console.error('Store: fetchTags error', err)
    } finally {
      this.isLoading = false
    }
  }
})
