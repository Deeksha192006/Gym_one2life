import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import multer from "multer";

import authRoutes from "./routes/authRoutes.js";
import inquiryRoutes from "./routes/inquiryRoutes.js";
import trainerRoutes from "./routes/trainerRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import membershipRoutes from "./routes/membershipRoutes.js";
import groupClassRoutes from "./routes/groupClassRoutes.js";
import ptRoutes from "./routes/ptRoutes.js";
import subRoutes from "./routes/subscriptionRoutes.js";
import followupRoutes from "./routes/followupRoutes.js";
import gymBillRoutes from "./routes/gymBillRoutes.js";
import packageRoutes from "./routes/packageRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import trainerPayslipRoutes from "./routes/trainerPayslipRoutes.js";

// ✅ Fix __dirname usage in ES modules & load .env reliably
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json());

// ✅ Set up multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage });

// ✅ Serve static uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/trainers", trainerRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/memberships", membershipRoutes);
app.use("/api/groupclasses", groupClassRoutes);
app.use("/api/personaltrainings", ptRoutes);
app.use("/api/pts", ptRoutes);
app.use("/api/subscriptions", subRoutes);
app.use("/api/followups", followupRoutes);
app.use("/api/gymbill", gymBillRoutes);
app.use("/api/gymbills", gymBillRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/trainer-payslips", trainerPayslipRoutes);
app.use("/api/payslips", trainerPayslipRoutes);

// ✅ Serve static frontend build if dist folder exists
const frontendDist = path.join(__dirname, "../frontend/dist");
const localDist = path.join(__dirname, "dist");

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api") && !req.path.startsWith("/uploads")) {
      return res.sendFile(path.join(frontendDist, "index.html"));
    }
    next();
  });
} else if (fs.existsSync(localDist)) {
  app.use(express.static(localDist));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api") && !req.path.startsWith("/uploads")) {
      return res.sendFile(path.join(localDist, "index.html"));
    }
    next();
  });
}

// Database connection and server startup
console.log("Connecting to MongoDB:", process.env.MONGO_URI ? "URI provided" : "ERROR: MONGO_URI is missing");

try {
  const conn = await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`✅ MongoDB Connected to Atlas (${conn.connection.name})`);

  const PORT = process.env.PORT || 5100;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
} catch (err) {
  console.error("❌ MongoDB Connection Failed:", err);
  process.exit(1);
}

