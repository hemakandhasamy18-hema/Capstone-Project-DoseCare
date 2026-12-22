const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Welcome Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to DoseCare API",
    });
});

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/medicines", require("./routes/medicineRoutes"));

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async() => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`DoseCare Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();