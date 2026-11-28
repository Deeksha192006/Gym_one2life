import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

import dotenv from "dotenv";
dotenv.config();

/* ======================
   CONFIG (EDIT HERE)
====================== */

const APP_CONFIG = {
  MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/one2life",

  ADMIN: {
    username: "admin",
    password: "admin123",
  },
};

/* ======================
   RUN SCRIPT
====================== */

const run = async () => {
  try {
    // 🔗 Connect DB
    await mongoose.connect(APP_CONFIG.MONGO_URI);
    console.log("✅ MongoDB Connected");

    // 👤 Create admin if not exists
    const adminExists = await User.findOne({
      username: APP_CONFIG.ADMIN.username,
    });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash(
        APP_CONFIG.ADMIN.password,
        10
      );

      await User.create({
        username: APP_CONFIG.ADMIN.username,
        password: hashedPassword,
      });

      console.log("✅ Admin user created");
    } else {
      console.log("ℹ️ Admin already exists");
    }

    // ✅ Close DB & exit
    await mongoose.disconnect();
    console.log("🚪 DB connection closed");
    process.exit(0);
  } catch (error) {
    console.error("❌ Script failed:", error.message);
    process.exit(1);
  }
};

// ▶️ RUN DIRECTLY
run();
