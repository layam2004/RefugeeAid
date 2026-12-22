import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import authRoutes from "./routes/auth";
import chatRoutes from "./routes/chat";
import emergencyRoutes from "./routes/emergency";
import resourceRoutes from "./routes/resources";
import locationRoutes from "./routes/location";
import adminRoutes from "./routes/admin";
import debugRoutes from "./routes/debug";
import jobRoutes from "./routes/jobs";
import medicalRoutes from "./routes/medical";

const app = express();

// 🌐 CORS setup
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((s) => s.trim())
  : [];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      // Allow all in development
      if (process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }

      // Restrict in production
      if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["X-Search-Source", "X-Search-Radius-Meters", "X-Search-Partial"],
  }),
);

// 📦 Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ ROOT ROUTE (fix for "Cannot GET /")
app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    message: "Backend is running 🚀",
    timestamp: new Date(),
  });
});

// ✅ Health check route
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "API is healthy",
    timestamp: new Date(),
    env: process.env.NODE_ENV || "development",
  });
});

// 🔗 Routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/location", locationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/debug", debugRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/medical", medicalRoutes);

// ❌ 404 handler (optional but clean)
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ⚠️ Global error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("[Error]", err.message);
    res.status(500).json({
      message: err.message || "Internal server error",
    });
  },
);

export default app;
