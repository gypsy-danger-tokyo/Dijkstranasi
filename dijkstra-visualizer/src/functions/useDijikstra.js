import { drawPQPolylines } from "./mapDraw";
import reconstructPath from "./reconstructPath";

async function dijkstraWithPQVisual(adj, pqPolylines, startId, endId, map, nodes) {
  const dist = {};
  const prev = {};
  const visited = new Set();
  let pq = [];
  let step = 0;

  // // Clear any existing PQ polylines at the start of a new calculation
  for (const poly of pqPolylines) {
    map.value.removeLayer(poly);
  }
  pqPolylines.length = 0;

  for (const nodeId in adj) {
    dist[nodeId] = Infinity;
    prev[nodeId] = null;
  }
  dist[startId] = 0;
  pq.push({ node: startId, dist: 0 });

  while (pq.length > 0) {
    // Draw PQ polylines every 10th step only, and only if pq is not empty
    if (step % 50=== 0 && pq.length > 0) { 
      drawPQPolylines(map, pqPolylines, nodes, pq, prev, startId);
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

export default dijkstraWithPQVisual