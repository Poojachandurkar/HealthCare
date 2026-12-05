const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true
        },

        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor"
        },

        medicines: [
            {
                name: String,
                dosage: String,
                frequency: String,
                duration: String,
                instructions: String
            }
        ],

        notes: String,

        prescriptionDate: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Prescription",
    prescriptionSchema
);