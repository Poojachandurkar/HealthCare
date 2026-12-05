const express = require("express");

const {
    addMedicalRecord,
    getMedicalRecords,
    getMedicalRecordById,
    getPatientMedicalRecords,
    updateMedicalRecord,
    deleteMedicalRecord
} = require("../controllers/medicalController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


/* =========================================================
   MEDICAL RECORD ROUTES
========================================================= */


/* ---------------------------------------------
   ADD MEDICAL RECORD
   POST /api/medical-records
--------------------------------------------- */

router.post(
    "/",
    protect,
    addMedicalRecord
);


/* ---------------------------------------------
   GET ALL MEDICAL RECORDS
   GET /api/medical-records
--------------------------------------------- */

router.get(
    "/",
    protect,
    getMedicalRecords
);


/* ---------------------------------------------
   GET PATIENT MEDICAL RECORDS
   GET /api/medical-records/patient/:patientId
--------------------------------------------- */

router.get(
    "/patient/:patientId",
    protect,
    getPatientMedicalRecords
);


/* ---------------------------------------------
   GET SINGLE MEDICAL RECORD
   GET /api/medical-records/:id
--------------------------------------------- */

router.get(
    "/:id",
    protect,
    getMedicalRecordById
);


/* ---------------------------------------------
   UPDATE MEDICAL RECORD
   PUT /api/medical-records/:id
--------------------------------------------- */

router.put(
    "/:id",
    protect,
    updateMedicalRecord
);


/* ---------------------------------------------
   DELETE MEDICAL RECORD
   DELETE /api/medical-records/:id
--------------------------------------------- */

router.delete(
    "/:id",
    protect,
    deleteMedicalRecord
);


/* =========================================================
   EXPORT
========================================================= */

module.exports = router;