import osmnx as ox
import json
import os

# Set your center point (lat, lon) and radius in meters
center_point = (28.6139, 77.2090)  # Delhi, India
G = ox.graph_from_point(center_point, dist=5000, network_type='drive')

# Convert graph to node/edge lists
nodes = [
    {"id": int(n), "lat": float(data["y"]), "lng": float(data["x"])}
    for n, data in G.nodes(data=True)
]
edges = [
    {"from": int(u), "to": int(v), "weight": float(data["length"])}
    for u, v, data in G.edges(data=True)
]

# Get the path to src/assets directory
current_dir = os.path.dirname(os.path.abspath(__file__))
vue_assets_dir = os.path.join(current_dir, '..', '..', 'src', 'assets')

# Create assets directory if it doesn't exist
os.makedirs(vue_assets_dir, exist_ok=True)

# Save to JSON in the assets directory
output_path = os.path.join(vue_assets_dir, 'delhi.json')
with open(output_path, "w") as f:
    json.dump({"nodes": nodes, "edges": edges}, f)

print(f"Graph exported to {output_path}")
