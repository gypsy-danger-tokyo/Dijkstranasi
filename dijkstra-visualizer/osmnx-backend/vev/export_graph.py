import osmnx as ox
import json
import os
import requests
import time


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


# if os.path.exists(CACHE_FILE):
#     with open(CACHE_FILE, "r") as f:
#         geocode_cache = json.load(f)
# else:
#     geocode_cache = {}


# def reverse_geocode(lat, lon):
#     key = f"{lat:.5f},{lon:.5f}"
#     if key in geocode_cache:
#         return geocode_cache[key]
    
#     url = "https://nominatim.openstreetmap.org/reverse"
#     params = {
#         'lat': lat,
#         'lon': lon,
#         'format': 'json',
#         'zoom': 18,
#         'addressdetails': 1,
#     }
#     headers = {
#         'User-Agent': 'dijkstra-visualizer/1.0 (karekarayoosh@gmail.com)'
#     }

#     try:
#         response = requests.get(url, params=params, headers=headers)
#         if response.status_code == 200:
#             data = response.json()
#             name = data.get("display_name", None)
#             geocode_cache[key] = name
#             time.sleep(0.75)  # Rate limit
#             return name
#     except Exception as e:
#         print(f"Error reverse-geocoding {lat}, {lon}: {e}")
    
#     return None

# print("Starting reverse geocoding for nodes...")
# for node in nodes:
#     name = reverse_geocode(node["lat"], node["lng"])
#     if name:
#         node["name"] = name

# print("Reverse geocoding complete.")

# with open(CACHE_FILE, "w") as f:
#     json.dump(geocode_cache, f, indent=2)

# with open(OUTPUT_FILE, "w") as f:
#     json.dump({"nodes": nodes, "edges": edges}, f, indent=2)

# print(f"✔ Done! Saved graph with names to {OUTPUT_FILE}")

# Get the path to src/assets directory
current_dir = os.path.dirname(os.path.abspath(__file__))
vue_assets_dir = os.path.join(current_dir, '..', '..', 'src', 'assets')

# Create assets directory if it doesn't exist
os.makedirs(vue_assets_dir, exist_ok=True)

# Save to JSON in the assets directory
output_path = os.path.join(vue_assets_dir, 'delhiname.json')
with open(output_path, "w") as f:
    json.dump({"nodes": nodes, "edges": edges}, f)

print(f"Graph exported to {output_path}")
