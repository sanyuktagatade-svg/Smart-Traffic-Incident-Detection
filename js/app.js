const API_BASE_URL =
    "https://smart-traffic-incident-detection-3.onrender.com";

async function loadIncidents() {
    const incidentList = document.getElementById("incidentList");

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/incidents`
        );

        if (!response.ok) {
            throw new Error("Failed to load incidents");
        }

        const incidents = await response.json();

        if (incidentList) {
            incidentList.innerHTML = "";

            if (incidents.length === 0) {
                incidentList.textContent = "No incidents reported yet.";
            }

            incidents.forEach(incident => {
                const card = document.createElement("div");
                card.className = "incident-card";

                const title = document.createElement("h3");
                title.textContent = incident.incident_type;

                const location = document.createElement("p");
                location.textContent = "Location: " + incident.location;

                const severity = document.createElement("p");
                severity.textContent = "Severity: " + incident.severity;

                const status = document.createElement("p");
                status.textContent = "Status: " + incident.status;

                const description = document.createElement("p");
                description.textContent =
                    "Description: " + (incident.description || "None");

                card.append(
                    title,
                    location,
                    description,
                    severity,
                    status
                );

                incidentList.appendChild(card);
            });
        }

        updateDashboard(incidents);

    } catch (error) {
        console.error("Loading error:", error);

        if (incidentList) {
            incidentList.textContent =
                "Unable to load incidents. Please try again.";
        }
    }
}

function updateDashboard(incidents) {
    const count = document.getElementById("incidentCount");
    const alerts = document.getElementById("alertCount");

    if (count) {
        count.textContent = incidents.length;
    }

    if (alerts) {
        alerts.textContent = incidents.filter(
            incident => incident.incident_type === "Accident"
        ).length;
    }
}

async function reportIncident(event) {
    event.preventDefault();

    const form = event.target;

    const location = document.getElementById("location").value.trim();
    const incidentType =
        document.getElementById("incidentType").value;
    const description =
        document.getElementById("description").value.trim();

    if (!location || !incidentType) {
        alert("Please enter location and incident type.");
        return;
    }

    const coordinates = window.selectedIncidentCoordinates || {};

    const incidentData = {
        location: location,
        incident_type: incidentType,
        description: description,
        latitude: coordinates.latitude ?? null,
        longitude: coordinates.longitude ?? null
    };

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
            throw new Error(result.error || "Incident submission failed");
        }

        alert("Incident successfully saved to the database!");

        form.reset();

        window.selectedIncidentCoordinates = null;

        await loadIncidents();

    } catch (error) {
        console.error("Submission error:", error);
        alert(error.message);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("incidentForm");

    if (form) {
        form.addEventListener("submit", reportIncident);
    }

    loadIncidents();
});
