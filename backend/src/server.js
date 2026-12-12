import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import songRoutes from "./routes/songRoutes.js";
import lyricsRoutes from "./routes/lyricsRoutes.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDirectory = path.resolve(__dirname, "../uploads");
const audioDirectory = path.join(uploadsDirectory, "audio");
const artworkDirectory = path.join(uploadsDirectory, "artwork");

// Keep the old audio directory mounted as a fallback so existing catalog
// entries continue working while legacy files are migrated.
const legacyAudioDirectory = path.resolve(
  __dirname,
  "../../alignment-worker/uploads"
);

// CORS must run before audio and API routes.
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  })
);

app.use(express.json());

// Persistent uploads for the new admin workflow.
app.use("/audio", express.static(audioDirectory));
app.use("/artwork", express.static(artworkDirectory));

// Backward compatibility for audio files uploaded before this migration.
app.use("/audio", express.static(legacyAudioDirectory));

// API ROUTES
app.use("/api/songs", songRoutes);
app.use("/api/lyrics", lyricsRoutes);

// HEALTH CHECK
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "LYRIFLUX backend is running!",
  });
});

const startServer = async () => {
  await fs.mkdir(audioDirectory, { recursive: true });
  await fs.mkdir(artworkDirectory, { recursive: true });
  await connectDB();

  const PORT = process.env.PORT || 4000;

  app.listen(PORT, () => {
    console.log(`LYRIFLUX API running at http://localhost:${PORT}`);
  });
};

startServer();
