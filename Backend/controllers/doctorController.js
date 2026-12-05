const User = require("../models/User");
const Doctor = require("../models/Doctor");
const bcrypt = require("bcryptjs");


// =========================================================
// ADD DOCTOR
// =========================================================

const addDoctor = async (req, res) => {

    try {

        const {
            name,
            specialization,
            phone,
            email,
            experience,
            fee,
            about
        } = req.body;


        if (
            !name ||
            !specialization ||
            !phone ||
            !email ||
            experience === undefined
        ) {

            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });

        }


        const cleanName = name.trim();
        const cleanSpecialization = specialization.trim();
        const cleanPhone = phone.trim();
        const cleanEmail = email.trim().toLowerCase();

        const cleanExperience = Number(experience);

        const cleanFee =
            fee === undefined || fee === ""
                ? 0
                : Number(fee);

        const cleanAbout =
            about
                ? about.trim()
                : "";


        // =====================================================
        // VALIDATION
        // =====================================================

        if (
            !Number.isFinite(cleanExperience) ||
            cleanExperience < 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid experience."
            });

        }


        if (
            !Number.isFinite(cleanFee) ||
            cleanFee < 0
        ) {

            return res.status(400).json({
                success: false,
                message:
                    "Please enter a valid consultation fee."
            });

        }


        if (!/^\d{10}$/.test(cleanPhone)) {

            return res.status(400).json({
                success: false,
                message:
                    "Phone number must contain exactly 10 digits."
            });

        }


        // =====================================================
        // CHECK USER EMAIL
        // =====================================================

        const existingUser =
            await User.findOne({
                email: cleanEmail
            });


        if (existingUser) {

            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });

        }


        // =====================================================
        // CHECK DOCTOR EMAIL
        // =====================================================

        const existingDoctor =
            await Doctor.findOne({
                email: cleanEmail
            });


        if (existingDoctor) {

            return res.status(409).json({
                success: false,
                message:
                    "Doctor with this email already exists."
            });

        }


        // =====================================================
        // CREATE USER ACCOUNT
        // =====================================================

        const hashedPassword =
            await bcrypt.hash(
                "Doctor@123",
                10
            );


        const user =
            await User.create({

                name:
                    cleanName,

                phone:
                    cleanPhone,

                email:
                    cleanEmail,

                password:
                    hashedPassword,

                role:
                    "doctor",

                specialization:
                    cleanSpecialization,

                experience:
                    cleanExperience,

                fee:
                    cleanFee,

                about:
                    cleanAbout,

                createdBy:
                    req.user
                        ? req.user._id
                        : null

            });


        // =====================================================
        // CREATE DOCTOR PROFILE
        // =====================================================

        let doctor;

        try {

            doctor =
                await Doctor.create({

                    name:
                        cleanName,

                    specialization:
                        cleanSpecialization,

                    phone:
                        cleanPhone,

                    email:
                        cleanEmail,

                    experience:
                        cleanExperience,

                    fee:
                        cleanFee,

                    about:
                        cleanAbout,

                    // IMPORTANT:
                    // Stores the User._id
                    createdBy:
                        user._id

                });

        } catch (doctorError) {

            await User.findByIdAndDelete(
                user._id
            );

            throw doctorError;

        }


        // =====================================================
        // RESPONSE
        // =====================================================

        return res.status(201).json({

            success: true,

            message:
                "Doctor added successfully.",

            userId:
                user._id,

            doctorId:
                doctor._id,

            doctor: {

                id:
                    doctor._id,

                userId:
                    user._id,

                name:
                    doctor.name,

                specialization:
                    doctor.specialization,

                phone:
                    doctor.phone,

                email:
                    doctor.email,

                experience:
                    doctor.experience,

                fee:
                    doctor.fee,

                about:
                    doctor.about,

                role:
                    "doctor",

                createdAt:
                    doctor.createdAt

            }

        });


    } catch (error) {

        console.error(
            "ADD DOCTOR ERROR:",
            error
        );


        if (error.code === 11000) {

            return res.status(409).json({

                success: false,

                message:
                    "Email is already registered."

            });

        }


        if (error.name === "ValidationError") {

            return res.status(400).json({

                success: false,

                message:
                    Object.values(error.errors)
                        .map(err => err.message)
                        .join(", ")

            });

        }


        return res.status(500).json({

            success: false,

            message:
                error.message ||
                "Server error while adding doctor."

        });

    }

};


// =========================================================
// GET ALL DOCTORS
// Returns Doctor details + linked User ID
// =========================================================

const getDoctors = async (req, res) => {

    try {

        const doctors =
            await Doctor.find()
                .sort({
                    createdAt: -1
                })
                .lean();


        const doctorsWithUserId =
            await Promise.all(

                doctors.map(async (doctor) => {

                    let userId =
                        doctor.createdBy || null;


                    // -----------------------------------------
                    // FALLBACK:
                    // FIND USER USING EMAIL
                    // -----------------------------------------

                    if (!userId && doctor.email) {

                        const user =
                            await User.findOne({

                                email:
                                    doctor.email
                                    .toLowerCase(),

                                role:
                                    "doctor"

                            })
                            .select("_id")
                            .lean();


                        if (user) {

                            userId =
                                user._id;

                        }

                    }


                    return {

                        ...doctor,

                        userId:
                            userId
                                ? userId.toString()
                                : null

                    };

                })

            );


        return res.status(200).json({

            success: true,

            doctors:
                doctorsWithUserId

        });


    } catch (error) {

        console.error(
            "GET DOCTORS ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Server error while loading doctors."

        });

    }

};


// =========================================================
// GET DOCTOR BY ID
// =========================================================

const getDoctorById = async (req, res) => {

    try {

        const doctor =
            await Doctor.findById(
                req.params.id
            );


        if (!doctor) {

            return res.status(404).json({

                success: false,

                message:
                    "Doctor not found."

            });

        }


        return res.status(200).json({

            success: true,

            doctor

        });


    } catch (error) {

        console.error(
            "GET DOCTOR ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Server error while loading doctor."

        });

    }

};


// =========================================================
// DELETE DOCTOR
// =========================================================

const deleteDoctor = async (req, res) => {

    try {

        const doctor =
            await Doctor.findById(
                req.params.id
            );


        if (!doctor) {

            return res.status(404).json({

                success: false,

                message:
                    "Doctor not found."

            });

        }


        // Delete doctor profile
        await Doctor.findByIdAndDelete(
            req.params.id
        );


        // Delete connected User account
        if (doctor.createdBy) {

            await User.findOneAndDelete({

                _id:
                    doctor.createdBy,

                role:
                    "doctor"

            });

        } else {

            // Fallback for older records
            await User.findOneAndDelete({

                email:
                    doctor.email,

                role:
                    "doctor"

            });

        }


        return res.status(200).json({

            success: true,

            message:
                "Doctor deleted successfully."

        });


    } catch (error) {

        console.error(
            "DELETE DOCTOR ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Server error while deleting doctor."

        });

    }

};


// =========================================================
// EXPORT
// =========================================================

module.exports = {

    addDoctor,

    getDoctors,

    getDoctorById,

    deleteDoctor

};