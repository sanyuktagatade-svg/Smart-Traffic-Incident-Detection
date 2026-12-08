/* ==========================================
   SMART TRAFFIC AND ROAD INCIDENT DETECTION
   KARNATAKA INTERACTIVE TRAFFIC MAP
========================================== */

let trafficMap = null;
let selectedIncidentMarker = null;

window.selectedIncidentCoordinates = null;

// Karnataka map center
const KARNATAKA_CENTER = [15.3173, 75.7139];

// Demonstration traffic data
const trafficLocations = [
    {
        name: "Bengaluru",
        coordinates: [12.9716, 77.5946],
        level: "High",
        vehicles: 1200
    },
    {
        name: "Mysuru",
        coordinates: [12.2958, 76.6394],
        level: "Moderate",
        vehicles: 650
    },
    {
        name: "Belagavi",
        coordinates: [15.8497, 74.4977],
        level: "Low",
        vehicles: 300
    },
    {
        name: "Hubballi",
        coordinates: [15.3647, 75.1240],
        level: "High",
        vehicles: 850
    },
    {
        name: "Mangaluru",
        coordinates: [12.9141, 74.8560],
        level: "Moderate",
        vehicles: 550
    }
];

/* ==========================================
   TRAFFIC COLORS
========================================== */

function getTrafficColor(level) {
    const colors = {
        High: "#e53935",
        Moderate: "#ff9800",
        Low: "#2eaf55"
    };

    return colors[level] || "#1769aa";
}

/* ==========================================
   CREATE TRAFFIC MARKER ICON
========================================== */

function createTrafficIcon(level) {
    return L.divIcon({
        className: "traffic-marker",
        html: `
            <div style="
                width: 18px;
                height: 18px;
                background: ${getTrafficColor(level)};
                border: 3px solid white;
                border-radius: 50%;
                box-shadow: 0 2px 8px rgba(0,0,0,0.4);
            "></div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });
}

/* ==========================================
   INITIALIZE KARNATAKA MAP
========================================== */

function initializeTrafficMap() {

    const mapElement = document.getElementById("map");

    if (!mapElement) {
        console.error("Map container #map not found.");
        return;
    }

    if (typeof L === "undefined") {
        console.error("Leaflet library is missing.");
        mapElement.textContent = "Unable to load map. Please check your internet connection.";
        return;
    }

    // Prevent duplicate map initialization
    if (trafficMap) {
        trafficMap.remove();
        trafficMap = null;
    }

    trafficMap = L.map("map").setView(
        KARNATAKA_CENTER,
        7
    );

    // OpenStreetMap tiles
    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19
        }
    ).addTo(trafficMap);

    // Add city traffic markers
    addTrafficMarkers();

    // Map click event
    trafficMap.on("click", function (event) {

        const latitude = event.latlng.lat;
        const longitude = event.latlng.lng;

        selectIncidentLocation(
            latitude,
            longitude,
            "Selected Map Location"
        );
    });

    setTimeout(function () {
        trafficMap.invalidateSize();
    }, 300);

    console.log("Karnataka traffic map initialized.");
}

/* ==========================================
   ADD CITY TRAFFIC MARKERS
========================================== */

function addTrafficMarkers() {

    trafficLocations.forEach(function (place) {

        const marker = L.marker(
            place.coordinates,
            {
                icon: createTrafficIcon(place.level)
            }
        ).addTo(trafficMap);

        marker.bindPopup(`
            <div style="min-width:180px">
                <h3>${place.name}</h3>

                <p>
                    Traffic Level:
                    <strong style="color:${getTrafficColor(place.level)}">
                        ${place.level}
                    </strong>
                </p>

                <p>
                    Estimated Vehicles: ${place.vehicles}
                </p>

                <p>
                    <small>Demonstration data only</small>
                </p>

                <button
                    type="button"
                    class="select-city-button">
                    Select This City
                </button>
            </div>
        `);

        marker.on("popupopen", function (event) {

            const button = event.popup
                .getElement()
                .querySelector(".select-city-button");

            if (button) {
                button.addEventListener("click", function () {
                    selectTrafficLocation(place.name);
                });
            }
        });
    });
}

/* ==========================================
   SELECT A LOCATION ON THE MAP
========================================== */

function selectIncidentLocation(
    latitude,
    longitude,
    locationName
) {

    if (!trafficMap) return;

    // Save coordinates for app.js
    window.selectedIncidentCoordinates = {
        latitude: latitude,
        longitude: longitude
    };

    // Remove previous selection marker
    if (selectedIncidentMarker) {
        trafficMap.removeLayer(selectedIncidentMarker);
    }

    // Create new selected location marker
    selectedIncidentMarker = L.marker([
        latitude,
        longitude
    ]).addTo(trafficMap);

    selectedIncidentMarker.bindPopup(`
        <b>${locationName}</b>
        <br>
        Latitude: ${latitude.toFixed(6)}
        <br>
        Longitude: ${longitude.toFixed(6)}
    `).openPopup();

    // Automatically fill incident form
    const locationInput =
        document.getElementById("location");

    if (locationInput) {
        locationInput.value = locationName;
    }

    console.log("Selected incident location:", {
        location: locationName,
        latitude: latitude,
        longitude: longitude
    });
}

/* ==========================================
   SELECT A CITY
========================================== */

function selectTrafficLocation(cityName) {

    const place = trafficLocations.find(function (item) {
        return item.name === cityName;
    });

    if (!place || !trafficMap) return;

    trafficMap.setView(
        place.coordinates,
        12
    );

    selectIncidentLocation(
        place.coordinates[0],
        place.coordinates[1],
        place.name
    );
}

/* ==========================================
   CLEAR SELECTED LOCATION
========================================== */

function clearSelectedLocation() {

    if (selectedIncidentMarker && trafficMap) {
        trafficMap.removeLayer(selectedIncidentMarker);
    }

    selectedIncidentMarker = null;
    window.selectedIncidentCoordinates = null;
}

/* ==========================================
   REFRESH MAP
========================================== */

function refreshTrafficMap() {

    if (trafficMap) {
        trafficMap.invalidateSize();
        trafficMap.setView(KARNATAKA_CENTER, 7);
    }
}

/* ==========================================
   START MAP
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    initializeTrafficMap
);
