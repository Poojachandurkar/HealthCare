const express = require("express");

const router = express.Router();

const {
    createReceptionist,
    getReceptionists,
    getReceptionistById,
    updateReceptionist,
    deleteReceptionist
} = require("../controllers/receptionistController");


// GET all receptionists
router.get("/", getReceptionists);


// GET one receptionist
router.get("/:id", getReceptionistById);


// ADD receptionist
router.post("/", createReceptionist);


// UPDATE receptionist
router.put("/:id", updateReceptionist);


// DELETE receptionist
router.delete("/:id", deleteReceptionist);


module.exports = router;