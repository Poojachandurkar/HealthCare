const jwt = require("jsonwebtoken");
const User = require("../models/User");


/* =========================================================
   PROTECT ROUTES
========================================================= */

const protect = async (req, res, next) => {

    try {

        /* ---------------------------------------------
           GET AUTHORIZATION HEADER
        --------------------------------------------- */

        const authHeader = req.headers.authorization;


        /* ---------------------------------------------
           CHECK TOKEN
        --------------------------------------------- */

        if (
            !authHeader ||
            !authHeader.startsWith("Bearer ")
        ) {

            return res.status(401).json({

                success: false,

                message: "Not authorized. Please login."

            });

        }


        /* ---------------------------------------------
           EXTRACT TOKEN
        --------------------------------------------- */

        const token = authHeader.split(" ")[1];


        /* ---------------------------------------------
           VERIFY TOKEN
        --------------------------------------------- */

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        /* ---------------------------------------------
           FIND USER
        --------------------------------------------- */

        const user = await User.findById(
            decoded.id
        ).select("-password");


        if (!user) {

            return res.status(401).json({

                success: false,

                message: "User not found."

            });

        }


        /* ---------------------------------------------
           STORE USER IN REQUEST
        --------------------------------------------- */

        req.user = user;


        /* ---------------------------------------------
           CONTINUE
        --------------------------------------------- */

        next();


    } catch (error) {

        console.error(
            "AUTH ERROR:",
            error
        );


        return res.status(401).json({

            success: false,

            message: "Invalid or expired token."

        });

    }

};


/* =========================================================
   EXPORT
========================================================= */

module.exports = protect;