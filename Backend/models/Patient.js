const mongoose = require("mongoose");


const patientSchema = new mongoose.Schema(
    {
        /* =========================================
           PATIENT NAME
        ========================================= */

        name: {
            type: String,
            required: true,
            trim: true
        },


        /* =========================================
           AGE
        ========================================= */

        age: {
            type: Number,
            required: true,
            min: 0,
            max: 120,
            default: 0
        },


        /* =========================================
           GENDER
        ========================================= */

        gender: {
            type: String,
            required: true,
            enum: [
                "Male",
                "Female",
                "Other"
            ],
            default: "Other"
        },


        /* =========================================
           PHONE
        ========================================= */

        phone: {
            type: String,
            required: true,
            trim: true
        },


        /* =========================================
           EMAIL
        ========================================= */

        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: ""
        },


        /* =========================================
           BLOOD GROUP
        ========================================= */

        bloodGroup: {
            type: String,
            default: ""
        },


        /* =========================================
           ADDRESS
        ========================================= */

        address: {
            type: String,
            trim: true,
            default: ""
        },


        /* =========================================
           CREATED BY
        ========================================= */

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },


    /* =========================================
       AUTOMATIC CREATED / UPDATED DATE
    ========================================= */

    {
        timestamps: true
    }
);


module.exports =
    mongoose.model(
        "Patient",
        patientSchema
    );
