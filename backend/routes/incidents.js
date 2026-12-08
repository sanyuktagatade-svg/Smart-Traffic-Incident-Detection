
// Incident Management API
// backend/routes/incidents.js

const express = require("express");

module.exports = function (db) {
    const router = express.Router();

    // GET: Retrieve all incidents
    router.get("/", async (req, res) => {
        try {
            const [rows] = await db.query(
                `SELECT * FROM incidents
                 ORDER BY created_at DESC`
            );

            res.json({
                success: true,
                incidents: rows
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Failed to retrieve incidents"
            });
        }
    });

    // POST: Submit a new incident
    router.post("/", async (req, res) => {
        try {
            const {
                location,
                incident_type,
                description,
                severity,
                latitude,
                longitude
            } = req.body;

            if (!location || !incident_type) {
                return res.status(400).json({
                    success: false,
                    message: "Location and incident type are required"
                });
            }

            const allowedTypes = [
                "Accident",
                "Traffic Jam",
                "Road Damage",
                "Other"
            ];

            if (!allowedTypes.includes(incident_type)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid incident type"
                });
            }

            const allowedSeverities = [
                "Low", "Medium", "High", "Critical"
            ];

            const finalSeverity =
                severity || (
                    incident_type === "Accident" ? "Critical" :
                    incident_type === "Road Damage" ? "High" :
                    incident_type === "Traffic Jam" ? "Medium" : "Low"
                );

            if (!allowedSeverities.includes(finalSeverity)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid severity"
                });
            }

            const lat = latitude == null ? null : Number(latitude);
            const lng = longitude == null ? null : Number(longitude);

            if (
                (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) ||
                (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid coordinates"
                });
            }

            const [result] = await db.query(
                `INSERT INTO incidents
                (location, latitude, longitude, incident_type,
                 description, severity)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    location,
                    lat,
                    lng,
                    incident_type,
                    description || "",
                    finalSeverity
                ]
            );

            // Create an alert for accident reports
            if (incident_type === "Accident") {
                await db.query(
                    `INSERT INTO emergency_alerts
                    (incident_id, alert_message)
                    VALUES (?, ?)`,
                    [
                        result.insertId,
                        "Road accident reported at " + location
                    ]
                );
            }

            res.status(201).json({
                success: true,
                message: "Incident reported successfully",
                incidentId: result.insertId
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Failed to submit incident"
            });
        }
    });

    // PATCH: Update incident status
    router.patch("/:id/status", async (req, res) => {
        try {
            const { status } = req.body;
            const id = Number(req.params.id);

            const allowedStatuses = [
                "Pending", "In Progress", "Resolved"
            ];

            if (!Number.isInteger(id) || id <= 0 ||
                !allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid incident ID or status"
                });
            }

            const [result] = await db.query(
                "UPDATE incidents SET status = ? WHERE id = ?",
                [status, id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Incident not found"
                });
            }

            res.json({
                success: true,
                message: "Incident status updated"
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Failed to update incident"
            });
        }
    });

    // DELETE: Remove an incident
    router.delete("/:id", async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid incident ID"
                });
            }

            const [result] = await db.query(
                "DELETE FROM incidents WHERE id = ?",
                [id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Incident not found"
                });
            }

            res.json({
                success: true,
                message: "Incident deleted successfully"
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Failed to delete incident"
            });
        }
    });

    return router;
};
      
