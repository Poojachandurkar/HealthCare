const express = require("express");

const {
    addDoctor,
    getDoctors,
    getDoctorById,
    deleteDoctor
} = require("../controllers/doctorController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


// =========================================================
// GET ALL DOCTORS
// GET /api/doctors
// =========================================================

router.get(
    "/",
    protect,
    getDoctors
);


// =========================================================
// ADD DOCTOR
// POST /api/doctors
// =========================================================

router.post(
    "/",
    protect,
    addDoctor
);


// =========================================================
// GET DOCTOR BY ID
// GET /api/doctors/:id
// =========================================================

router.get(
    "/:id",
    protect,
    getDoctorById
);


// =========================================================
// DELETE DOCTOR
// DELETE /api/doctors/:id
// =========================================================

router.delete(
    "/:id",
    protect,
    deleteDoctor
);


module.exports = router;
