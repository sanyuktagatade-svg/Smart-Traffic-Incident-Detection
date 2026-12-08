
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const db = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
});

// Test database connection
db.query("SELECT NOW()")
    .then(() => {
        console.log("Neon PostgreSQL connected successfully");
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
    });

// Home route
app.get("/", (req, res) => {
    res.json({
        project: "Smart Traffic and Road Incident Detection System",
        status: "Running"
    });
});

// Database health check
app.get("/api/health", async (req, res) => {
    try {
        const result = await db.query("SELECT NOW()");

        res.json({
            status: "OK",
            server: "Connected",
            database: "Connected",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error(error.message);

        res.status(503).json({
            status: "Error",
            database: "Disconnected"
        });
    }
});

// Incident API
const incidentRoutes = require("./routes/incidents");
app.use("/api/incidents", incidentRoutes(db));

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Smart Traffic API running on port ${PORT}`);
});
