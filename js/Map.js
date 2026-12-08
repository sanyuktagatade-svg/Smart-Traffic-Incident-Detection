
// SMART TRAFFIC AND ROAD INCIDENT DETECTION SYSTEM
// Interactive Karnataka Traffic Map

let auroraMap;
let selectedMarker = null;
let trafficMarkers = [];

const karnatakaCenter = [15.3173, 75.7139];

// Demonstration traffic locations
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

// Traffic indicator colors
function getTrafficColor(level) {
    switch (level) {
        case "High":
            return "#e53935";

        case "Moderate":
            return "#ff9800";

        case "Low":
            return "#2eaf55";

        default:
            return "#1769aa";
    }
}

// Initialize map
function initializeTrafficMap() {

    const mapElement = document.getElementById("map");

    if (!mapElement) {
        console.error("Map element not found.");
        return;
    }

    if (typeof L === "undefined") {
        console.error("Leaflet library is not loaded.");
        return;
    }

    if (auroraMap) {
        auroraMap.remove();
        auroraMap = null;
    }

    auroraMap = L.map("map").setView(
        karnatakaCenter,
        7
    );

    // OpenStreetMap layer
    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19
        }
    ).addTo(auroraMap);

    // Add demonstration traffic markers
    addTrafficMarkers();

    // Select location by clicking the map
    auroraMap.on("click", function (event) {

        const latitude = event.latlng.lat;
        const longitude = event.latlng.lng;

        const locationName =
            `Selected Location (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`;

        if (selectedMarker) {
            auroraMap.removeLayer(selectedMarker);
        }

        selectedMarker = L.marker([
            latitude,
            longitude
        ]).addTo(auroraMap);

        selectedMarker.bindPopup(
            `<b>Selected Incident Location</b><br>
            Latitude: ${latitude.toFixed(5)}<br>
            Longitude: ${longitude.toFixed(5)}`
        ).openPopup();

        const locationInput =
            document.getElementById("location");

        if (locationInput) {
            locationInput.value = locationName;
        }

        console.log("Selected coordinates:", {
            latitude,
            longitude
        });
    });

    setTimeout(() => {
        auroraMap.invalidateSize();
    }, 300);

    console.log("Karnataka traffic map initialized.");
}

// Add traffic markers
function addTrafficMarkers() {

    trafficLocations.forEach((place) => {

        const marker = L.circleMarker(
            place.coordinates,
            {
                radius: 10,
                fillColor: getTrafficColor(place.level),
                color: "#ffffff",
                weight: 2,
                opacity: 1,
                fillOpacity: 0.9
            }
        ).addTo(auroraMap);

        marker.bindPopup(`
            <div style="min-width:160px">
                <h3>${place.name}</h3>
                <p>
                    Traffic Level:
                    <b style="color:${getTrafficColor(place.level)}">
                        ${place.level}
                    </b>
                </p>
                <p>Estimated Vehicles: ${place.vehicles}</p>
                <p><small>Demonstration data</small></p>
                <button
                    onclick="selectTrafficLocation('${place.name}')">
                    Select Location
                </button>
            </div>
        `);

        trafficMarkers.push(marker);
    });
}

// Select a city from a traffic marker
function selectTrafficLocation(city) {

    const place = trafficLocations.find(
        item => item.name === city
    );

    if (!place || !auroraMap) return;

    auroraMap.setView(place.coordinates, 12);

    const locationInput =
        document.getElementById("location");

    if (locationInput) {
        locationInput.value = place.name;
    }
}

// Refresh map size
function refreshTrafficMap() {
    if (auroraMap) {
        auroraMap.invalidateSize();
    }
}

// Start map after page loads
document.addEventListener("DOMContentLoaded", function () {
    initializeTrafficMap();
});
          
