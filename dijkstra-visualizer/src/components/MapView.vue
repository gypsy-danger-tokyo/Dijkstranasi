<template>
  <div class="map-container">
    <div id="map" />
  </div>
</template>

<script setup>
import L from 'leaflet';
import { onMounted } from 'vue';
import 'leaflet/dist/leaflet.css';

onMounted(() => {
  const map = L.map('map').setView([25.3176, 82.9739], 14);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map);

  setTimeout(() => {
    map.invalidateSize();
  }, 200);
});
</script>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: box-shadow 0.3s, transform 0.3s;
}

.center-card:hover .map-container {
  box-shadow: 0 8px 32px 0 rgba(0,255,255,0.18);
  transform: scale(1.025);
}

#map {
  width: 100%;
  height: 100%;
  border-radius: 32px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.10);
  border: 4px solid #333;
  box-sizing: border-box;
}
</style>
