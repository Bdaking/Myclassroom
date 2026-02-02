// classroom-backend/src/index.ts

import AgentAPI from "apminsight";
AgentAPI.config();

import express from "express";
import subjectsRouter from "./routes/subjects";
import aiRoutes from "./routes/ai";
import cors from "cors";
import dotenv from "dotenv";
import securityMiddleware from "./middleware/security";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import usersRouter from "./routes/users.js";
import classesRouter from "./routes/classes.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// --- Debug Environment Check ---
console.log("🔧 Environment check:");
console.log("   PORT:", PORT);
console.log("   FRONTEND_URL:", process.env.FRONTEND_URL);
// Now checking for GEMINI_API_KEY instead of OPENAI
console.log("   GEMINI_API_KEY exists:", !!process.env.GEMINI_API_KEY);

if (!process.env.FRONTEND_URL) {
  console.warn(
    "⚠️  FRONTEND_URL is not set in .env file, defaulting to localhost:5173",
  );
}

// --- Middleware ---
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);
app.all("/api/auth/{*splat}", toNodeHandler(auth));
app.use(express.json());
app.use(securityMiddleware);

// --- Routes ---
app.use("/api/subjects", subjectsRouter);
app.use("/api/ai", aiRoutes);
app.use("/api/users", usersRouter);
app.use("/api/classes", classesRouter);

app.get("/", (req, res) => {
  res.send("Hello, Welcome to the classroom API");
});

// Health check endpoint updated for Gemini
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    gemini_configured: !!process.env.GEMINI_API_KEY, // Changed from openai_configured
    frontend_url: process.env.FRONTEND_URL,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running at http://localhost:${PORT}`);
  console.log(
    `🌐 Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:5173"}`,
  );
  // Log message updated for Gemini
  console.log(
    `🤖 Gemini API configured: ${process.env.GEMINI_API_KEY ? "Yes ✓" : "No ✗"}`,
  );
});
