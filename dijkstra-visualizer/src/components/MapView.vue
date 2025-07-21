<template>
  <div class="map-wrapper">
    <div class="map-container">
      <div id="map" />
      <button 
        v-if="!showClearButton"
        class="calculate-btn-floating" 
        :disabled="!canCalculate"
        @click="handleCalculate"
      >
        Calculate
      </button>
      <button 
        v-else
        class="clear-btn-floating" 
        @click="handleClear"
      >
        Clear
      </button>
    </div>
  </div>
</template>

<script setup>

import L from 'leaflet';
import { onMounted, ref, computed, watch } from 'vue';
import 'leaflet/dist/leaflet.css';

import findNearestNode from "../functions/findNearestNode.js"
import buildAdjacencyList from "../functions/buildAdjacency.js"
import dijkstraWithPQVisual from "../functions/useDijikstra.js"
import {animateFinalPath, drawPQPolylines} from "../functions/mapDraw.js"

const props = defineProps({
  theme: {
    type: String,
    required: false,
    default: 'dark'
  },
  city: {
    type: String,
    required: false,
    default: ''
  }
})

const emits = defineEmits(['update:showClearButton'])

function applyTheme(theme) {
  // Remove existing theme classes from markers
  const sourceMarkers = document.querySelectorAll('.source-marker .marker-pin');
  const destMarkers = document.querySelectorAll('.dest-marker .marker-pin');
  
  sourceMarkers.forEach(marker => {
    marker.classList.remove('light', 'dark');
    marker.classList.add(theme);
  });
  
  destMarkers.forEach(marker => {
    marker.classList.remove('light', 'dark');
    marker.classList.add(theme);
  });
} 

function tileURL(theme) {
  return theme === "dark" ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
}

// watch(() => props.theme, (newTheme) => {
//   applyTheme(newTheme)
// })

const sourceMarker = ref(null);
const destMarker = ref(null);
const map = ref(null);
const isCalculating = ref(false);
const showClearButton = ref(false);

watch(showClearButton, (newValue) => {
  emits('update:showClearButton', newValue);
});

const tileLayer = ref(null)

// Graph data
const graph = ref(null);
const nodes = ref([]);
const edges = ref([]);

// For path visualization
let pqPolylines = [];
const pathState = {polyline: null}

function setTileTheme(theme) {
  if(tileLayer.value) map.value.removeLayer(tileLayer.value);

  tileLayer.value = L.tileLayer(tileURL(theme), {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  })

  tileLayer.value.addTo(map.value)

}

// Load graph.json
async function loadGraph() {
  let graphFile = 'graph.json';
  if (props.city) {
    graphFile = props.city.toLowerCase() + '.json';
  }
  const response = await fetch(`/${graphFile}`);
  const data = await response.json();
  console.log('Loaded graph:', data);
  graph.value = data;
  nodes.value = data.nodes || [];
  edges.value = data.edges || [];
}


const canCalculate = computed(() => {
  return sourceMarker.value && destMarker.value && !isCalculating.value;
});

const handleCalculate = async () => {
  if (!canCalculate.value) return;
  isCalculating.value = true;

  // Make markers non-draggable during calculation
  if (sourceMarker.value) sourceMarker.value.dragging.disable();
  if (destMarker.value) destMarker.value.dragging.disable();

  // Remove previous path if exists
  if (pathState.polyline) {
    map.value.removeLayer(pathState.polyline);
    pathState.polyline = null;
  }
  // Remove previous PQ polylines (ensure clean slate)
  for (const poly of pqPolylines) {
    map.value.removeLayer(poly);
  }
  pqPolylines = [];

  // Find nearest nodes to markers
  const sourceLatLng = sourceMarker.value.getLatLng();
  const destLatLng = destMarker.value.getLatLng();
  const sourceNode = findNearestNode(nodes, sourceLatLng.lat, sourceLatLng.lng);
  const destNode = findNearestNode(nodes, destLatLng.lat, destLatLng.lng);

  // Debug: Log nearest nodes and coordinates
  console.log('Source marker (lat, lng):', sourceLatLng.lat, sourceLatLng.lng);
  console.log('Destination marker (lat, lng):', destLatLng.lat, destLatLng.lng);
  console.log('Nearest source node:', sourceNode);
  console.log('Nearest destination node:', destNode);

  // Ensure nodes are found before proceeding with Dijkstra
  if (!sourceNode || !destNode) {
    alert('Could not find nearest graph node for one or both markers. Please try placing them closer to a road.');
    isCalculating.value = false;
    if (sourceMarker.value) sourceMarker.value.dragging.enable();
    if (destMarker.value) destMarker.value.dragging.enable();
    return;
  }

  // Create bounds to fit both markers
  const bounds = L.latLngBounds([
    sourceLatLng,
    destLatLng
  ]);
  bounds.pad(0.2);
  map.value.fitBounds(bounds, {
    padding: [50, 50],
    maxZoom: 16,
    animate: true,
    duration: 1
  });

  // Build adjacency list
  const adj = buildAdjacencyList(nodes, edges);

  // Debug: Check if adjacency list contains source/dest nodes and has edges
  if (!adj[sourceNode.id] || adj[sourceNode.id].length === 0 || !adj[destNode.id] || adj[destNode.id].length === 0) {
      console.warn('Source or Destination node not found in adjacency list or has no edges!', {sourceId: sourceNode.id, destId: destNode.id, adjSource: adj[sourceNode.id], adjDest: adj[destNode.id]});
      alert('Source or Destination node not properly connected in the graph (or has no edges). Please choose different points.');
      isCalculating.value = false;
      if (sourceMarker.value) sourceMarker.value.dragging.enable();
      if (destMarker.value) destMarker.value.dragging.enable();
      return;
  }

  // Run Dijkstra with PQ visualization
  const path = await dijkstraWithPQVisual(adj, pqPolylines, sourceNode.id, destNode.id, map, nodes, props.theme);

  // Animate the final path
  if (path.length > 1) {
     await animateFinalPath(map, path, nodes, pqPolylines, pathState, props.theme);
  } else {
    alert('No path found between the selected points or path is too short.');
  }

  // Calculation done
  setTimeout(() => {
    // Do not re-enable dragging after calculation
    isCalculating.value = false;
    showClearButton.value = true;
  }, 800);
};

// Add clear handler function
const handleClear = () => {
  // Remove path
  if (pathState.polyline) {
    map.value.removeLayer(pathState.polyline);
    pathState.polyline = null;
  }
  
  // Remove PQ polylines
  for (const poly of pqPolylines) {
    map.value.removeLayer(poly);
  }
  pqPolylines = [];
  
  // Remove markers
  if (sourceMarker.value) {
    map.value.removeLayer(sourceMarker.value);
    sourceMarker.value = null;
  }
  if (destMarker.value) {
    map.value.removeLayer(destMarker.value);
    destMarker.value = null;
  }
  
  showClearButton.value = false;
};

// Create custom marker icons
function createSourceIcon(theme) {
  return L.divIcon({
    className: 'source-marker',
    html: `<div class="marker-pin source ${theme}"></div>`,
    iconSize: [30, 42],
    iconAnchor: [15, 42]
  });
}

function createDestIcon(theme) {
  return L.divIcon({
    className: 'dest-marker',
    html: `<div class="marker-pin destination ${theme}"></div>`,
    iconSize: [30, 42],
    iconAnchor: [15, 42]
  });
}

onMounted(() => {
  
  loadGraph();

  // Determine center based on city
  let cityCenters = {
    mumbai: [19.0760, 72.8777],
    bangalore: [12.9716, 77.5946],
    chennai: [13.0827, 80.2707],
    ranchi: [23.3441, 85.3096],
    varanasi: [25.3176, 82.9739],
    delhi: [28.6139, 77.2090],
  };
  let center = cityCenters[props.city?.toLowerCase?.()] || [25.3176, 82.9739]; // Default: Varanasi

  map.value = L.map('map').setView(center, 14);
  setTileTheme(props.theme)
  applyTheme(props.theme)

  watch(() => props.theme, (newTheme) => {
    setTileTheme(newTheme)
    applyTheme(newTheme)
    // Update marker icons to match new theme
    if (sourceMarker.value) {
      sourceMarker.value.setIcon(createSourceIcon(newTheme));
    }
    if (destMarker.value) {
      destMarker.value.setIcon(createDestIcon(newTheme));
    }
  })


    // Create custom marker icons
  const sourceIcon = createSourceIcon(props.theme);
  const destIcon = createDestIcon(props.theme);
 
  // Add click handler to map
  map.value.on('click', (e) => {
    if (isCalculating.value) return; // Don't allow marker placement during calculation
    const { lat, lng } = e.latlng;
    if (!sourceMarker.value) {
      sourceMarker.value = L.marker([lat, lng], { 
        icon: createSourceIcon(props.theme),
        draggable: true
      }).addTo(map.value);
      sourceMarker.value.on('dragend', (e) => {
        console.log('Source moved to:', e.target.getLatLng());
      });
      console.log('Source set at:', lat, lng);
    } else if (!destMarker.value) {
      destMarker.value = L.marker([lat, lng], { 
        icon: createDestIcon(props.theme),
        draggable: true
      }).addTo(map.value);
      destMarker.value.on('dragend', (e) => {
        console.log('Destination moved to:', e.target.getLatLng());
      });
      console.log('Destination set at:', lat, lng);
    } else {
      map.value.removeLayer(sourceMarker.value);
      sourceMarker.value = L.marker([lat, lng], { 
        icon: createSourceIcon(props.theme),
        draggable: true
      }).addTo(map.value);
      sourceMarker.value.on('dragend', (e) => {
        console.log('Source moved to:', e.target.getLatLng());
      });
      console.log('Source updated to:', lat, lng);
    }
  });

  setTimeout(() => {
    map.value.invalidateSize();
  }, 200);
});
</script>


<!-- Styling -->
<style scoped>
.map-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  margin: auto;
  justify-content: center;
  align-items: center;
}

.map-container {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: box-shadow 0.3s, transform 0.3s;
}

#map {
  width: 100%;
  height: 100%;
  /* border-radius: 32px; */
  box-shadow: 0 2px 16px rgba(0,0,0,0.10);
  /* border: 4px solid #333; */
  box-sizing: border-box;
}

.calculate-btn-floating {
  position: absolute;
  top: 24px;
  right: 32px;
  z-index: 1000;
  width: 160px;
  height: 44px;
  background: #00f0ff;
  border: none;
  border-radius: 22px;
  color: #000;
  font-size: 17px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.5);
  opacity: 0.95;
}

.calculate-btn-floating:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.04);
  box-shadow: 0 0 30px rgba(0, 240, 255, 0.7);
  opacity: 1;
}

.calculate-btn-floating:disabled {
  background: #666;
  cursor: not-allowed;
  box-shadow: none;
  opacity: 0.7;
}

.clear-btn-floating {
  position: absolute;
  top: 24px;
  right: 32px;
  z-index: 1000;
  width: 160px;
  height: 44px;
  background: #ff3b3b;
  border: none;
  border-radius: 22px;
  color: #fff;
  font-size: 17px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 0 20px rgba(255, 59, 59, 0.5);
  opacity: 0.95;
}

.clear-btn-floating:hover {
  transform: translateY(-2px) scale(1.04);
  box-shadow: 0 0 30px rgba(255, 59, 59, 0.7);
  opacity: 1;
}

:deep(.marker-pin) {
  width: 30px;
  height: 30px;
  border-radius: 50% 50% 50% 0;
  position: relative;
  transform: rotate(-45deg);
  border: 2px solid #FFFFFF;
}

:deep(.marker-pin::after) {
  content: '';
  width: 14px;
  height: 14px;
  margin: 8px 0 0 8px;
  background: #FFFFFF;
  position: absolute;
  border-radius: 50%;
}

/* :deep(.marker-pin.source) {
  background: #00f0ff;
  box-shadow: 0 0 20px #00f0ff;
}

:deep(.marker-pin.destination) {
  background: #ff3b3b;
  box-shadow: 0 0 20px #ff3b3b;
} */

:deep(.marker-pin.source.light) {
  background: #0074D9;
  box-shadow: none;
  border: 2px solid #fff;
}

:deep(.marker-pin.destination.light) {
  background: #FF4136;
  box-shadow: none;
  border: 2px solid #fff;
}

:deep(.marker-pin.source.dark) {
  background: #00f0ff;
  box-shadow: 0 0 20px #00f0ff;
  border: 2px solid #fff;
}

:deep(.marker-pin.destination.dark) {
  background: #ff3b3b;
  box-shadow: 0 0 20px #ff3b3b;
  border: 2px solid #fff;
}

:deep(.source-marker), :deep(.dest-marker) {
  cursor: move;
}

.pq-blue-polyline {
  filter: drop-shadow(0 0 4px #00aaff);
}

.neon-path-polyline-final {
  filter: drop-shadow(0 0 8px #ffff00) 
          drop-shadow(0 0 16px #ffff00)
          drop-shadow(0 0 24px #ffff00)
          drop-shadow(0 0 32px #ffff00);
  stroke-linecap: round;
  stroke-linejoin: round;
}

.neon-path-tip {
  filter: drop-shadow(0 0 12px #ffffff) 
          drop-shadow(0 0 24px #ffffff)
          drop-shadow(0 0 36px #ffffff);
}

.plain-path-polyline-final {
  filter: none !important;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
