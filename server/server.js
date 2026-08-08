import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./config/db.js";

import blogRoutes from "./routes/blogs.js";

dotenv.config();

const app = express();

// Middleware
// Build the CORS allow-list. CLIENT_URL is the production frontend origin
// (set in Render env). localhost:5173 is the local dev origin. Any env var
// that is unset/empty is filtered out so it never becomes an invalid entry.
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin (e.g. curl/Postman/server-to-server)
      // and any origin present in the allow-list.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Disallowed origin — reject with a 403 instead of throwing.
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json());

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Exploring Myself API is running" });
});

// API routes
app.use("/api/blogs", blogRoutes);

// 404 handler for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API route not found" });
});

// Central error handler (production-safe — never leaks internals)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const isProduction = process.env.NODE_ENV === "production";
  const status = err.status || 500;
  console.error(`[ERROR] ${req.method} ${req.originalUrl} -> ${status}: ${err.message}`);
  res.status(status).json({
    success: false,
    message: isProduction ? "Something went wrong on the server." : err.message,
  });
});

// Connect to MongoDB, then start the server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
});
