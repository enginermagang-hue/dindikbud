<template>
  <div class="relative w-full h-[320px] rounded-xl overflow-hidden border border-slate-200 dark:border-[var(--border)] bg-[#F0F7FF]" style="z-index: 0;">
    <div ref="mapEl" class="w-full h-full" style="z-index: 0;"></div>
    <div v-if="!points.length" class="absolute inset-0 flex items-center justify-center text-[12.5px] text-slate-500 dark:text-[var(--text-muted)] bg-white/60 dark:bg-black/40">
      Belum ada data geolokasi pengunjung
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch, ref } from 'vue'

const props = defineProps<{ points: { lat: number; lng: number; weight: number; city: string }[] }>()

const mapEl = ref<HTMLElement | null>(null)
let map: any = null
let layerGroup: any = null
let L: any = null

async function initMap() {
  if (!import.meta.client || !mapEl.value || map) return
  L = (await import('leaflet')).default ?? await import('leaflet')
  await import('leaflet/dist/leaflet.css')
  map = L.map(mapEl.value, {
    center: [-9.5, 121.0],
    zoom: 7,
    minZoom: 6,
    maxZoom: 10,
    zoomControl: true,
    attributionControl: true,
  })
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18,
  }).addTo(map)

  const bounds = L.latLngBounds([[-11.5, 118.0], [-7.5, 127.5]])
  map.setMaxBounds(bounds)
  map.fitBounds(bounds)

  layerGroup = L.layerGroup().addTo(map)
  renderPoints()
}

function renderPoints() {
  if (!map || !layerGroup || !L) return
  layerGroup.clearLayers()
  const maxW = Math.max(...props.points.map((p) => p.weight), 1)
  for (const p of props.points) {
    const radius = 8 + (p.weight / maxW) * 28
    const color = p.weight / maxW > 0.6 ? '#ef4444' : p.weight / maxW > 0.3 ? '#f59e0b' : '#2563eb'
    const marker = L.circleMarker([p.lat, p.lng], {
      radius,
      fillColor: color,
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.7,
    })
    marker.bindTooltip(`${p.city}: ${p.weight} pengunjung`, { permanent: false, direction: 'top' })
    marker.addTo(layerGroup)
  }
}

onMounted(() => {
  initMap()
})
onBeforeUnmount(() => {
  if (map) { map.remove(); map = null }
})
watch(() => props.points, () => { renderPoints() }, { deep: true })
</script>

<style scoped>
.leaflet-container,
.leaflet-pane,
.leaflet-map-pane,
.leaflet-tile-pane,
.leaflet-overlay-pane,
.leaflet-shadow-pane,
.leaflet-marker-pane,
.leaflet-tooltip-pane,
.leaflet-popup-pane {
  z-index: 0 !important;
}
</style>