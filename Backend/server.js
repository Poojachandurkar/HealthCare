const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");


// Load .env
dotenv.config();


// Database
const connectDB = require("./config/db");


// Routes
const authRoutes = require("./routes/authRoutes");

const patientRoutes = require("./routes/patientRoutes");
const dashboardRoutes =
    require("./routes/dashboardRoutes");
const doctorRoutes =
    require("./routes/doctorRoutes");
const medicalRoutes = require("./routes/medicalRoutes");


const appointmentRoutes =
    require("./routes/appointmentRoutes");

    
// Connect MongoDB
connectDB();


// Create Express application
const app = express();


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(
    cors({
        origin: true,
        credentials: true
    })
);

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));


// ==========================================
// TEST API
// ==========================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CareConnect API is running."
    });
});


// ==========================================
// AUTH ROUTES
// ==========================================

app.use(
    "/api/auth",
    authRoutes
);

app.use(
    "/api/patients",
    patientRoutes
);

app.use(
    "/api/doctors",
    doctorRoutes
);

app.use(
    "/api/appointments",
    appointmentRoutes
);

app.use(
    "/api/dashboard",
    dashboardRoutes
);

app.use("/api/medical-records", medicalRoutes);

// ==========================================
// 404
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found."
    });
});


// ==========================================
// ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {

    console.error(error);

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});


// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log("");
    console.log("====================================");
    console.log(" CareConnect Backend");
    console.log("====================================");
    console.log(` Server: http://localhost:${PORT}`);
    console.log(` API:    http://localhost:${PORT}/api`);
    console.log("====================================");
    console.log("");

});
