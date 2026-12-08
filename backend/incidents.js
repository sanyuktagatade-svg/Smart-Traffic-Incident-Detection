
const express = require("express");

module.exports = (db) => {
    const router = express.Router();

    // Get all incidents
    router.get("/", async (req, res) => {
        try {
            const result = await db.query(
                "SELECT * FROM incidents ORDER BY created_at DESC"
            );

            res.json(result.rows);
        } catch (error) {
            console.error(error.message);
            res.status(500).json({
                error: "Failed to fetch incidents"
            });
        }
    });

    // Report a new incident
    router.post("/", async (req, res) => {
        const {
            location,
            incident_type,
            description,
            latitude,
            longitude
        } = req.body;

        const allowedTypes = [
            "Accident",
            "Traffic Jam",
            "Road Damage",
            "Other"
        ];

        const severityMap = {
            "Accident": "Critical",
            "Traffic Jam": "Medium",
            "Road Damage": "High",
            "Other": "Low"
        };

        if (!location || !incident_type) {
            return res.status(400).json({
                error: "Location and incident type are required"
            });
        }

        if (!allowedTypes.includes(incident_type)) {
            return res.status(400).json({
                error: "Invalid incident type"
            });
        }

        const validCoordinate = (value, min, max) =>
            value === undefined ||
            value === null ||
            (value !== "" && Number.isFinite(Number(value)) &&
             Number(value) >= min && Number(value) <= max);

        if (
            !validCoordinate(latitude, -90, 90) ||
            !validCoordinate(longitude, -180, 180)
        ) {
            return res.status(400).json({
                error: "Invalid latitude or longitude"
            });
        }

        const client = await db.connect();

        try {
            await client.query("BEGIN");

            const result = await client.query(
                `INSERT INTO incidents
                (location, latitude, longitude, incident_type,
                 description, severity, status)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                RETURNING *`,
                [
                    location,
                    latitude || null,
                    longitude || null,
                    incident_type,
                    description || "",
                    severityMap[incident_type],
                    "Pending"
                ]
            );

            const incident = result.rows[0];

            if (incident_type === "Accident") {
                await client.query(
                    `INSERT INTO emergency_alerts
                    (incident_id, alert_message)
                    VALUES ($1, $2)`,
                    [
                        incident.id,
                        `Accident reported at ${location}`
                    ]
                );
            }

            await client.query("COMMIT");

            res.status(201).json({
                message: "Incident reported successfully",
                incident
            });

        } catch (error) {
            await client.query("ROLLBACK");
            console.error(error.message);

            res.status(500).json({
                error: "Failed to report incident"
            });
        } finally {
            client.release();
        }
    });

    // Update incident status
    router.patch("/:id/status", async (req, res) => {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Resolved"
        ];

        if (!/^\d+$/.test(id) || !allowedStatuses.includes(status)) {
            return res.status(400).json({
                error: "Invalid incident ID or status"
            });
        }

        try {
            const result = await db.query(
                `UPDATE incidents
                 SET status = $1
                 WHERE id = $2
                 RETURNING *`,
                [status, id]
            );

            if (result.rowCount === 0) {
                return res.status(404).json({
                    error: "Incident not found"
                });
            }

            res.json({
                message: "Incident status updated",
                incident: result.rows[0]
            });

        } catch (error) {
            console.error(error.message);

            res.status(500).json({
                error: "Failed to update incident"
            });
        }
    });

    // Delete incident
    router.delete("/:id", async (req, res) => {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                error: "Invalid incident ID"
            });
        }

        try {
            const result = await db.query(
                "DELETE FROM incidents WHERE id = $1 RETURNING id",
                [id]
            );

            if (result.rowCount === 0) {
                return res.status(404).json({
                    error: "Incident not found"
                });
            }

            res.json({
                message: "Incident deleted successfully"
            });

        } catch (error) {
            console.error(error.message);

            res.status(500).json({
                error: "Failed to delete incident"
            });
        }
    });

    return router;
};
            
