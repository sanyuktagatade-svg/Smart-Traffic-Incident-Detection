
const INCIDENT_API =
    "https://smart-traffic-incident-detection-3.onrender.com/api/incidents";

// Load all incidents
async function loadIncidentManagement() {
    const tableBody = document.getElementById("incidentTableBody");

    if (!tableBody) return;

    tableBody.innerHTML =
        '<tr><td colspan="7">Loading incidents...</td></tr>';

    try {
        const response = await fetch(INCIDENT_API);

        if (!response.ok) {
            throw new Error("Unable to load incidents");
        }

        const incidents = await response.json();

        tableBody.innerHTML = "";

        if (incidents.length === 0) {
            tableBody.innerHTML =
                '<tr><td colspan="7">No incidents found.</td></tr>';
            return;
        }

        incidents.forEach((incident) => {
            const row = document.createElement("tr");

            const values = [
                incident.id,
                incident.location,
                incident.incident_type,
                incident.severity,
                incident.status,
                new Date(incident.created_at).toLocaleString()
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            // Status dropdown
            const statusCell = document.createElement("td");
            const statusSelect = document.createElement("select");

            ["Pending", "In Progress", "Resolved"].forEach((status) => {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;
                statusSelect.appendChild(option);
            });

            statusSelect.value = incident.status;

            statusSelect.addEventListener("change", () => {
                updateIncidentStatus(incident.id, statusSelect.value);
            });

            statusCell.appendChild(statusSelect);
            row.appendChild(statusCell);

            // Delete button
            const deleteCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                deleteIncident(incident.id);
            });

            deleteCell.appendChild(deleteButton);
            row.appendChild(deleteCell);

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        tableBody.innerHTML =
            '<tr><td colspan="8">Error loading incidents.</td></tr>';
    }
}

// Update incident status
async function updateIncidentStatus(id, status) {
    try {
        const response = await fetch(
            `${INCIDENT_API}/${id}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status })
            }
        );

        if (!response.ok) {
            throw new Error("Failed to update status");
        }

        alert("Incident status updated successfully!");
        loadIncidentManagement();

    } catch (error) {
        alert(error.message);
    }
}

// Delete incident
async function deleteIncident(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this incident?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${INCIDENT_API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Failed to delete incident");
        }

        alert("Incident deleted successfully!");
        loadIncidentManagement();

    } catch (error) {
        alert(error.message);
    }
}

// Start when the page loads
document.addEventListener("DOMContentLoaded", () => {
    loadIncidentManagement();
});
