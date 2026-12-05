const mongoose = require("mongoose");

const labReportSchema = new mongoose.Schema(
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

        testName: {
            type: String,
            required: true
        },

        result: String,

        normalRange: String,

        reportDate: {
            type: Date,
            default: Date.now
        },

        remarks: String
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "LabReport",
    labReportSchema
);