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
import { onMounted, ref, computed, nextTick } from 'vue';
import 'leaflet/dist/leaflet.css';

const sourceMarker = ref(null);
const destMarker = ref(null);
const map = ref(null);
const isCalculating = ref(false);
const showClearButton = ref(false);

// Graph data
const graph = ref(null);
const nodes = ref([]);
const edges = ref([]);

// For path visualization
let pathPolyline = null;
let pqPolylines = [];

// Load graph.json
async function loadGraph() {
  const response = await fetch('/src/assets/graph.json');
  const data = await response.json();
  console.log('Loaded graph:', data);
  graph.value = data;
  nodes.value = data.nodes || [];
  edges.value = data.edges || [];
}

// Haversine distance between two lat/lng points
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;
  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Find nearest node to a given lat/lng
function findNearestNode(lat, lng) {
  let minDist = Infinity;
  let nearest = null;
  for (const node of nodes.value) {
    const dist = haversine(lat, lng, node.lat, node.lng);
    if (dist < minDist) {
      minDist = dist;
      nearest = node;
    }
  }
  return nearest;
}

// Build adjacency list from edges
function buildAdjacencyList() {
  const adj = {};
  for (const node of nodes.value) {
    adj[node.id] = [];
  }
  for (const edge of edges.value) {
    adj[edge.from].push({
      node: edge.to,
      weight: edge.weight
    });
    adj[edge.to].push({
      node: edge.from,
      weight: edge.weight
    });
  }
  return adj;
}

// Helper: Reconstruct path from a given node back to startId
function reconstructPath(prev, currentNodeId, startId) {
  const path = [];
  let u = currentNodeId;
  while (u !== null && u !== undefined && prev[u] !== undefined) {
    path.unshift(u);
    u = prev[u];
    if (u === startId) break; // Stop when startId is reached to prevent infinite loop
  }
  // Ensure the startId is at the beginning of the path if it's the root of this reconstruction
  if (u === startId && (path.length === 0 || path[0] !== startId)) {
      path.unshift(startId);
  } else if (u !== startId && startId !== currentNodeId) { // Path didn't fully trace back to startId, or current is not start
      // console.warn('Path reconstruction for node', currentNodeId, 'could not trace back to startId', startId);
      return []; // Return empty if path doesn't start from expected startId
  }
  return path;
}

// Helper: Draw blue PQ polylines
function drawPQPolylines(pq, prev, dijkstraStartId) {
  // Remove old PQ polylines only if we're starting a new calculation
  if (pqPolylines.length === 0) {
    for (const poly of pqPolylines) {
      map.value.removeLayer(poly);
    }
    pqPolylines = [];
  }
  // Sort PQ by distance and limit to 8 (very safe for performance)
  const pqLimited = [...pq].sort((a, b) => a.dist - b.dist).slice(0, 8);

  for (const item of pqLimited) {
    const path = reconstructPath(prev, item.node, dijkstraStartId);
    
    if (path.length > 1) {
      const latlngs = path.map(id => {
        const node = nodes.value.find(n => n.id === id);
        if (!node) {
            console.warn('Node not found for blue PQ path id:', id);
            return null;
        }
        return [node.lat, node.lng];
      }).filter(n => n !== null); // Filter out any nulls

      if (latlngs.length > 1) {
        try {
          const poly = L.polyline(latlngs, {
            color: '#00aaff',
            weight: 2.5,
            opacity: 0.7,
            className: 'pq-blue-polyline'
          }).addTo(map.value);
          pqPolylines.push(poly);
        } catch (e) {
          console.warn('Polyline drawing error (blue line):', e);
        }
      }
    }
  }
}

// Helper: Animate the final path in yellow (node by node)
async function animateFinalPath(path, dijkstraStartId, dijkstraEndId) {
  // Clear all blue PQ polylines only when starting to draw the final path
  for (const poly of pqPolylines) {
    map.value.removeLayer(poly);
  }
  pqPolylines = [];

  if (pathPolyline) {
    map.value.removeLayer(pathPolyline);
    pathPolyline = null;
  }

  const latlngs = path.map(id => {
    const node = nodes.value.find(n => n.id === id);
    if (!node) {
      console.warn('Node not found for final path id:', id);
      return null; // Handle missing nodes gracefully
    }
    return [node.lat, node.lng];
  }).filter(n => n !== null); // Filter out any nulls from missing nodes

  console.log('Final path node IDs for animation:', path); 
  console.log('Final path coordinates for yellow line animation:', latlngs);

  if (latlngs.length > 1) {
    let animatedLatLngs = [];
    for (let i = 0; i < latlngs.length; i++) {
      animatedLatLngs.push(latlngs[i]);
      if (pathPolyline) map.value.removeLayer(pathPolyline);
      
      // Create the main path
      pathPolyline = L.polyline(animatedLatLngs, {
        color: '#ffff00',
        weight: 4,
        opacity: 0.95,
        className: 'neon-path-polyline-final'
      }).addTo(map.value);

      // Add glowing tip if we have more than one point
      if (i > 0) {
        const tipLatLngs = [latlngs[i-1], latlngs[i]];
        const tipPolyline = L.polyline(tipLatLngs, {
          color: '#ffffff',
          weight: 6,
          opacity: 0.8,
          className: 'neon-path-tip'
        }).addTo(map.value);
        
        // Remove the tip after a short delay
        setTimeout(() => {
          map.value.removeLayer(tipPolyline);
        }, 69);
      }
      
      await new Promise(res => setTimeout(res, 69)); // Increased delay for slower animation
    }
  } else {
    console.warn('Final path has less than 2 valid coordinates for animation, not drawing.', latlngs);
    // Provide more specific alert if no path or invalid path
    if (path.length === 0) {
        alert('No path found between the selected points.');
    } else {
        alert('Path found but invalid coordinates for drawing animation.');
    }
  }
}

// Dijkstra's algorithm with PQ visualization
async function dijkstraWithPQVisual(adj, startId, endId) {
  const dist = {};
  const prev = {};
  const visited = new Set();
  let pq = [];
  let step = 0;

  // // Clear any existing PQ polylines at the start of a new calculation
  // for (const poly of pqPolylines) {
  //   map.value.removeLayer(poly);
  // }
  // pqPolylines = [];

  for (const nodeId in adj) {
    dist[nodeId] = Infinity;
    prev[nodeId] = null;
  }
  dist[startId] = 0;
  pq.push({ node: startId, dist: 0 });

  while (pq.length > 0) {
    // Draw PQ polylines every 10th step only, and only if pq is not empty
    if (step % 100 === 0 && pq.length > 0) { 
      drawPQPolylines(pq, prev, startId);
    }
    pq.sort((a, b) => a.dist - b.dist);
    const { node: u } = pq.shift();
    if (visited.has(u)) continue;
    visited.add(u);
    if (u === endId) break;
    for (const neighbor of adj[u]) {
      const alt = dist[u] + neighbor.weight;
      if (alt < dist[neighbor.node]) {
        dist[neighbor.node] = alt;
        prev[neighbor.node] = u;
        pq.push({ node: neighbor.node, dist: alt });
      }
    }
    step++;
    // Add minimal delay to prevent browser overload
    await new Promise(res => setTimeout(res, 0)); // Reduced from 1ms to 0.5ms
  }

  // Reconstruct final path (using the new helper function)
  const finalPath = reconstructPath(prev, endId, startId); // Use helper for final path

  console.log('Dijkstra path node IDs (after algorithm):', finalPath);

  // If the loop finished and endId was visited, it means a path was found
  if (visited.has(endId)) {
    return finalPath;
  } else {
    return []; // No path found
  }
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
  if (pathPolyline) {
    map.value.removeLayer(pathPolyline);
    pathPolyline = null;
  }
  // Remove previous PQ polylines (ensure clean slate)
  for (const poly of pqPolylines) {
    map.value.removeLayer(poly);
  }
  pqPolylines = [];

  // Find nearest nodes to markers
  const sourceLatLng = sourceMarker.value.getLatLng();
  const destLatLng = destMarker.value.getLatLng();
  const sourceNode = findNearestNode(sourceLatLng.lat, sourceLatLng.lng);
  const destNode = findNearestNode(destLatLng.lat, destLatLng.lng);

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
  const adj = buildAdjacencyList();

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
  const path = await dijkstraWithPQVisual(adj, sourceNode.id, destNode.id);

  // Animate the final path
  if (path.length > 1) {
    await animateFinalPath(path, sourceNode.id, destNode.id); 
  } else {
    alert('No path found between the selected points or path is too short.');
  }

  // Calculation done
  setTimeout(() => {
    if (sourceMarker.value) sourceMarker.value.dragging.enable();
    if (destMarker.value) destMarker.value.dragging.enable();
    isCalculating.value = false;
    showClearButton.value = true;
  }, 800);
};

// Add clear handler function
const handleClear = () => {
  // Remove path
  if (pathPolyline) {
    map.value.removeLayer(pathPolyline);
    pathPolyline = null;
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

onMounted(() => {
  loadGraph();
  map.value = L.map('map').setView([25.3176, 82.9739], 14);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map.value);

  // Create custom marker icons
  const sourceIcon = L.divIcon({
    className: 'source-marker',
    html: '<div class="marker-pin source"></div>',
    iconSize: [30, 42],
    iconAnchor: [15, 42]
  });

  const destIcon = L.divIcon({
    className: 'dest-marker',
    html: '<div class="marker-pin destination"></div>',
    iconSize: [30, 42],
    iconAnchor: [15, 42]
  });

  // Add click handler to map
  map.value.on('click', (e) => {
    if (isCalculating.value) return; // Don't allow marker placement during calculation
    const { lat, lng } = e.latlng;
    if (!sourceMarker.value) {
      sourceMarker.value = L.marker([lat, lng], { 
        icon: sourceIcon,
        draggable: true
      }).addTo(map.value);
      sourceMarker.value.on('dragend', (e) => {
        console.log('Source moved to:', e.target.getLatLng());
      });
      console.log('Source set at:', lat, lng);
    } else if (!destMarker.value) {
      destMarker.value = L.marker([lat, lng], { 
        icon: destIcon,
        draggable: true
      }).addTo(map.value);
      destMarker.value.on('dragend', (e) => {
        console.log('Destination moved to:', e.target.getLatLng());
      });
      console.log('Destination set at:', lat, lng);
    } else {
      map.value.removeLayer(sourceMarker.value);
      sourceMarker.value = L.marker([lat, lng], { 
        icon: sourceIcon,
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

<style scoped>
.map-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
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
  border-radius: 32px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.10);
  border: 4px solid #333;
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

:deep(.marker-pin.source) {
  background: #00f0ff;
  box-shadow: 0 0 20px #00f0ff;
}

:deep(.marker-pin.destination) {
  background: #ff3b3b;
  box-shadow: 0 0 20px #ff3b3b;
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
</style>
