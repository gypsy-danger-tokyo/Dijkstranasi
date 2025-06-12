<template>
  <div class="app-background">
    <div class="header-envelope">
      <div class="header-box">
        <div class="header-title">DIJKSTRANASI:</div>
        <div class="header-subtitle">A shortest path visualizer</div>
      </div>
      <button class="theme-btn" @click="toggleTheme">Change theme</button>
    </div>
    
    <div class="center-card">
      <MapView :theme="theme"/>
    </div>
  </div>
</template>

<script setup>
import {ref} from 'vue'
import MapView from './components/MapView.vue';

const theme = ref('dark')
function toggleTheme() {
  theme.value = theme.value==='light' ? 'dark':'light';
};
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

.header-envelope {
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding-top: 20px;
  margin-left: 20px;
  margin-right: 20px;
}

.header-box {
  padding: auto;
  width: 20%;
  min-width: fit-content;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  /* border: 2px solid #00f0ff; */
  transition: box-shadow 0.4s, border-color 0.4s, transform 0.4s;
}

.header-box:hover {
  transform: scale(1.05);
}

.header-title {
  font-family: 'Orbitron', 'Arial', sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 1.5rem;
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
  font-size: 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
  letter-spacing: 0.05em;
}

.center-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  /* border-radius: 32px; */
  box-shadow: 0 0 16px 2px rgba(0, 255, 255, 0.18);
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 75%;
  height: 1200px;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  margin: auto;
  margin-top: 50px;
  margin-bottom: 20px;
  border: 2px solid #00f0ff;
  transition: box-shadow 0.3s, border-color 0.3s, transform 0.3s;
}

.center-card:hover {
  border-color: #00f0ff;
  box-shadow: 0 0 32px 8px #00f0ff, 0 0 16px 2px rgba(0, 255, 255, 0.18);
  transform: scale(1.025);
}
</style>
