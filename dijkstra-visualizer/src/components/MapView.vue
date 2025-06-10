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

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  setTimeout(() => {
    map.invalidateSize();
  }, 200);
});
</script>

<style scoped>
.map-container {
  width: 1280px;
  height: 720px;
  display: flex;
  justify-content: center;
  align-items: center;
}

#map {
  width: 1240px;   /* Slightly smaller for border/padding */
  height: 680px;
  border-radius: 24px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.10);
  border: 4px solid #333;
  box-sizing: border-box;
}
</style>
