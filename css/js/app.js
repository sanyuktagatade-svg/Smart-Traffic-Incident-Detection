
// Smart Traffic and Road Incident Detection System

let incidents = JSON.parse(localStorage.getItem("trafficIncidents")) || [];

// Get HTML elements
const incidentForm = document.getElementById("incidentForm");
const incidentList = document.getElementById("incidentList");
const incidentCount = document.getElementById("incidentCount");
const alertCount = document.getElementById("alertCount");
const trafficStatus = document.getElementById("trafficStatus");

// Update dashboard
function updateDashboard() {
    incidentCount.textContent = incidents.length;

    const emergencies = incidents.filter(
        incident => incident.type === "Accident"
    );

    alertCount.textContent = emergencies.length;

    if (incidents.length >= 10) {
        trafficStatus.textContent = "High";
    } else if (incidents.length >= 5) {
        trafficStatus.textContent = "Moderate";
    } else {
        trafficStatus.textContent = "Low";
    }
}

// Display incidents
function displayIncidents() {
    incidentList.innerHTML = "";

    if (incidents.length === 0) {
        incidentList.innerHTML = "<p>No incidents reported yet.</p>";
        return;
    }

    incidents.slice().reverse().forEach(incident => {
        const item = document.createElement("div");
        item.className = "incident-item";

        const title = document.createElement("h3");
        title.textContent = incident.type;

        const location = document.createElement("p");
        location.textContent = "Location: " + incident.location;

        const description = document.createElement("p");
        description.textContent = "Details: " + incident.description;

        const date = document.createElement("small");
        date.textContent = "Reported: " + incident.date;

        item.append(title, location, description, date);

        if (incident.type === "Accident") {
            const alert = document.createElement("strong");
            alert.textContent = " 🚨 Emergency incident reported";
            alert.style.color = "#dc2626";
            item.appendChild(alert);
        }

        incidentList.appendChild(item);
    });
}

// Handle incident submission
incidentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const location = document.getElementById("location").value.trim();
    const type = document.getElementById("incidentType").value;
    const description = document.getElementById("description").value.trim();

    if (!location || !type || !description) {
        alert("Please fill in all fields.");
        return;
    }

    const newIncident = {
        id: Date.now(),
        location: location,
        type: type,
        description: description,
        date: new Date().toLocaleString()
    };

    incidents.push(newIncident);

    // Save reports in browser storage
    localStorage.setItem("trafficIncidents", JSON.stringify(incidents));

    // Update website
    displayIncidents();
    updateDashboard();

    if (type === "Accident") {
        alert("Emergency alert! A road accident has been reported.");
    } else {
        alert("Incident reported successfully!");
    }

    incidentForm.reset();
});

// Initial loading
displayIncidents();
updateDashboard();
