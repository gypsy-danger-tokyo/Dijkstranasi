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
  width: 100%;
  max-width: 900px;
  height: 500px;
  min-width: 0;
  min-height: 300px;
  display: flex;
  justify-content: center;
  align-items: center;
}

#map {
  width: 100%;
  height: 100%;
  border-radius: 24px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.10);
  border: none;
}
</style>
