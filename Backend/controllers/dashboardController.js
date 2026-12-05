const User = require("../models/User");
const Appointment = require("../models/Appointment");


/* =========================================================
   GET DASHBOARD STATISTICS
========================================================= */

const getDashboardStats = async (req, res) => {

    try {

        /* ---------------------------------------------
           COUNT PATIENTS
        --------------------------------------------- */

        const totalPatients =
            await User.countDocuments({
                role: "patient"
            });


        /* ---------------------------------------------
           COUNT DOCTORS
        --------------------------------------------- */

        const totalDoctors =
            await User.countDocuments({
                role: "doctor"
            });


        /* ---------------------------------------------
           COUNT APPOINTMENTS
        --------------------------------------------- */

        const totalAppointments =
            await Appointment.countDocuments();


        /* ---------------------------------------------
           COUNT PENDING APPOINTMENTS
        --------------------------------------------- */

        const pendingAppointments =
            await Appointment.countDocuments({
                status: {
                    $regex: /^pending$/i
                }
            });


        /* ---------------------------------------------
           SEND RESPONSE
        --------------------------------------------- */

        return res.status(200).json({

            success: true,

            totalPatients,

            totalDoctors,

            totalAppointments,

            pendingAppointments

        });

    } catch (error) {

        console.error(
            "DASHBOARD STATS ERROR:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while loading dashboard statistics."

        });

    }

};


/* =========================================================
   GET RECENT APPOINTMENTS
========================================================= */

const getRecentAppointments = async (req, res) => {

    try {

        const appointments =
            await Appointment.find()
                .sort({
                    createdAt: -1
                })
                .limit(5);


        return res.status(200).json({

            success: true,

            appointments

        });

    } catch (error) {

        console.error(
            "RECENT APPOINTMENTS ERROR:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while loading recent appointments."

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


        const appointments =
            await Appointment.find({

                date: {
                    $gte: today
                }

            })
            .sort({

                date: 1

            })
            .limit(4);


        return res.status(200).json({

            success: true,

            appointments

        });

    } catch (error) {

        console.error(
            "UPCOMING APPOINTMENTS ERROR:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while loading upcoming appointments."

        });

    }

};


/* =========================================================
   EXPORT
========================================================= */

module.exports = {

    getDashboardStats,

    getRecentAppointments,

    getUpcomingAppointments

};