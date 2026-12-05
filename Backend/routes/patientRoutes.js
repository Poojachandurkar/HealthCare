const express = require("express");

const {
    addPatient,
    getPatients,
    getPatientById,
    deletePatient
} = require("../controllers/patientController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


// =========================================================
// GET ALL PATIENTS
// GET /api/patients
// =========================================================

router.get(
    "/",
    protect,
    getPatients
);


// =========================================================
// ADD PATIENT
// POST /api/patients
// =========================================================

router.post(
    "/",
    protect,
    addPatient
);


// =========================================================
// GET SINGLE PATIENT
// GET /api/patients/:id
// =========================================================

router.get(
    "/:id",
    protect,
    getPatientById
);


// =========================================================
// DELETE PATIENT
// DELETE /api/patients/:id
// =========================================================

router.delete(
    "/:id",
    protect,
    deletePatient
);


module.exports = router;
