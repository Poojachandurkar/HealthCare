const mongoose = require("mongoose");


const doctorSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        specialization: {
            type: String,
            required: true,
            trim: true,
            default: "General"
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        experience: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },

        fee: {
            type: Number,
            default: 0,
            min: 0
        },

        about: {
            type: String,
            trim: true,
            default: ""
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },

    {
        timestamps: true
    }
);


module.exports =
    mongoose.model(
        "Doctor",
        doctorSchema
    );