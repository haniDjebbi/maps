const API_KEY = "IMJzRJgSHtERrczEVznX"; // 🔑 replace with your real key

// Initialize map
const map = new maplibregl.Map({
  container: "map",
  style: `https://api.maptiler.com/maps/streets/style.json?key=${API_KEY}`,
  center: [0, 0],
  zoom: 2
});

map.addControl(new maplibregl.NavigationControl());

let marker = null;
const input = document.getElementById("search");

// 1️⃣ Search field Enter → geocode + pin
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault(); // stop form submit
    const query = input.value.trim();
    if (query) {
      searchPlace(query);
    }
  }
});

// 2️⃣ Form submit → just print the location
document.getElementById("location-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const value = input.value.trim();
  console.log("Form submitted with location:", value);
  alert("Form submitted with location: " + value);
});

// 3️⃣ Click on map → pin + reverse geocode
map.on("click", async (e) => {
  const { lng, lat } = e.lngLat;

  // Remove old marker
  if (marker) marker.remove();

  // Add new marker
  marker = new maplibregl.Marker().setLngLat([lng, lat]).addTo(map);

  // Reverse geocode
  const url = `https://api.maptiler.com/geocoding/${lng},${lat}.json?key=${API_KEY}`;
  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.features.length > 0) {
      const placeName = data.features[0].place_name;
      input.value = placeName; // update text field
    } else {
      input.value = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  } catch (err) {
    console.error("Error with reverse geocoding:", err);
    input.value = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
});

// 🔎 Forward geocoding
async function searchPlace(query) {
  const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${API_KEY}`;
  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.features.length > 0) {
      const place = data.features[0];
      const [lng, lat] = place.geometry.coordinates;

      // Remove old marker
      if (marker) marker.remove();

      // Add new marker
      marker = new maplibregl.Marker().setLngLat([lng, lat]).addTo(map);

      // Fly to location
      map.flyTo({ center: [lng, lat], zoom: 12 });
    } else {
      alert("Place not found. Try another search.");
    }
  } catch (err) {
    console.error("Error fetching geocoding data:", err);
    alert("Something went wrong. Please try again.");
  }
}
