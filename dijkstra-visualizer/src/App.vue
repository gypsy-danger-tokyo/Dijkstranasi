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
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

.app-background {
  width: 100vw;
  height: 100vh;
  background: #222 url('https://i.postimg.cc/1tzYfYj0/3d-render-flowing-network-connections-design-with-connecting-lines-dots.jpg') no-repeat center center fixed;
  background-size: cover;
  display: flex;
  flex-direction: column;
  position: relative;
}

.header-container {
  position: absolute;
  top: 40px;
  left: 0;
  width: 100vw;
  text-align: center;
  z-index: 10;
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
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 1280px;
  height: 720px;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  margin: auto;
}
</style>
