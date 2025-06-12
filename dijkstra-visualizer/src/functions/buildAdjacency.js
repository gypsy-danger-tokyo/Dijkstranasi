function buildAdjacencyList(nodes, edges) {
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

export default buildAdjacencyList