const MedicalRecord = require("../models/MedicalRecord");
const User = require("../models/User");
const Appointment = require("../models/Appointment");


/* =========================================================
   ADD MEDICAL RECORD
========================================================= */

const addMedicalRecord = async (req, res) => {

    try {

        const {
            patient,
            doctor,
            appointment,
            visitDate,
            symptoms,
            diagnosis,
            treatment,
            notes,
            allergies,
            pastMedicalHistory,
            previousSurgeries,
            prescription,
            labReports
        } = req.body;


        /* ---------------------------------------------
           VALIDATION
        --------------------------------------------- */

        if (!patient || !doctor || !visitDate) {

            return res.status(400).json({

                success: false,

                message:
                    "Patient, doctor and visit date are required."

            });

        }


        /* ---------------------------------------------
           CHECK PATIENT
        --------------------------------------------- */

        const patientExists =
            await User.findById(patient);

        if (!patientExists) {

            return res.status(404).json({

                success: false,

                message: "Patient not found."

            });

        }


        /* ---------------------------------------------
           CHECK DOCTOR
        --------------------------------------------- */

        const doctorExists =
            await User.findById(doctor);

        if (!doctorExists) {

            return res.status(404).json({

                success: false,

                message: "Doctor not found."

            });

        }


        /* ---------------------------------------------
           CHECK APPOINTMENT
        --------------------------------------------- */

        if (appointment) {

            const appointmentExists =
                await Appointment.findById(appointment);

            if (!appointmentExists) {

                return res.status(404).json({

                    success: false,

                    message: "Appointment not found."

                });

            }

        }


        /* ---------------------------------------------
           CREATE MEDICAL RECORD
        --------------------------------------------- */

        const medicalRecord =
            await MedicalRecord.create({

                patient,

                doctor,

                appointment:
                    appointment || null,

                visitDate,

                symptoms:
                    symptoms || "",

                diagnosis:
                    diagnosis || "",

                treatment:
                    treatment || "",

                notes:
                    notes || "",

                allergies:
                    allergies || "",

                pastMedicalHistory:
                    pastMedicalHistory || "",

                previousSurgeries:
                    previousSurgeries || "",


                /* -----------------------------------------
                   PRESCRIPTION
                ----------------------------------------- */

                prescription: {

                    prescriptionDate:
                        prescription?.prescriptionDate ||
                        new Date(),

                    medicines:
                        prescription?.medicines || [],

                    specialInstructions:
                        prescription?.specialInstructions ||
                        "",

                    document:
                        prescription?.document || {

                            name: "",

                            url: ""

                        }

                },


                /* -----------------------------------------
                   LAB REPORTS
                ----------------------------------------- */

                labReports:
                    labReports || []

            });


        /* ---------------------------------------------
           POPULATE DATA
        --------------------------------------------- */

        const populatedRecord =
            await MedicalRecord.findById(
                medicalRecord._id
            )
                .populate(
                    "patient",
                    "name email phone"
                )
                .populate(
                    "doctor",
                    "name email phone"
                )
                .populate(
                    "appointment"
                );


        /* ---------------------------------------------
           RESPONSE
        --------------------------------------------- */

        res.status(201).json({

            success: true,

            message:
                "Medical record created successfully.",

            medicalRecord:
                populatedRecord

        });


    } catch (error) {

        console.error(
            "ADD MEDICAL RECORD ERROR:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Server error while creating medical record.",

            error:
                error.message

        });

    }

};


/* =========================================================
   GET ALL MEDICAL RECORDS
========================================================= */

const getMedicalRecords = async (req, res) => {

    try {

        const records =
            await MedicalRecord.find()
                .populate(
                    "patient",
                    "name email phone"
                )
                .populate(
                    "doctor",
                    "name email phone"
                )
                .populate(
                    "appointment"
                )
                .sort({
                    visitDate: -1
                });


        res.status(200).json({

            success: true,

            count:
                records.length,

            medicalRecords:
                records

        });


    } catch (error) {

        console.error(
            "GET MEDICAL RECORDS ERROR:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Server error while fetching medical records.",

            error:
                error.message

        });

    }

};


/* =========================================================
   GET MEDICAL RECORD BY ID
========================================================= */

const getMedicalRecordById = async (req, res) => {

    try {

        const record =
            await MedicalRecord.findById(
                req.params.id
            )
                .populate(
                    "patient",
                    "name email phone"
                )
                .populate(
                    "doctor",
                    "name email phone"
                )
                .populate(
                    "appointment"
                );


        if (!record) {

            return res.status(404).json({

                success: false,

                message:
                    "Medical record not found."

            });

        }


        res.status(200).json({

            success: true,

            medicalRecord:
                record

        });


    } catch (error) {

        console.error(
            "GET MEDICAL RECORD ERROR:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Server error while fetching medical record.",

            error:
                error.message

        });

    }

};


/* =========================================================
   GET MEDICAL RECORDS OF PATIENT
========================================================= */

const getPatientMedicalRecords = async (req, res) => {

    try {

        const records =
            await MedicalRecord.find({

                patient:
                    req.params.patientId

            })
                .populate(
                    "patient",
                    "name email phone"
                )
                .populate(
                    "doctor",
                    "name email phone"
                )
                .populate(
                    "appointment"
                )
                .sort({
                    visitDate: -1
                });


        res.status(200).json({

            success: true,

            count:
                records.length,

            medicalRecords:
                records

        });


    } catch (error) {

        console.error(
            "GET PATIENT MEDICAL RECORDS ERROR:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Server error while fetching patient records.",

            error:
                error.message

        });

    }

};


/* =========================================================
   UPDATE MEDICAL RECORD
========================================================= */

const updateMedicalRecord = async (req, res) => {

    try {

        const {
            patient,
            doctor,
            appointment,
            visitDate,
            symptoms,
            diagnosis,
            treatment,
            notes,
            allergies,
            pastMedicalHistory,
            previousSurgeries,
            prescription,
            labReports
        } = req.body;


        const record =
            await MedicalRecord.findById(
                req.params.id
            );


        if (!record) {

            return res.status(404).json({

                success: false,

                message:
                    "Medical record not found."

            });

        }


        /* ---------------------------------------------
           UPDATE BASIC INFORMATION
        --------------------------------------------- */

        if (patient !== undefined)
            record.patient = patient;

        if (doctor !== undefined)
            record.doctor = doctor;

        if (appointment !== undefined)
            record.appointment = appointment;

        if (visitDate !== undefined)
            record.visitDate = visitDate;

        if (symptoms !== undefined)
            record.symptoms = symptoms;

        if (diagnosis !== undefined)
            record.diagnosis = diagnosis;

        if (treatment !== undefined)
            record.treatment = treatment;

        if (notes !== undefined)
            record.notes = notes;

        if (allergies !== undefined)
            record.allergies = allergies;

        if (pastMedicalHistory !== undefined)
            record.pastMedicalHistory =
                pastMedicalHistory;

        if (previousSurgeries !== undefined)
            record.previousSurgeries =
                previousSurgeries;


        /* ---------------------------------------------
           UPDATE PRESCRIPTION
        --------------------------------------------- */

        if (prescription !== undefined) {

            record.prescription = {

                prescriptionDate:
                    prescription.prescriptionDate ||
                    record.prescription?.prescriptionDate ||
                    new Date(),

                medicines:
                    prescription.medicines ||
                    record.prescription?.medicines ||
                    [],

                specialInstructions:
                    prescription.specialInstructions ||
                    record.prescription?.specialInstructions ||
                    "",

                document:
                    prescription.document ||
                    record.prescription?.document ||
                    {
                        name: "",
                        url: ""
                    }

            };

        }


        /* ---------------------------------------------
           UPDATE LAB REPORTS
        --------------------------------------------- */

        if (labReports !== undefined) {

            record.labReports =
                labReports;

        }


        await record.save();


        /* ---------------------------------------------
           POPULATE UPDATED RECORD
        --------------------------------------------- */

        const updatedRecord =
            await MedicalRecord.findById(
                record._id
            )
                .populate(
                    "patient",
                    "name email phone"
                )
                .populate(
                    "doctor",
                    "name email phone"
                )
                .populate(
                    "appointment"
                );


        res.status(200).json({

            success: true,

            message:
                "Medical record updated successfully.",

            medicalRecord:
                updatedRecord

        });


    } catch (error) {

        console.error(
            "UPDATE MEDICAL RECORD ERROR:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Server error while updating medical record.",

            error:
                error.message

        });

    }

};


/* =========================================================
   DELETE MEDICAL RECORD
========================================================= */

const deleteMedicalRecord = async (req, res) => {

    try {

        const record =
            await MedicalRecord.findById(
                req.params.id
            );


        if (!record) {

            return res.status(404).json({

                success: false,

                message:
                    "Medical record not found."

            });

        }


        await MedicalRecord.findByIdAndDelete(
            req.params.id
        );


        res.status(200).json({

            success: true,

            message:
                "Medical record deleted successfully."

        });


    } catch (error) {

        console.error(
            "DELETE MEDICAL RECORD ERROR:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Server error while deleting medical record.",

            error:
                error.message

        });

    }

};


/* =========================================================
   EXPORT
========================================================= */

module.exports = {

    addMedicalRecord,

    getMedicalRecords,

    getMedicalRecordById,

    getPatientMedicalRecords,

    updateMedicalRecord,

    deleteMedicalRecord

};