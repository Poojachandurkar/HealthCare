const mongoose = require("mongoose");


const userSchema = new mongoose.Schema(
    {
        /* =========================================================
           COMMON USER INFORMATION
        ========================================================= */

        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: 2,
            maxlength: 80
        },

        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true,
            match: [
                /^[0-9]{10}$/,
                "Phone number must contain 10 digits"
            ]
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 6
        },

        role: {
            type: String,
            enum: [
                "patient",
                "doctor",
                "admin"
            ],
            default: "patient"
        },


        /* =========================================================
           PATIENT INFORMATION
           
           These fields are used when role = "patient".
        ========================================================= */

        age: {
            type: Number,
            min: 0,
            max: 120
        },

        gender: {
            type: String,
            enum: [
                "Male",
                "Female",
                "Other"
            ]
        },

        bloodGroup: {
            type: String,
            trim: true,
            default: ""
        },

        address: {
            type: String,
            trim: true,
            default: ""
        },


        /* =========================================================
           DOCTOR INFORMATION
           
           These fields are used when role = "doctor".
        ========================================================= */

        specialization: {
            type: String,
            trim: true,
            default: ""
        },

        experience: {
            type: Number,
            min: 0,
            default: 0
        },

        fee: {
            type: Number,
            min: 0,
            default: 0
        },

        about: {
            type: String,
            trim: true,
            default: ""
        },


        /* =========================================================
           CREATED BY
        ========================================================= */

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },


    /* =========================================================
       TIMESTAMPS
    ========================================================= */

    {
        timestamps: true
    }
);


module.exports =
    mongoose.model(
        "User",
        userSchema
    );