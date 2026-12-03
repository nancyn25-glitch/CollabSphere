import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "node:path";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import geminiRoutes from "./routes/geminiRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";

dotenv.config();

const app = express();
app.use(cors({
    origin: process.env.CLIENT_URL
        ? process.env.CLIENT_URL.split(",").map(value => value.trim())
        : true
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
    res.json({ message: "CollabSphere backend is running!" });
});

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/gemini", geminiRoutes);
app.use("/api/public", publicRoutes);

app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && "body" in err) {
        return res.status(400).json({ message: "Invalid JSON request body" });
    }
    if (err.name === "MulterError") {
        return res.status(400).json({ message: err.code === "LIMIT_FILE_SIZE" ? "File must be 10 MB or smaller" : err.message });
    }
    if (err.message === "This file type is not allowed") {
        return res.status(400).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
            throw new Error("JWT_SECRET must be set to a random value of at least 32 characters");
        }
        await connectDB();
        app.listen(PORT, () => {
            console.log(`CollabSphere backend is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
