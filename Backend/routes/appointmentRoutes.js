const express = require("express");

const {
    addAppointment,
    getAppointments,
    getAppointmentById,
    updateAppointment,
    deleteAppointment,
    getRecentAppointments,
    getUpcomingAppointments
} =require("../controllers/appointmentController");

const protect =
    require("../middleware/authMiddleware");


const router = express.Router();


/* =========================================================
   APPOINTMENTS
========================================================= */


/* =========================================================
   GET ALL APPOINTMENTS
   GET /api/appointments
========================================================= */

router.get(
    "/",
    protect,
    getAppointments
);


/* =========================================================
   GET RECENT APPOINTMENTS
   GET /api/appointments/recent
========================================================= */

router.get(
    "/recent",
    protect,
    getRecentAppointments
);


/* =========================================================
   GET UPCOMING APPOINTMENTS
   GET /api/appointments/upcoming
========================================================= */

router.get(
    "/upcoming",
    protect,
    getUpcomingAppointments
);


/* =========================================================
   ADD APPOINTMENT
   POST /api/appointments
========================================================= */

router.post(
    "/",
    protect,
    addAppointment
);


/* =========================================================
   GET ONE APPOINTMENT
   GET /api/appointments/:id
========================================================= */

router.get(
    "/:id",
    protect,
    getAppointmentById
);


/* =========================================================
   UPDATE APPOINTMENT
   PATCH /api/appointments/:id
========================================================= */

router.patch(
    "/:id",
    protect,
    updateAppointment
);


/* =========================================================
   DELETE / CANCEL APPOINTMENT
   DELETE /api/appointments/:id
========================================================= */

router.delete(
    "/:id",
    protect,
    deleteAppointment
);


module.exports = router;