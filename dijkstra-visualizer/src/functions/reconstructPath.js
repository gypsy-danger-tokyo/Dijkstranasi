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

export default reconstructPath