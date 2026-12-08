
document.addEventListener("DOMContentLoaded", function () {

    // Initialize Karnataka map
    const map = L.map("map").setView([15.3173, 75.7139], 7);

    // Load OpenStreetMap
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    // Sample traffic locations for demonstration
    const locations = [
        {
            name: "Bengaluru",
            coordinates: [12.9716, 77.5946],
            status: "High Traffic",
            color: "red"
        },
        {
            name: "Mysuru",
            coordinates: [12.2958, 76.6394],
            status: "Moderate Traffic",
            color: "orange"
        },
        {
            name: "Belagavi",
            coordinates: [15.8497, 74.4977],
            status: "Low Traffic",
            color: "green"
        },
        {
            name: "Hubballi",
            coordinates: [15.3647, 75.1240],
            status: "Moderate Traffic",
            color: "orange"
        },
        {
            name: "Mangaluru",
            coordinates: [12.9141, 74.8560],
            status: "Low Traffic",
            color: "green"
        }
    ];

    locations.forEach(function (place) {
        L.circleMarker(place.coordinates, {
            radius: 9,
            color: place.color,
            fillColor: place.color,
            fillOpacity: 0.8
        })
        .addTo(map)
        .bindPopup(
            "<b>" + place.name + "</b><br>" + place.status
        );
    });

    // Allow users to select an incident location
    map.on("click", function (event) {

        const latitude = event.latlng.lat.toFixed(5);
        const longitude = event.latlng.lng.toFixed(5);

        const locationInput = document.getElementById("location");

        locationInput.value = latitude + ", " + longitude;

        L.marker(event.latlng)
            .addTo(map)
            .bindPopup("Selected Incident Location")
            .openPopup();
    });

});
