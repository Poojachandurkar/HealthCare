const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        dosage: {
            type: String,
            trim: true
        },

        frequency: {
            type: String,
            trim: true
        },

        duration: {
            type: String,
            trim: true
        },

        foodInstruction: {
            type: String,
            trim: true
        },

        instructions: {
            type: String,
            trim: true
        }
    },
    { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
    {
        prescriptionDate: {
            type: Date,
            default: Date.now
        },

        medicines: {
            type: [medicineSchema],
            default: []
        },

        specialInstructions: {
            type: String,
            trim: true
        },

        document: {
            name: {
                type: String,
                default: ""
            },

            url: {
                type: String,
                default: ""
            }
        }
    },
    { _id: false }
);

const labReportSchema = new mongoose.Schema(
    {
        testName: {
            type: String,
            required: true,
            trim: true
        },

        testDate: {
            type: Date,
            default: Date.now
        },

        laboratoryName: {
            type: String,
            trim: true
        },

        result: {
            type: String,
            trim: true
        },

        referenceRange: {
            type: String,
            trim: true
        },

        status: {
            type: String,
            enum: ["Normal", "Abnormal", "Critical", "Pending"],
            default: "Pending"
        },

        reportFile: {
            name: {
                type: String,
                default: ""
            },

            url: {
                type: String,
                default: ""
            }
        },

        notes: {
            type: String,
            trim: true
        }
    },
    { _id: true }
);

const medicalRecordSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        appointment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
            default: null
        },

        visitDate: {
            type: Date,
            required: true
        },

        symptoms: {
            type: String,
            trim: true,
            default: ""
        },

        diagnosis: {
            type: String,
            trim: true,
            default: ""
        },

        treatment: {
            type: String,
            trim: true,
            default: ""
        },

        notes: {
            type: String,
            trim: true,
            default: ""
        },

        allergies: {
            type: String,
            trim: true,
            default: ""
        },

        pastMedicalHistory: {
            type: String,
            trim: true,
            default: ""
        },

        previousSurgeries: {
            type: String,
            trim: true,
            default: ""
        },

        prescription: {
            type: prescriptionSchema,
            default: () => ({
                medicines: []
            })
        },

        labReports: {
            type: [labReportSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("MedicalRecord", medicalRecordSchema);