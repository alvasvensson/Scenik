import L from 'leaflet'

export const MAP_CONFIG = {
  tileLayer: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
  maxBounds: L.latLngBounds(L.latLng(-70, -170), L.latLng(84, 164)),
  options: {
    maxBoundsViscosity: 1.0,
    worldCopyJump: true,
    zoomControl: false,
    attributionControl: false,
    minZoom: 3
  }
}

export function createCustomIcon(postOrType, profile = 'foot') {
  let iconClass = 'mdi mdi-map-marker'
  let containerClass = 'point-pin'

  // Flexible check. Works for Post objects OR raw type strings
  const isRoute = typeof postOrType === 'object'
    ? postOrType.location?.type === 'LineString'
    : postOrType === 'LineString'

  const transport = typeof postOrType === 'object'
    ? (postOrType.profile || postOrType.location?.profile || 'foot')
    : profile

  if (isRoute) {
    iconClass = transport === 'bike' ? 'mdi mdi-bike' : 'mdi mdi-walk'
    containerClass = 'route-pin'
  }

  return L.divIcon({
    html: `<div class="${containerClass}"><i class="${iconClass}"></i></div>`,
    className: 'custom-div-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 32]
  })
}

export function setupResizeObserver(map, container) {
  const observer = new ResizeObserver(() => {
    if (map) map.invalidateSize()
  })
  observer.observe(container)
  return observer
}
