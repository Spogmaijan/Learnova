
const express = require("express");
const bcrypt = require("bcryptjs");
const { db } = require("../config/db");

const router = express.Router();

// STUDENT AND TEACHER REGISTRATION
router.post("/register", async (req, res) => {
    try {
        const {
            full_name,
            email,
            password,
            role,
            degree,
            specialization
        } = req.body;

        if (
            !full_name || !email || !password || !role ||
            !degree || !specialization
        ) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        if (!["student", "teacher"].includes(role)) {
            return res.status(400).json({
                message: "Invalid account role."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const cleanName = full_name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanDegree = degree.trim();
        const cleanSpecialization = specialization.trim();

        if (
            cleanName.length > 100 ||
            cleanDegree.length > 100 ||
            cleanSpecialization.length > 100
        ) {
            return res.status(400).json({
                message: "Please keep your details under 100 characters."
            });
        }

        const [existingUser] = await db.execute(
            "SELECT user_id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.execute(
            `INSERT INTO users
            (full_name, email, password, role, degree, specialization)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                cleanName,
                cleanEmail,
                hashedPassword,
                role,
                cleanDegree,
                cleanSpecialization
            ]
        );

        req.session.user = {
            user_id: result.insertId,
            full_name: cleanName,
            email: cleanEmail,
            role,
            degree: cleanDegree,
            specialization: cleanSpecialization
        };

        res.status(201).json({
            message: "Registration successful!",
            user: req.session.user
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Something went wrong during registration."
        });
    }
});


// STUDENT AND TEACHER LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter your email and password."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const [users] = await db.execute(
            `SELECT user_id, full_name, email, password,
                    role, degree, specialization
             FROM users
             WHERE email = ?`,
            [cleanEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.user = {
            user_id: user.user_id,
            full_name: user.full_name,
            email: user.email,
            role: user.role,
            degree: user.degree,
            specialization: user.specialization
        };

        res.json({
            message: "Login successful!",
            user: req.session.user
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Something went wrong during login."
        });
    }
});


// LOGOUT
router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Could not log out."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logged out successfully."
        });
    });
});


// CHECK CURRENT LOGIN
router.get("/me", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: "You are not logged in."
        });
    }

    res.json({
        user: req.session.user
    });
});

module.exports = router;
