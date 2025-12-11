<template>
  <div class="location-picker">
    <p>{{ label }}</p>

    <div class="coords">
      <input v-model="localLongitude" type="number" placeholder="Longitude" />
      <input v-model="localLatitude" type="number" placeholder="Latitude" />

      <button
        class="btn btn-primary w-100 mb-3"
        :disabled="isLoadingLocation"
        @click="fetchLocation"
      >
        {{ isLoadingLocation ? 'Locating...' : 'Use current location' }}
      </button>
    </div>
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
    },
    label: {
      type: String,
      default: 'Location'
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
