const User = require("../models/User");
const Patient = require("../models/Patient");
const bcrypt = require("bcryptjs");


/* =========================================================
   ADD PATIENT
========================================================= */

const addPatient = async (req, res) => {

    try {

        const {
            name,
            age,
            gender,
            phone,
            email,
            bloodGroup,
            address,
            password
        } = req.body;


        if (
            !name ||
            age === undefined ||
            !gender ||
            !phone ||
            !email
        ) {

            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });

        }


        const cleanName = name.trim();
        const cleanPhone = phone.trim();
        const cleanEmail = email.trim().toLowerCase();

        const cleanBloodGroup =
            bloodGroup ? bloodGroup.trim() : "";

        const cleanAddress =
            address ? address.trim() : "";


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


        const existingPatient =
            await Patient.findOne({
                email: cleanEmail
            });


        if (existingPatient) {

            return res.status(409).json({
                success: false,
                message: "Patient with this email already exists."
            });

        }


        const numericAge = Number(age);


        if (
            !Number.isInteger(numericAge) ||
            numericAge < 0 ||
            numericAge > 120
        ) {

            return res.status(400).json({
                success: false,
                message:
                    "Age must be a valid number between 0 and 120."
            });

        }


        if (!/^[0-9]{10}$/.test(cleanPhone)) {

            return res.status(400).json({
                success: false,
                message:
                    "Phone number must contain exactly 10 digits."
            });

        }


        const plainPassword =
            password && password.trim()
                ? password.trim()
                : "Patient@123";


        const hashedPassword =
            await bcrypt.hash(
                plainPassword,
                10
            );


        /* =================================================
           CREATE USER
        ================================================= */

        const user =
            await User.create({

                name: cleanName,
                age: numericAge,
                gender,
                phone: cleanPhone,
                email: cleanEmail,
                password: hashedPassword,
                role: "patient",
                bloodGroup: cleanBloodGroup,
                address: cleanAddress,

                createdBy:
                    req.user
                        ? req.user._id
                        : null

            });


        /* =================================================
           CREATE PATIENT
        ================================================= */

        let patient;

        try {

            patient =
                await Patient.create({

                    name: cleanName,
                    age: numericAge,
                    gender,
                    phone: cleanPhone,
                    email: cleanEmail,
                    bloodGroup: cleanBloodGroup,
                    address: cleanAddress,

                    // IMPORTANT:
                    // This stores the User._id
                    // connected with this patient.
                    createdBy: user._id

                });

        } catch (patientError) {

            await User.findByIdAndDelete(
                user._id
            );

            throw patientError;

        }


        return res.status(201).json({

            success: true,

            message:
                "Patient added successfully.",

            userId:
                user._id,

            patientId:
                patient._id,

            patient: {

                id:
                    patient._id,

                userId:
                    user._id,

                name:
                    patient.name,

                age:
                    patient.age,

                gender:
                    patient.gender,

                phone:
                    patient.phone,

                email:
                    patient.email,

                bloodGroup:
                    patient.bloodGroup,

                address:
                    patient.address,

                createdAt:
                    patient.createdAt

            }

        });


    } catch (error) {

        console.error(
            "ADD PATIENT ERROR:",
            error
        );


        if (error.code === 11000) {

            return res.status(409).json({
                success: false,
                message:
                    "A patient or user with this email already exists."
            });

        }


        if (error.name === "ValidationError") {

            const messages =
                Object.values(error.errors)
                    .map(err => err.message)
                    .join(", ");


            return res.status(400).json({
                success: false,
                message: messages
            });

        }


        return res.status(500).json({

            success: false,

            message:
                error.message ||
                "Server error while adding patient."

        });

    }

};


/* =========================================================
   GET ALL PATIENTS
   Returns Patient._id + linked User._id
========================================================= */

const getPatients = async (req, res) => {

    try {

        const patients =
            await Patient.find()
                .sort({
                    createdAt: -1
                })
                .lean();


        const patientsWithUserId =
            await Promise.all(

                patients.map(async (patient) => {

                    let userId =
                        patient.createdBy || null;


                    /* -----------------------------------------
                       FALLBACK USING EMAIL
                    ----------------------------------------- */

                    if (!userId && patient.email) {

                        const user =
                            await User.findOne({

                                email:
                                    patient.email
                                    .toLowerCase(),

                                role:
                                    "patient"

                            })
                            .select("_id")
                            .lean();


                        if (user) {

                            userId =
                                user._id;

                        }

                    }


                    return {

                        ...patient,

                        userId:
                            userId
                                ? userId.toString()
                                : null

                    };

                })

            );


        return res.status(200).json({

            success: true,

            patients:
                patientsWithUserId

        });


    } catch (error) {

        console.error(
            "GET PATIENTS ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Server error while loading patients."

        });

    }

};


/* =========================================================
   GET PATIENT BY ID
========================================================= */

const getPatientById = async (req, res) => {

    try {

        const patient =
            await Patient.findById(
                req.params.id
            );


        if (!patient) {

            return res.status(404).json({

                success: false,

                message:
                    "Patient not found."

            });

        }


        return res.status(200).json({

            success: true,

            patient

        });


    } catch (error) {

        console.error(
            "GET PATIENT ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Server error while loading patient."

        });

    }

};


/* =========================================================
   DELETE PATIENT
   Deletes Patient + connected User
========================================================= */

const deletePatient = async (req, res) => {

    try {

        const patient =
            await Patient.findById(
                req.params.id
            );


        if (!patient) {

            return res.status(404).json({

                success: false,

                message:
                    "Patient not found."

            });

        }


        await Patient.findByIdAndDelete(
            req.params.id
        );


        if (patient.createdBy) {

            await User.findByIdAndDelete(
                patient.createdBy
            );

        } else {

            await User.findOneAndDelete({

                email:
                    patient.email,

                role:
                    "patient"

            });

        }


        return res.status(200).json({

            success: true,

            message:
                "Patient deleted successfully."

        });


    } catch (error) {

        console.error(
            "DELETE PATIENT ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Server error while deleting patient."

        });

    }

};


/* =========================================================
   EXPORT
========================================================= */

module.exports = {

    addPatient,
    getPatients,
    getPatientById,
    deletePatient

};