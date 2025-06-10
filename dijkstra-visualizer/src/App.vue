<template>
  <div class="app-background">
    <div class="header-container">
      <div class="header-title">DIJKSTRANASI</div>
      <div class="header-subtitle">A SHORTEST PATH VISUALIZER</div>
    </div>
    <div class="center-card">
      <MapView />
    </div>
  </div>
</template>

<script setup>
import MapView from './components/MapView.vue';
</script>

<style>
body, html, #app {
  overflow-x: hidden;
  width: 100vw;
  margin: 0;
  padding: 0;
}

.app-background {
  min-height: 100vh;
  min-width: 100vw;
  background: url('https://ibb.co/ZpsqKcqG') no-repeat center center fixed;
  background-size: cover;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.header-container {
  margin-top: 40px;
  margin-bottom: 24px;
  text-align: center;
}

.header-title {
  font-family: 'Orbitron', 'Arial', sans-serif;
  font-size: 2.8rem;
  font-weight: bold;
  letter-spacing: 0.1em;
  background: linear-gradient(90deg, #ffb347, #ffcc33, #6dd5fa, #2980b9);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-subtitle {
  color: #fff;
  font-size: 1.2rem;
  margin-top: 8px;
  letter-spacing: 0.05em;
}

.center-card {
  background: #fff;
  border-radius: 32px;
  box-shadow: 0 4px 32px rgba(0,0,0,0.25);
  padding: 2vw 2vw;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 1000px;
  min-width: 0;
  min-height: 350px;
  box-sizing: border-box;
}
</style>
