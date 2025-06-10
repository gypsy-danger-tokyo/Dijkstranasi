<template>
  <div class="app-background">
    <div class="header-box">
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
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700&display=swap');

body, html, #app {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: visible;
  font-family: 'Orbitron', 'Arial', sans-serif;
}

.app-background {
  width: 100%;
  height: 100%;
  background: #222 url('https://i.postimg.cc/1tzYfYj0/3d-render-flowing-network-connections-design-with-connecting-lines-dots.jpg') no-repeat center center fixed;
  background-size: cover;
  display: flex;
  flex-direction: column;
  position: relative;
}

.header-box {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border-radius: 24px;
  box-shadow: 0 0 12px 2px rgba(0, 255, 255, 0.10);
  padding: 32px 48px 16px 48px;
  margin: 60px auto 0 auto;
  width: fit-content;
  min-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 2.5px solid #00f0ff;
  transition: box-shadow 0.4s, border-color 0.4s, transform 0.4s;
}

.header-box:hover {
  box-shadow: 0 0 24px 6px #00f0ff, 0 0 16px 4px #00f0ff;
  border-color: #00f0ff;
  transform: scale(1.04);
}

.header-title {
  font-family: 'Orbitron', 'Arial', sans-serif;
  font-size: 2.8rem;
  font-weight: bold;
  letter-spacing: 0.1em;
  background: linear-gradient(90deg, #00f0ff, #6dd5fa, #2980b9);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  display: inline-block;
}

.header-subtitle {
  color: #fff;
  font-size: 1.2rem;
  margin-top: 8px;
  letter-spacing: 0.05em;
}

.center-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border-radius: 32px;
  box-shadow: 0 0 16px 2px rgba(0, 255, 255, 0.18);
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 1280px;
  height: 600px;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  margin: 60px auto 0 auto;
  border: 3px solid #00f0ff;
  transition: box-shadow 0.3s, border-color 0.3s, transform 0.3s;
}

.center-card:hover {
  border-color: #00f0ff;
  box-shadow: 0 0 32px 8px #00f0ff, 0 0 16px 2px rgba(0, 255, 255, 0.18);
  transform: scale(1.025);
}
</style>
