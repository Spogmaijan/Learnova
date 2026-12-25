
const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const session = require("express-session");

const { testConnection, db } = require("./config/db");

const authRoutes = require("./routes/auth");
const doubtRoutes = require("./routes/doubts");

dotenv.config();

const app = express();

// Read form data and JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        }
    })
);

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Doubt routes
app.use("/api/doubts", doubtRoutes);

// Test database connection
app.get("/test-db", async (req, res) => {
    try {
        const [tables] = await db.query("SHOW TABLES");

        res.json({
            message: "Learnova database is working!",
            tables: tables
        });

    } catch (error) {
        res.status(500).json({
            message: "Database error",
            error: error.message
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    console.log(`Learnova is running at http://localhost:${PORT}`);
    await testConnection();
});
