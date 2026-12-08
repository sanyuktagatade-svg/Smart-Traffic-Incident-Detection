
const API_BASE_URL =
    "https://smart-traffic-incident-detection-3.onrender.com";

// Load incidents from the backend
async function loadIncidents() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/incidents`
        );

        if (!response.ok) {
            throw new Error("Could not load incidents");
        }

        const incidents = await response.json();

        displayIncidents(incidents);
        updateDashboard(incidents);

    } catch (error) {
        console.error("Incident loading error:", error);
    }
}

// Display incidents on the website
function displayIncidents(incidents) {
    const incidentList =
        document.getElementById("incidentList");

    if (!incidentList) return;

    incidentList.innerHTML = "";

    if (incidents.length === 0) {
        incidentList.innerHTML =
            "<p>No incidents reported yet.</p>";
        return;
    }

    incidents.forEach((incident) => {
        const item = document.createElement("div");
        item.className = "incident-card";

        const heading = document.createElement("h3");
        heading.textContent = incident.incident_type;

        const location = document.createElement("p");
        location.textContent = "Location: " + incident.location;

        const description = document.createElement("p");
        description.textContent =
            "Description: " + (incident.description || "Not provided");

        const severity = document.createElement("p");
        severity.textContent = "Severity: " + incident.severity;

        const status = document.createElement("p");
        status.textContent = "Status: " + incident.status;

        item.append(heading, location, description, severity, status);
        incidentList.appendChild(item);
    });
}

// Update dashboard counters
function updateDashboard(incidents) {
    const incidentCount =
        document.getElementById("incidentCount");

    const alertCount =
        document.getElementById("alertCount");

    if (incidentCount) {
        incidentCount.textContent = incidents.length;
    }

    if (alertCount) {
        alertCount.textContent = incidents.filter(
            incident => incident.incident_type === "Accident"
        ).length;
    }
}

// Submit a new incident
async function reportIncident(event) {
    event.preventDefault();

    const form = event.target;

    const locationInput =
        form.querySelector('[name="location"]') ||
        document.getElementById("location");

    const typeInput =
        form.querySelector('[name="incident_type"]') ||
        document.getElementById("incidentType");

    const descriptionInput =
        form.querySelector('[name="description"]') ||
        document.getElementById("description");

    if (!locationInput || !typeInput) {
        alert("Please check the incident form field IDs.");
        return;
    }

    const incidentData = {
        location: locationInput.value.trim(),
        incident_type: typeInput.value,
        description: descriptionInput
            ? descriptionInput.value.trim()
            : ""
    };

    if (!incidentData.location || !incidentData.incident_type) {
        alert("Please enter the location and incident type.");
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/incidents`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(incidentData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Failed to report incident"
            );
        }

        alert("Incident reported successfully!");

        form.reset();
        await loadIncidents();

    } catch (error) {
        console.error("Incident reporting error:", error);
        alert(error.message);
    }
}

// Connect the incident form
document.addEventListener("DOMContentLoaded", () => {
    const form =
        document.getElementById("incidentForm");

    if (form) {
        form.addEventListener("submit", reportIncident);
    }

    loadIncidents();
});
          
