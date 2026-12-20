import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";

dotenv.config();

const app = express();
let databasePromise;
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((url) => url.trim())
  : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "2mb" }));

async function ensureDatabase() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing.");
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing.");
  if (!databasePromise) databasePromise = mongoose.connect(process.env.MONGO_URI);
  await databasePromise;
}

app.use(async (_req, _res, next) => {
  try {
    await ensureDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  const status =
    error.code === 11000
      ? 409
      : error.status ||
        (error.name === "ValidationError" || error.name === "CastError" ? 400 : 500);
  const message =
    error.code === 11000
      ? "This email is already registered."
      : status === 500
        ? "Server error"
        : error.message;
  res.status(status).json({
    message,
  });
});

async function startServer() {
  await ensureDatabase();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Backend running on port ${port}`));
}

if (!process.env.VERCEL) {
  startServer().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}

export default app;
