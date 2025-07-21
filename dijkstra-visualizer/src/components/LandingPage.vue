<template>
  <div class="landing-background">
    <div class="header-envelope">
      <div class="header-box">
        <div class="header-title">DIJKSTRANASI</div>
        <div class="header-subtitle">A shortest path visualizer. Select a city to explore the shortest path between locations using Dijkstra's algorithm!</div>
      </div>
    </div>
    <div class="center-card landing-card">
      <div class="window-controls">
        <span class="dot close"></span>
        <span class="dot minimize"></span>
        <span class="dot maximize"></span>
      </div>
      <div class="dial-container">
        <div class="dial-wheel">
          <div
            v-for="(city, idx) in cities"
            :key="city.value"
            :class="['dial-city', { selected: idx === selectedIdx }]"
            :style="{ '--city-pos': getCityTransform(idx) }"
            @mouseenter="selectCity(idx)"
            @click="goToMap"
          >
            {{ city.label }}
          </div>
          <div class="dial-center">
            <button class="go-btn" @click="goToMap">Go</button>
          </div>
        </div>
      </div>
      <div class="city-label">Selected: <span class="city-selected">{{ cities[selectedIdx].label }}</span></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const cities = [
  { label: 'Mumbai', value: 'mumbai' },
  { label: 'Delhi', value: 'delhi' },
  { label: 'Bangalore', value: 'bangalore' },
  { label: 'Chennai', value: 'chennai' },
  { label: 'Varanasi', value: 'varanasi' },
  { label: 'Ranchi', value: 'ranchi' },
]
const selectedIdx = ref(0)

function selectCity(idx) {
  selectedIdx.value = idx
}

function getCityTransform(idx) {
  const total = cities.length
  const angle = (360 / total) * idx - 90
  return `rotate(${angle}deg) translate(0, -7.5em) rotate(${-angle}deg)`
}

function goToMap() {
  router.push({ name: 'MapView', params: { city: cities[selectedIdx.value].value } })
}
</script>

<style scoped>
.landing-background {
  width: 100vw;
  height: 100vh;
  min-height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.landing-background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #222 url('https://i.postimg.cc/1tzYfYj0/3d-render-flowing-network-connections-design-with-connecting-lines-dots.jpg') no-repeat center center fixed;
  background-size: cover;
  filter: blur(8px);
  z-index: 0;
}
.landing-background > * {
  position: relative;
  z-index: 1;
}
.header-envelope {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 20px;
  margin-left: 20px;
  margin-right: 20px;
}
.header-box {
  width: 100%;
  min-width: fit-content;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.header-title {
  font-family: 'Orbitron', 'Arial', sans-serif;
  font-size: 2.2rem;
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
  font-size: 1.1rem;
  text-align: center;
  letter-spacing: 0.05em;
  max-width: 600px;
}
.center-card.landing-card {
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(20px) saturate(180%);
  border-radius: 36px;
  box-shadow: 0 0 16px 2px rgba(0, 255, 255, 0.4), 0 8px 20px rgba(0, 0, 0, 0.3);
  width: min(90vw, 480px);
  height: min(90vw, 480px);
  aspect-ratio: 1 / 1;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  margin: auto;
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  transition: transform 0.35s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.35s cubic-bezier(0.23, 1, 0.32, 1);
  padding: 32px 20px 24px 20px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
.window-controls {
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
}
.dot.close { background-color: #ff5f56; }
.dot.minimize { background-color: #ffbd2e; }
.dot.maximize { background-color: #27c93f; }
.dial-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 2.5em 0 1.5em 0;
}
.dial-wheel {
  position: relative;
  width: 15em;
  height: 15em;
  border-radius: 50%;
  background: rgba(0,255,255,0.08);
  border: 2.5px solid #00eeff7a;
  box-shadow: 0 0 24px 2px rgba(0,255,255,0.18);
  display: flex;
  align-items: center;
  justify-content: center;
}
.dial-city {
  position: absolute;
  padding: 5px 8px 5px 8px;
  left: 50%;
  top: 50%;
  width: 5.5em;
  height: 2.2em;
  margin-left: -2.75em;
  margin-top: -1.1em;
  background: rgba(0, 240, 255, 0.18);
  color: #fff;
  font-weight: 600;
  font-size: 1.1em;
  border-radius: 1.1em;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.38s cubic-bezier(.34,1.56,.64,1), background 0.2s, color 0.2s, box-shadow 0.2s;
  box-shadow: 0 0 8px 1px rgba(0,255,255,0.12);
  border: 1.5px solid transparent;
  user-select: none;
  transform: var(--city-pos, none) scale(1);
}
.dial-city.selected {
  background: #00f0ff;
  color: #222;
  border: 1.5px solid #fff;
  box-shadow: none;
  z-index: 2;
}
.dial-city:hover {
  background: #00f0ff;
  color: #222;
  box-shadow: 0 0 32px 8px #00f0ff, 0 0 8px 2px #fff;
  border: 1.5px solid #fff;
  transform: var(--city-pos, none) scale(1.28);
  z-index: 3;
}
.dial-center {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 4.5em;
  height: 4.5em;
  margin-left: -2.25em;
  margin-top: -2.25em;
  background: rgba(0,0,0,0.7);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 12px 2px #00f0ff44;
  border: 2px solid #00f0ff;
  z-index: 3;
}
.go-btn {
  background: linear-gradient(90deg, #00f0ff, #6dd5fa, #2980b9);
  color: #222;
  font-weight: bold;
  font-size: 1.2em;
  border: none;
  border-radius: 2em;
  padding: 0.7em 2.2em;
  cursor: pointer;
  box-shadow: 0 0 8px #00f0ff;
  transition: background 0.2s, color 0.2s;
}
.go-btn:hover {
  background: #00f0ff;
  color: #111;
}
.city-label {
  margin-top: 1.5em;
  color: #fff;
  font-size: 1.1em;
  letter-spacing: 0.04em;
}
.city-selected {
  color: #00f0ff;
  font-weight: bold;
  font-size: 1.15em;
}
@media (max-width: 600px) {
  .center-card.landing-card {
    max-width: 98vw;
    max-height: 98vw;
    width: 98vw;
    height: 98vw;
    aspect-ratio: 1 / 1;
    padding: 18px 2vw 12px 2vw;
  }
  .dial-wheel {
    width: 11em;
    height: 11em;
  }
  .dial-city {
    width: 4.2em;
    height: 1.7em;
    font-size: 0.95em;
    margin-left: -2.1em;
    margin-top: -0.85em;
    padding: 5px 8px 5px 8px;
  }
  .dial-center {
    width: 3.2em;
    height: 3.2em;
    margin-left: -1.6em;
    margin-top: -1.6em;
  }
}
</style> 