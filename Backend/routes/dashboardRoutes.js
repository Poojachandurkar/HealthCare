const express = require("express");

const {
    getDashboardStats,
    getRecentAppointments,
    getUpcomingAppointments
} = require("../controllers/dashboardController");

const protect =
    require("../middleware/authMiddleware");


const router = express.Router();


/* =========================================================
   DASHBOARD STATISTICS
========================================================= */

router.get(
    "/stats",
    protect,
    getDashboardStats
);


/* =========================================================
   RECENT APPOINTMENTS
========================================================= */

router.get(
    "/appointments/recent",
    protect,
    getRecentAppointments
);


/* =========================================================
   UPCOMING APPOINTMENTS
========================================================= */

router.get(
    "/appointments/upcoming",
    protect,
    getUpcomingAppointments
);


module.exports = router;