
import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  })
);

app.use(express.json());

// Upload folder
const uploadDir = path.join(process.cwd(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

// Allowed audio formats
const allowedExtensions = [".mp3", ".wav", ".m4a", ".ogg"];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      return cb(new Error("Unsupported audio format"));
    }

    cb(null, true);
  },
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "LYRIFLUX backend is running!",
  });
});

// Audio upload API
app.post("/api/songs/upload", upload.single("audio"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select an audio file.",
    });
  }

  res.status(201).json({
    success: true,
    message: "Audio uploaded successfully!",
    file: {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      path: req.file.path,
    },
  });
});

// Upload error handler
app.use((err, req, res, next) => {
  res.status(400).json({
    success: false,
    message: err.message || "Upload failed.",
  });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`LYRIFLUX API running at http://localhost:${PORT}`);
});
