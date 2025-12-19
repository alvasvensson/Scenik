<template>
  <div id="map-container" ref="mapContainer"></div>
</template>

<script>
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default {
  name: 'PostMap',
  props: {
    posts: { type: Array, required: true },
    showMarkers: { type: Boolean, default: true },
    selectedPost: { type: Object, default: null }
  },
  emits: ['node-click'],
  data() {
    return {
      map: null,
      postLayers: L.layerGroup(),
      resizeObserver: null,
      routeLayer: null
    }
  },
  watch: {
    // Watch for the 'posts' prop to receive data.
    posts: {
      handler(newPosts) {
        // Run the initial marker drawing when the array is non-empty.
        if (newPosts && newPosts.length > 0) {
          this.handleDataReady()

          // Stop watching after the first successful draw to prevent unnecessary executions
          this.$watch('posts', () => {}, { deep: false })
        }
      },
      immediate: true // Run handler immediately upon component creation
    },

    // Handle marker visibility changes on mode toggle
    showMarkers(newVal) {
      if (newVal) {
        this.updateMarkers()
        this.unfreezeMap()
      } else {
        // Efficiently hide markers when switching to grid mode
        if (this.map) {
          this.map.removeLayer(this.postLayers)
          this.postLayers = L.layerGroup()
        }
      }
    }
  },

  mounted() {
    this.$nextTick(() => {
      this.initMap()
      this.initResizeObserver()
    })
  },

  beforeUnmount() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
    }
    if (this.map) {
      this.map.remove()
      this.map = null
    }
  },

  methods: {
    initMap() {
      if (this.map) return
      const southWest = L.latLng(-70, -170)
      const northEast = L.latLng(84, 164)
      const maxBoundsValue = L.latLngBounds(southWest, northEast)

      this.map = L.map(this.$refs.mapContainer, {
        maxBounds: maxBoundsValue,
        maxBoundsViscosity: 1,
        worldCopyJump: true,
        zoomControl: false,
        attributionControl: false,
        minZoom: 3
      }).setView([48.85, 2.35], 5)

      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          maxZoom: 19
        }
      ).addTo(this.map)

      this.postLayers.addTo(this.map)

      this.map.on('zoomend', () => {
        this.map.invalidateSize({ pan: false })
      })
    },

    initResizeObserver() {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.map) {
          this.map.invalidateSize()
        }
      })
      this.resizeObserver.observe(this.$refs.mapContainer)
    },

    handleDataReady() {
      if (!this.map) return

      // Use Leaflet's load event listener for maximum safety.
      this.map.once('load', () => {
        // Use a slight timeout to ensure all browser rendering queues are clear
        // before drawing the nodes.
        setTimeout(() => {
          this.updateMarkers()
          this.unfreezeMap()
        }, 50)
      })

      // If the map is already loaded (common after the first load), trigger it immediately.
      if (this.map._loaded) {
        this.updateMarkers()
        this.unfreezeMap()
      }
    },

    updateMarkers() {
      if (!this.map) return

      // Full Marker Replacement: Remove the old layer group from the map entirely.
      this.map.removeLayer(this.postLayers)

      // Create a brand new, fresh layer group instance.
      this.postLayers = L.layerGroup()

      if (!this.showMarkers) {
        this.postLayers.addTo(this.map)
        return
      }

      this.posts.forEach((post) => {
        let lng, lat

        if (post.location.type === 'LineString') { // for routed posts, shows only first point
          [lng, lat] = post.location.coordinates[0]
        } else {
          [lng, lat] = post.location.coordinates
        }

        const marker = L.marker([lat, lng])
        const tooltipContainer = document.createElement('div')
        tooltipContainer.className = 'map-tooltip'
        const title = document.createElement('strong')
        title.innerText = post.title
        tooltipContainer.appendChild(title)
        marker.bindTooltip(tooltipContainer)

        marker.on('click', () => this.$emit('node-click', post))

        this.postLayers.addLayer(marker)
      })

      // Add the fully rebuilt layer group back to the map.
      this.postLayers.addTo(this.map)

      // Final sync (safe after rebuilding)
      this.unfreezeMap()
    },

    freezeMap() {
      if (!this.map) return
      this.map.dragging.disable()
      this.map.touchZoom.disable()
      this.map.doubleClickZoom.disable()
      this.map.scrollWheelZoom.disable()
      this.map.boxZoom.disable()
      this.map.keyboard.disable()
      if (this.map.tap) this.map.tap.disable()
    },

    unfreezeMap() {
      if (!this.map) return

      const currentCenter = this.map.getCenter()
      const currentZoom = this.map.getZoom()

      this.map.dragging.enable()
      this.map.touchZoom.enable()
      this.map.doubleClickZoom.enable()
      this.map.scrollWheelZoom.enable()
      this.map.boxZoom.enable()
      this.map.keyboard.enable()
      if (this.map.tap) this.map.tap.enable()

      this.map.invalidateSize()

      // Force re-projection to fix marker drift
      this.map.setView(currentCenter, currentZoom, { animate: false })
    },
    drawRoute(route) {
      if (this.routeLayer) {
        this.map.removeLayer(this.routeLayer)
      }

      this.routeLayer = L.geoJSON(route, {
        style: {
          weight: 4,
          color: '#2c7be5'
        }
      }).addTo(this.map)

      const bounds = this.routeLayer.getBounds()

      this.map.fitBounds(bounds, { padding: [40, 40] })
    },
    showPoint(lat, lng) {
      if (!this.map) return

      if (this.routeLayer) {
        this.map.removeLayer(this.routeLayer)
      }

      this.routeLayer = L.marker([lat, lng]).addTo(this.map)

      this.map.setView([lat, lng], 14, { animate: true })
    }
  }
}
</script>

<style scoped>
#map-container {
  height: 100%;
  width: 100%;
}
</style>
