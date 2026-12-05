const mongoose = require("mongoose");

const Appointment = require("../models/Appointment");
const User = require("../models/User");


/* =========================================================
   GET ALL APPOINTMENTS
========================================================= */

const getAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate("patient", "name firstName lastName phone email")
            .populate("doctor", "name firstName lastName specialization phone email")
            .sort({
                date: 1,
                time: 1
            });

        return res.status(200).json({
            success: true,
            appointments
        });

    } catch (error) {
        console.error("Get appointments error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load appointments.",
            error: error.message
        });
    }
};


/* =========================================================
   GET RECENT APPOINTMENTS
========================================================= */

const getRecentAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate("patient", "name firstName lastName phone email")
            .populate("doctor", "name firstName lastName specialization phone email")
            .sort({
                createdAt: -1
            })
            .limit(5);

        return res.status(200).json({
            success: true,
            appointments
        });

    } catch (error) {
        console.error("Get recent appointments error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load recent appointments.",
            error: error.message
        });
    }
};


/* =========================================================
   GET UPCOMING APPOINTMENTS
========================================================= */

const getUpcomingAppointments = async (req, res) => {
    try {
        const today = new Date();

        today.setHours(
            0,
            0,
            0,
            0
        );

        const appointments = await Appointment.find({
            date: {
                $gte: today
            }
        })
            .populate("patient", "name firstName lastName phone email")
            .populate("doctor", "name firstName lastName specialization phone email")
            .sort({
                date: 1,
                time: 1
            })
            .limit(5);

        return res.status(200).json({
            success: true,
            appointments
        });

    } catch (error) {
        console.error("Get upcoming appointments error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load upcoming appointments.",
            error: error.message
        });
    }
};


/* =========================================================
   GET SINGLE APPOINTMENT
========================================================= */

const getAppointmentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID."
            });
        }

        const appointment = await Appointment.findById(id)
            .populate("patient", "name firstName lastName phone email")
            .populate("doctor", "name firstName lastName specialization phone email");

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found."
            });
        }

        return res.status(200).json({
            success: true,
            appointment
        });

    } catch (error) {
        console.error("Get appointment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load appointment.",
            error: error.message
        });
    }
};


/* =========================================================
   ADD APPOINTMENT
========================================================= */

const addAppointment = async (req, res) => {
    try {

        /*
         * Frontend sends:
         *
         * patient = MongoDB patient _id
         * doctor  = MongoDB doctor _id
         * date
         * time
         * type
         * status
         * notes
         */

        const {
            patient,
            doctor,
            date,
            time,
            type,
            status,
            notes
        } = req.body;


        /* -----------------------------------------
           REQUIRED FIELDS
        ----------------------------------------- */

        if (
            !patient ||
            !doctor ||
            !date ||
            !time ||
            !type
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }


        /* -----------------------------------------
           VALIDATE PATIENT OBJECT ID
        ----------------------------------------- */

        if (
            !mongoose.Types.ObjectId.isValid(patient)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient ID."
            });
        }


        /* -----------------------------------------
           VALIDATE DOCTOR OBJECT ID
        ----------------------------------------- */

        if (
            !mongoose.Types.ObjectId.isValid(doctor)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid doctor ID."
            });
        }


        /* -----------------------------------------
           CHECK PATIENT
        ----------------------------------------- */

        const patientExists = await User.findOne({
            _id: patient,
            role: "patient"
        });

        if (!patientExists) {
            return res.status(404).json({
                success: false,
                message: "Selected patient does not exist."
            });
        }


        /* -----------------------------------------
           CHECK DOCTOR
        ----------------------------------------- */

        const doctorExists = await User.findOne({
            _id: doctor,
            role: "doctor"
        });

        if (!doctorExists) {
            return res.status(404).json({
                success: false,
                message: "Selected doctor does not exist."
            });
        }


        /* -----------------------------------------
           VALIDATE DATE
        ----------------------------------------- */

        const appointmentDate = new Date(date);

        if (isNaN(appointmentDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment date."
            });
        }


        /* -----------------------------------------
           CREATE APPOINTMENT
        ----------------------------------------- */

        const appointment = await Appointment.create({

            patient: patientExists._id,

            doctor: doctorExists._id,

            date: appointmentDate,

            time: String(time).trim(),

            type: String(type).trim(),

            status: status
                ? String(status).trim()
                : "Pending",

            notes: notes
                ? String(notes).trim()
                : "",

            createdBy: req.user
                ? req.user._id
                : null

        });


        /* -----------------------------------------
           POPULATE SAVED APPOINTMENT
        ----------------------------------------- */

        const savedAppointment =
            await Appointment.findById(
                appointment._id
            )
                .populate(
                    "patient",
                    "name firstName lastName phone email"
                )
                .populate(
                    "doctor",
                    "name firstName lastName specialization phone email"
                );


        /* -----------------------------------------
           SUCCESS
        ----------------------------------------- */

        return res.status(201).json({

            success: true,

            message:
                "Appointment booked successfully.",

            appointment: savedAppointment

        });

    } catch (error) {

        console.error(
            "Add appointment error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Failed to book appointment.",

            error: error.message

        });
    }
};


/* =========================================================
   UPDATE APPOINTMENT
========================================================= */

const updateAppointment = async (req, res) => {
    try {

        const { id } = req.params;

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID."
            });
        }


        const {
            patient,
            doctor,
            date,
            time,
            type,
            status,
            notes
        } = req.body;


        const updateData = {};


        /* -----------------------------------------
           PATIENT
        ----------------------------------------- */

        if (patient !== undefined) {

            if (
                !mongoose.Types.ObjectId.isValid(patient)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid patient ID."
                });
            }

            const patientExists = await User.findOne({
                _id: patient,
                role: "patient"
            });

            if (!patientExists) {
                return res.status(404).json({
                    success: false,
                    message: "Selected patient does not exist."
                });
            }

            updateData.patient = patientExists._id;
        }


        /* -----------------------------------------
           DOCTOR
        ----------------------------------------- */

        if (doctor !== undefined) {

            if (
                !mongoose.Types.ObjectId.isValid(doctor)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid doctor ID."
                });
            }

            const doctorExists = await User.findOne({
                _id: doctor,
                role: "doctor"
            });

            if (!doctorExists) {
                return res.status(404).json({
                    success: false,
                    message: "Selected doctor does not exist."
                });
            }

            updateData.doctor = doctorExists._id;
        }


        /* -----------------------------------------
           DATE
        ----------------------------------------- */

        if (date !== undefined) {

            const appointmentDate = new Date(date);

            if (isNaN(appointmentDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid appointment date."
                });
            }

            updateData.date = appointmentDate;
        }


        /* -----------------------------------------
           TIME
        ----------------------------------------- */

        if (time !== undefined) {
            updateData.time = String(time).trim();
        }


        /* -----------------------------------------
           TYPE
        ----------------------------------------- */

        if (type !== undefined) {
            updateData.type = String(type).trim();
        }


        /* -----------------------------------------
           STATUS
        ----------------------------------------- */

        if (status !== undefined) {
            updateData.status = String(status).trim();
        }


        /* -----------------------------------------
           NOTES
        ----------------------------------------- */

        if (notes !== undefined) {
            updateData.notes = String(notes).trim();
        }


        /* -----------------------------------------
           UPDATE
        ----------------------------------------- */

        const appointment =
            await Appointment.findByIdAndUpdate(
                id,
                updateData,
                {
                    new: true,
                    runValidators: true
                }
            )
                .populate(
                    "patient",
                    "name firstName lastName phone email"
                )
                .populate(
                    "doctor",
                    "name firstName lastName specialization phone email"
                );


        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found."
            });
        }


        return res.status(200).json({

            success: true,

            message:
                "Appointment updated successfully.",

            appointment

        });

    } catch (error) {

        console.error(
            "Update appointment error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Failed to update appointment.",

            error: error.message

        });
    }
};


/* =========================================================
   DELETE APPOINTMENT
========================================================= */

const deleteAppointment = async (req, res) => {
    try {

        const { id } = req.params;

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID."
            });
        }


        const appointment =
            await Appointment.findByIdAndDelete(id);


        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found."
            });
        }


        return res.status(200).json({

            success: true,

            message:
                "Appointment deleted successfully."

        });

    } catch (error) {

        console.error(
            "Delete appointment error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Failed to delete appointment.",

            error: error.message

        });
    }
};


/* =========================================================
   EXPORT
========================================================= */

module.exports = {

    getAppointments,

    getRecentAppointments,

    getUpcomingAppointments,

    getAppointmentById,

    addAppointment,

    updateAppointment,

    deleteAppointment

};