const Receptionist = require("../models/Receptionist");
const bcrypt = require("bcryptjs");


// =========================================================
// ADD RECEPTIONIST
// =========================================================

const createReceptionist = async (req, res) => {

    try {

        const {
            name,
            email,
            phone,
            password,
            address,
            status
        } = req.body;


        // Required fields
        if (!name || !email || !phone || !password) {

            return res.status(400).json({
                success: false,
                message: "Name, email, phone and password are required"
            });

        }


        // Check existing email
        const existingReceptionist =
            await Receptionist.findOne({
                email: email.toLowerCase()
            });


        if (existingReceptionist) {

            return res.status(400).json({
                success: false,
                message: "Receptionist with this email already exists"
            });

        }


        // Generate Receptionist ID
        const receptionistId =
            "REC" +
            Date.now();


        // Hash password
        const hashedPassword =
            await bcrypt.hash(password, 10);


        // Create receptionist
        const receptionist =
            await Receptionist.create({

                receptionistId,

                name,

                email: email.toLowerCase(),

                phone,

                password: hashedPassword,

                address: address || "",

                status: status || "Active"

            });


        // Don't send password to frontend
        const receptionistData = {
            id: receptionist._id,
            receptionistId: receptionist.receptionistId,
            name: receptionist.name,
            email: receptionist.email,
            phone: receptionist.phone,
            address: receptionist.address,
            status: receptionist.status,
            createdAt: receptionist.createdAt
        };


        res.status(201).json({

            success: true,

            message: "Receptionist added successfully",

            receptionist: receptionistData

        });


    } catch (error) {

        console.error(
            "Create Receptionist Error:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Server error while adding receptionist"

        });

    }

};


// =========================================================
// GET ALL RECEPTIONISTS
// =========================================================

const getReceptionists = async (req, res) => {

    try {

        const receptionists =
            await Receptionist
                .find()
                .select("-password")
                .sort({ createdAt: -1 });


        res.status(200).json({

            success: true,

            count: receptionists.length,

            receptionists

        });


    } catch (error) {

        console.error(
            "Get Receptionists Error:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Server error while fetching receptionists"

        });

    }

};


// =========================================================
// GET SINGLE RECEPTIONIST
// =========================================================

const getReceptionistById = async (req, res) => {

    try {

        const receptionist =
            await Receptionist
                .findById(req.params.id)
                .select("-password");


        if (!receptionist) {

            return res.status(404).json({

                success: false,

                message: "Receptionist not found"

            });

        }


        res.status(200).json({

            success: true,

            receptionist

        });


    } catch (error) {

        console.error(
            "Get Receptionist Error:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Server error"

        });

    }

};


// =========================================================
// UPDATE RECEPTIONIST
// =========================================================

const updateReceptionist = async (req, res) => {

    try {

        const {
            name,
            email,
            phone,
            password,
            address,
            status
        } = req.body;


        const receptionist =
            await Receptionist.findById(
                req.params.id
            );


        if (!receptionist) {

            return res.status(404).json({

                success: false,

                message: "Receptionist not found"

            });

        }


        // Update basic information
        if (name !== undefined) {
            receptionist.name = name;
        }

        if (email !== undefined) {
            receptionist.email =
                email.toLowerCase();
        }

        if (phone !== undefined) {
            receptionist.phone = phone;
        }

        if (address !== undefined) {
            receptionist.address = address;
        }

        if (status !== undefined) {
            receptionist.status = status;
        }


        // Update password only when provided
        if (password) {

            receptionist.password =
                await bcrypt.hash(password, 10);

        }


        await receptionist.save();


        const receptionistData = {

            id: receptionist._id,

            receptionistId:
                receptionist.receptionistId,

            name:
                receptionist.name,

            email:
                receptionist.email,

            phone:
                receptionist.phone,

            address:
                receptionist.address,

            status:
                receptionist.status,

            createdAt:
                receptionist.createdAt

        };


        res.status(200).json({

            success: true,

            message: "Receptionist updated successfully",

            receptionist: receptionistData

        });


    } catch (error) {

        console.error(
            "Update Receptionist Error:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Server error while updating receptionist"

        });

    }

};


// =========================================================
// DELETE RECEPTIONIST
// =========================================================

const deleteReceptionist = async (req, res) => {

    try {

        const receptionist =
            await Receptionist.findByIdAndDelete(
                req.params.id
            );


        if (!receptionist) {

            return res.status(404).json({

                success: false,

                message: "Receptionist not found"

            });

        }


        res.status(200).json({

            success: true,

            message: "Receptionist deleted successfully"

        });


    } catch (error) {

        console.error(
            "Delete Receptionist Error:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Server error while deleting receptionist"

        });

    }

};


module.exports = {

    createReceptionist,

    getReceptionists,

    getReceptionistById,

    updateReceptionist,

    deleteReceptionist

};