/**
 * Global Weather Search - OpenCage Geocoding Demo
 * Implements autocomplete for cities, towns, and villages worldwide.
 */

const input = document.getElementById("location-input");
const apiKeyInput = document.getElementById("api-key-input");
const dropdown = document.getElementById("dropdown");
const weatherResult = document.getElementById("weather-result");

let debounceTimer;

// 1. Debounce function to limit API calls
function debounce(func, delay) {
  return (...args) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => func.apply(this, args), delay);
  };
}

// 2. Fetch locations from OpenCage Geocoding API
async function fetchLocations(query) {
  const OPENCAGE_KEY = apiKeyInput.value.trim();
  if (!OPENCAGE_KEY) {
    alert("Please enter your OpenCage API Key first!");
    return;
  }

  if (query.length < 2) {
    hideDropdown();
    return;
  }

  try {
    const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(query)}&key=${OPENCAGE_KEY}&limit=5&no_annotations=1&language=en`;

    const response = await fetch(url);
    if (!response.ok) throw new Error("Network response was not ok");

    const data = await response.json();
    renderSuggestions(data.results);
  } catch (error) {
    console.error("Error fetching locations:", error);
    renderError();
  }
}

// 3. Render suggestions in the dropdown
function renderSuggestions(results) {
  dropdown.innerHTML = "";

  if (results.length === 0) {
    dropdown.innerHTML = '<div class="no-results">No results found</div>';
  } else {
    results.forEach((result) => {
      const div = document.createElement("div");
      div.className = "suggestion-item";
      div.textContent = result.formatted;
      div.onclick = () => handleSelect(result);
      dropdown.appendChild(div);
    });
  }
  showDropdown();
}

async function handleSelect(location) {
  input.value = location.formatted;
  hideDropdown();

  // In a real app, you would use these coordinates to fetch weather
  const { lat, lng } = location.geometry;
  console.log(`Selected: ${location.formatted} at ${lat}, ${lng}`);

  // Placeholder for weather integration
  weatherResult.classList.remove("hidden");
  document.getElementById("location-name").textContent = location.formatted;
  document.getElementById("temperature").textContent =
    "Coordinates: " + lat.toFixed(4) + ", " + lng.toFixed(4);
  document.getElementById("description").textContent =
    "Ready to fetch weather data";
}

function showDropdown() {
  dropdown.classList.remove("hidden");
}
function hideDropdown() {
  dropdown.classList.add("hidden");
}

function renderError() {
  dropdown.innerHTML = '<div class="error">Error fetching suggestions</div>';
  showDropdown();
}

// Event Listeners
input.addEventListener("input", (e) => {
  debounce(() => fetchLocations(e.target.value), 300)();
});

// Close dropdown on click outside
document.addEventListener("click", (e) => {
  if (!input.contains(e.target) && !dropdown.contains(e.target)) {
    hideDropdown();
  }
});
