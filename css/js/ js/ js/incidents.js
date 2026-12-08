// Smart Traffic Incident Management

function getSeverity(type) {
    const severity = {
        "Accident": "Critical",
        "Traffic Jam": "Medium",
        "Road Damage": "High",
        "Other": "Low"
    };

    return severity[type] || "Low";
}

function getIncidentStatus() {
    return "Pending";
}

// Display incident management table
function displayIncidentManagement() {
    const container = document.getElementById("managementList");

    if (!container) return;

    container.innerHTML = "";

    if (incidents.length === 0) {
        container.textContent = "No incidents available.";
        return;
    }

    const table = document.createElement("table");
    table.className = "incident-table";

    const header = document.createElement("tr");

    ["Location", "Type", "Severity", "Status", "Action"]
        .forEach(text => {
            const th = document.createElement("th");
            th.textContent = text;
            header.appendChild(th);
        });

    table.appendChild(header);

    incidents.slice().reverse().forEach(incident => {
        const row = document.createElement("tr");

        const values = [
            incident.location,
            incident.type,
            incident.severity || getSeverity(incident.type),
            incident.status || getIncidentStatus()
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        const actionCell = document.createElement("td");

        const resolveButton = document.createElement("button");
        resolveButton.textContent = "Resolve";

        resolveButton.addEventListener("click", function () {
            incident.status = "Resolved";
            saveAndRefresh();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.style.background = "#dc2626";
        deleteButton.style.marginTop = "5px";

        deleteButton.addEventListener("click", function () {
            if (confirm("Delete this incident?")) {
                incidents = incidents.filter(
                    item => item.id !== incident.id
                );
                saveAndRefresh();
            }
        });

        actionCell.append(resolveButton, deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });

    container.appendChild(table);
}

// Save changes and refresh the interface
function saveAndRefresh() {
    localStorage.setItem(
        "trafficIncidents",
        JSON.stringify(incidents)
    );

    displayIncidentManagement();
    displayIncidents();
    updateDashboard();
}
