import reconstructPath from "./reconstructPath";

export function drawPQPolylines(map, pqPolylines, nodes, pq, prev, dijkstraStartId) {
  // Remove old PQ polylines only if we're starting a new calculation
  if (pqPolylines.length === 0) {
    pqPolylines.length = 0;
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
export async function animateFinalPath(map, path, nodes, pqPolylines, pathState, theme) {
  // Clear all blue PQ polylines only when starting to draw the final path
  for (const poly of pqPolylines) {
    map.value.removeLayer(poly);
  }
  pqPolylines.length = 0;

  console.log(pathState.polyline)

  if (pathState.polyline) {
    map.value.removeLayer(pathState.polyline);
    pathState.polyline = null;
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

  // Set color based on theme
  const finalPathColor = theme === 'light' ? '#0074D9' : '#ffff00'; // blue for light, yellow for dark

  if (latlngs.length > 1) {
    let animatedLatLngs = [];
    for (let i = 0; i < latlngs.length; i++) {
      animatedLatLngs.push(latlngs[i]);
      if (pathState.polyline) map.value.removeLayer(pathState.polyline);
      
      // Create the main path
      pathState.polyline = L.polyline(animatedLatLngs, {
        color: finalPathColor,
        weight: 4,
        opacity: 0.95,
        className: theme === 'light' ? 'plain-path-polyline-final' : 'neon-path-polyline-final'
      }).addTo(map.value);

      // Add glowing tip if we have more than one point and theme is dark
      if (i > 0 && theme !== 'light') {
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
