<template>
  <div class="app-background">
    <template v-if="!isLanding">
      <div class="header-envelope">
        <div class="header-box">
          <div class="header-title">DIJKSTRANASI</div>
        </div>
        <button class="theme-btn" @click="toggleTheme">Change theme</button>
      </div>
      <div class="center-card">
        <div class="window-controls">
          <span class="dot close"></span>
          <span class="dot minimize"></span>
          <span class="dot maximize"></span>
        </div>
        <router-view :theme="theme" />
      </div>
    </template>
    <template v-else>
      <router-view />
    </template>
  </div>
</template>

<script setup>
import { ref, provide, computed } from 'vue'
import { useRoute } from 'vue-router'

const theme = ref('dark')
function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light';
}
provide('theme', theme)

const route = useRoute()
const isLanding = computed(() => route.name === 'Landing' || route.path === '/')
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
  position: relative;
  display: flex;
  flex-direction: column;
}

.app-background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #222 url('https://i.postimg.cc/1tzYfYj0/3d-render-flowing-network-connections-design-with-connecting-lines-dots.jpg') no-repeat center center fixed;
  background-size: cover;
  filter: blur(16px);
  z-index: -1;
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
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-radius: 36px;
  box-shadow: 0 0 16px 2px rgba(0, 255, 255, 0.4), 0 8px 20px rgba(0, 0, 0, 0.3);
  padding: 20px;
  display: flex;
  flex-direction: column;
  width: 75%;
  height: 85vh;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  margin: auto;
  transition: transform 0.35s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.35s cubic-bezier(0.23, 1, 0.32, 1);
}

.center-card:hover {
  transform: scale(1.035);
  box-shadow: 0 0 32px 6px rgba(0, 255, 255, 0.5), 0 16px 40px rgba(0, 0, 0, 0.4);
}

.window-controls {
  position: relative;
  top: unset;
  left: unset;
  align-self: flex-start;
  margin-bottom: 10px;
  display: flex;
  gap: 8px;
  z-index: 10;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  opacity: 0.8;
  transition: opacity 0.2s ease-in-out;
}

.dot:hover {
  opacity: 1;
}

.dot.close {
  background-color: #ff5f56;
}

.dot.minimize {
  background-color: #ffbd2e;
}

.dot.maximize {
  background-color: #27c93f;
}

.map-view-style {
  width: 100%;
  flex-grow: 1;
  margin-top: 15px;
  border-radius: 36px;
  overflow: hidden;
}
</style>
