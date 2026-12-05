const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");


// ==========================================
// REGISTER
// ==========================================
const registerUser = async (req, res) => {
    try {

        const {
            name,
            phone,
            email,
            password,
            role
        } = req.body;


        // ==========================================
        // CHECK REQUIRED FIELDS
        // ==========================================
        if (!name || !phone || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }


        // ==========================================
        // VALIDATE ROLE
        // ==========================================
        if (!["patient", "doctor"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid account type."
            });
        }


        // ==========================================
        // CLEAN VALUES
        // ==========================================
        const cleanName = name.trim();
        const cleanPhone = phone.trim();
        const cleanEmail = email.trim().toLowerCase();


        // ==========================================
        // CHECK EMAIL
        // ==========================================
        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }


        // ==========================================
        // HASH PASSWORD
        // ==========================================
        const hashedPassword = await bcrypt.hash(
            password,
            10
        );


        // ==========================================
        // CREATE USER
        // ==========================================
        const user = await User.create({
            name: cleanName,
            phone: cleanPhone,
            email: cleanEmail,
            password: hashedPassword,
            role: role
        });


        // ==========================================
        // CREATE PATIENT PROFILE
        // ==========================================
        if (role === "patient") {

            await Patient.create({
                name: cleanName,
                phone: cleanPhone,
                email: cleanEmail,
                age: 0,
                gender: "Other",
                bloodGroup: "",
                address: "",
                createdBy: user._id
            });

        }


        // ==========================================
        // CREATE DOCTOR PROFILE
        // ==========================================
        if (role === "doctor") {

            await Doctor.create({
                name: cleanName,
                phone: cleanPhone,
                email: cleanEmail,
                specialization: "General",
                experience: 0,
                fee: 0,
                about: "",
                createdBy: user._id
            });

        }


        // ==========================================
        // GENERATE JWT
        // ==========================================
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );


        // ==========================================
        // RESPONSE
        // ==========================================
        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                email: user.email,
                role: user.role
            }
        });


    } catch (error) {

        console.error("REGISTER ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during registration."
        });
    }
};



// ==========================================
// LOGIN
// ==========================================
const loginUser = async (req, res) => {
    try {

        const {
            email,
            password
        } = req.body;


        // ==========================================
        // CHECK REQUIRED FIELDS
        // ==========================================
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }


        // ==========================================
        // CLEAN EMAIL
        // ==========================================
        const cleanEmail = email.trim().toLowerCase();


        // ==========================================
        // FIND USER
        // ==========================================
        const user = await User.findOne({
            email: cleanEmail
        });


        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }


        // ==========================================
        // CHECK PASSWORD
        // ==========================================
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );


        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }


        // ==========================================
        // CREATE TOKEN
        // ==========================================
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );


        // ==========================================
        // RESPONSE
        // ==========================================
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                email: user.email,
                role: user.role
            }
        });


    } catch (error) {

        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during login."
        });
    }
};



module.exports = {
    registerUser,
    loginUser
};
