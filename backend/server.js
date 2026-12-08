
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// Home API
app.get("/", (req, res) => {
    res.json({
        message: "Smart Traffic and Road Incident Detection API",
        status: "Running"
    });
});

// Health check API
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            status: "OK",
            server: "Connected",
            database: "Connected"
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(503).json({
            status: "Error",
            server: "Running",
            database: "Disconnected"
        });
    }
});

// Get all incidents
app.get("/api/incidents", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM incidents ORDER BY created_at DESC"
        );

        res.json(rows);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Unable to retrieve incidents"
        });
    }
});

// Server startup
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Smart Traffic API running on port ${PORT}`);
});
