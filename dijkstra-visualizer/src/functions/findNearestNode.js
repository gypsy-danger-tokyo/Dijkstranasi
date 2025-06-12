import haversine from "./haversine";

function findNearestNode(nodes, lat, lng) {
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

export default findNearestNode