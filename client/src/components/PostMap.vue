<template>
  <div id="map-container" ref="mapContainer"></div>
</template>

<script>
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  MAP_CONFIG,
  createCustomIcon,
  setupResizeObserver
} from '@/utils/mapHelpers'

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
      handler(newPosts, oldPosts) {
        if (!this.map || !this.showMarkers) return

        // Only rebuild markers if the number of posts changed
        // or if this is the first load.
        // Toggling a Like shouldn't destroy and recreate every marker.
        const newLen = newPosts ? newPosts.length : 0
        const oldLen = oldPosts ? oldPosts.length : 0

        if (newLen !== oldLen || oldLen === 0) {
          this.updateMarkers()
        }
      },
      immediate: true,
      deep: false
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

      if (this.map) {
        this.map.invalidateSize()
      }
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

      this.map = L.map(this.$refs.mapContainer, MAP_CONFIG.options).setView(
        [48.85, 2.35],
        5
      )

      this.map.on('click', (e) => {
        this.$emit('map-click', e.latlng) // Send the coordinates up to the parent
      })

      L.tileLayer(MAP_CONFIG.tileLayer).addTo(this.map)
      this.map.setMaxBounds(MAP_CONFIG.maxBounds)
      this.postLayers.addTo(this.map)
    },

    initResizeObserver() {
      this.resizeObserver = setupResizeObserver(
        this.map,
        this.$refs.mapContainer
      )
    },

    createIcon(post) {
      return createCustomIcon(post)
    },

    refresh() {
      if (this.map) {
        this.$nextTick(() => {
          this.map.invalidateSize()
          // If we have a route, make sure it's still in view
          if (this.routeLayer) {
            this.map.fitBounds(this.routeLayer.getBounds(), {
              padding: [40, 40]
            })
          }
        })
      }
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

      if (!this.showMarkers || !this.posts) {
        this.postLayers.addTo(this.map)
        return
      }

      this.posts.forEach((post) => {
        try {
          let lng, lat

          // Ensure location and coordinates exist
          if (!post.location || !post.location.coordinates) {
            console.log('Post: ', post)
            return
          }

          if (post.location.type === 'LineString') {
            // Ensure the nested array actually has a first point
            const firstPoint = post.location.coordinates[0]
            if (!firstPoint) {
              console.log('Post: ', post)
              return
            }
            ;[lng, lat] = firstPoint
          } else {
            ;[lng, lat] = post.location.coordinates
          }

          // Leaflet crashes on NaN or undefined
          if (typeof lat !== 'number' || typeof lng !== 'number') {
            console.log('Post: ', post)
            return
          }

          const marker = L.marker([lat, lng], { icon: this.createIcon(post) })

          const tooltipContainer = document.createElement('div')
          tooltipContainer.className = 'map-tooltip'
          const title = document.createElement('strong')
          title.innerText = post.title || 'Untitled'
          tooltipContainer.appendChild(title)
          marker.bindTooltip(tooltipContainer)

          marker.on('click', () => this.$emit('node-click', post))
          this.postLayers.addLayer(marker)
        } catch (err) {
          console.warn('Skipping marker for post:', post.id, err)
        }
      })

      // ALWAYS add the layer group back, even if empty or partially filled
      this.postLayers.addTo(this.map)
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

      // Re-enable interactions
      const map = this.map
      map.dragging.enable()
      map.touchZoom.enable()
      map.doubleClickZoom.enable()
      map.scrollWheelZoom.enable()
      map.boxZoom.enable()
      map.keyboard.enable()
      if (map.tap) map.tap.enable()

      setTimeout(() => {
        map.invalidateSize({ animate: false })
      }, 100)
    },

    drawRoute(route, shouldFitBounds = true) {
      if (!this.map) return
      if (this.routeLayer) this.map.removeLayer(this.routeLayer)

      this.routeLayer = L.geoJSON(route, {
        style: { weight: 4, color: '#28a745' }
      }).addTo(this.map)

      if (shouldFitBounds) {
        setTimeout(() => {
          const bounds = this.routeLayer.getBounds()
          if (bounds.isValid()) {
            this.map.fitBounds(bounds, { padding: [40, 40], animate: true })
          }
        }, 100)
      }
    },

    drawPreview(type, points, profile = 'foot') {
      if (!this.map) return

      // Clear existing preview layer
      if (this.routeLayer) this.map.removeLayer(this.routeLayer)
      this.routeLayer = L.layerGroup().addTo(this.map)

      if (type === 'LineString' && Array.isArray(points)) {
        // Filter out any point that isn't a valid coordinate pair
        // This prevents crashes from manual "null" points
        const validPoints = points.filter(
          (p) => p && typeof p.latitude === 'number' && typeof p.longitude === 'number'
        )

        if (validPoints.length === 0) return

        const latLngs = validPoints.map((p) => [p.latitude, p.longitude])

        // Draw the connecting line only if we have at least 2 valid points
        if (latLngs.length >= 2) {
          L.polyline(latLngs, { color: '#28a745', weight: 4 }).addTo(this.routeLayer)
        }

        // Draw Start Pin at the first point
        L.marker(latLngs[0], {
          icon: this.createIcon({ location: { type: 'LineString', profile } })
        }).addTo(this.routeLayer)

        // Draw dots for subsequent points
        latLngs.slice(1).forEach((ll) => {
          L.circleMarker(ll, {
            radius: 5,
            color: '#28a745',
            fillOpacity: 1
          }).addTo(this.routeLayer)
        })
      } else if (type === 'Point' && points && typeof points.latitude === 'number') {
        // Draw standalone marker only if coordinates are valid
        L.marker([points.latitude, points.longitude], {
          icon: this.createIcon({ location: { type: 'Point' } })
        }).addTo(this.routeLayer)
      }
    },

    showPoint(lat, lng, shouldZoom = false) {
      if (!this.map) return
      if (this.routeLayer) this.map.removeLayer(this.routeLayer)

      // Creates a temporary marker for the selection preview
      this.routeLayer = L.marker([lat, lng], {
        icon: this.createIcon({ location: { type: 'Point' } })
      }).addTo(this.map)

      if (shouldZoom) {
        this.map.setView([lat, lng], 14, { animate: true })
      }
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

<style>
.custom-div-icon {
  background: none !important;
  border: none !important;
}

.point-pin {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.point-pin i {
  font-size: 36px;
  color: white;
  text-shadow: -1.5px -1.5px 0 #28a745, 1.5px -1.5px 0 #28a745,
    -1.5px 1.5px 0 #28a745, 1.5px 1.5px 0 #28a745,
    0px 2px 4px rgba(0, 0, 0, 0.3);
}

.route-pin {
  background: white;
  border: 2px solid #28a745;
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.route-pin i {
  transform: rotate(45deg); /* Flips icon back upright */
  font-size: 18px;
  color: #28a745;
  display: flex;
}
</style>
