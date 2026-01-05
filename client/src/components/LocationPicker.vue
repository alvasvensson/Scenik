<template>
  <div class="location-picker">
    <div class="coords d-flex gap-2 mb-2">
      <div class="input-group input-group-sm">
        <span class="input-group-text">Lon</span>
        <input v-model.number="localLongitude" type="number" step="any" class="form-control" placeholder="0.00" />
      </div>
      <div class="input-group input-group-sm">
        <span class="input-group-text">Lat</span>
        <input v-model.number="localLatitude" type="number" step="any" class="form-control" placeholder="0.00" />
      </div>
    </div>
    <button
      class="btn btn-outline-secondary btn-sm w-100"
      :disabled="isLoadingLocation"
      @click="fetchLocation"
    >
      <i class="pi pi-map-marker me-1"></i>
      {{ isLoadingLocation ? 'Locating...' : 'My Location' }}
    </button>
  </div>
</template>

<script>
export default {
  name: 'LocationPicker',
  props: {
    modelValue: {
      type: Object,
      required: true
      // Expected shape:
      // { longitude: Number|String, latitude: Number|String }
    }
  },
  emits: ['update:modelValue'],
  data() {
    return {
      localLongitude: this.modelValue.longitude,
      localLatitude: this.modelValue.latitude,
      isLoadingLocation: false
    }
  },
  watch: {
    // Sync changes down from parent
    modelValue: {
      deep: true,
      handler(newVal) {
        this.localLongitude = newVal.longitude
        this.localLatitude = newVal.latitude
      }
    },
    // Sync changes up to parent
    localLongitude() {
      this.emitUpdate()
    },
    localLatitude() {
      this.emitUpdate()
    }
  },
  methods: {
    emitUpdate() {
      this.$emit('update:modelValue', {
        longitude: this.localLongitude,
        latitude: this.localLatitude
      })
    },

    fetchLocation() {
      if (!('geolocation' in navigator)) {
        alert('Geolocation is not supported by your browser.')
        return
      }

      this.isLoadingLocation = true

      const timeout = setTimeout(() => {
        this.isLoadingLocation = false
        console.warn('Geolocation request timed out.')
      }, 8000)

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          clearTimeout(timeout)
          this.localLatitude = pos.coords.latitude
          this.localLongitude = pos.coords.longitude
          this.isLoadingLocation = false
        },
        (err) => {
          clearTimeout(timeout)
          alert('Error: ' + err.message)
          this.isLoadingLocation = false
        },
        {
          enableHighAccuracy: true,
          timeout: 7000,
          maximumAge: 0
        }
      )
    }
  }
}
</script>

<style scoped>
.location-picker {
  width: 100%;
}

.coords {
  display: flex;
  gap: 1rem;
}

.current-location {
  padding: 0.5rem 1rem;
}

@media (max-width: 600px) {
  .coords {
    flex-direction: column;
  }
  .current-location{
    align-self: center;
  }
}

</style>
