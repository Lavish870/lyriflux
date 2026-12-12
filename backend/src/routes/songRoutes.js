import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import Song from "../models/Song.js";
import Lyrics from "../models/lyrics.js";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".m4a", ".flac"]);
const ARTWORK_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 3,
    fields: 10,
  },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (file.fieldname === "audio" && AUDIO_EXTENSIONS.has(extension)) {
      return callback(null, true);
    }

    if (file.fieldname === "artwork" && ARTWORK_EXTENSIONS.has(extension)) {
      return callback(null, true);
    }

    if (file.fieldname === "lyrics" && extension === ".json") {
      return callback(null, true);
    }

    callback(new Error(`Unsupported file type for "${file.fieldname}".`));
  },
});

function requireAdminUpload(req, res, next) {
  const configuredToken = process.env.ADMIN_UPLOAD_TOKEN;
  const suppliedToken = req.get("x-admin-upload-token");

  if (!configuredToken) {
    return res.status(503).json({
      success: false,
      message: "Admin uploads are disabled. Configure ADMIN_UPLOAD_TOKEN first.",
    });
  }

  if (
    typeof suppliedToken !== "string" ||
    Buffer.byteLength(suppliedToken) !== Buffer.byteLength(configuredToken) ||
    !crypto.timingSafeEqual(
      Buffer.from(suppliedToken),
      Buffer.from(configuredToken)
    )
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid admin upload token.",
    });
  }

  next();
}

function parseLyricsJson(fileBuffer) {
  let importedData;

  try {
    const jsonText = fileBuffer.toString("utf8").replace(/^\uFEFF/, "");
    importedData = JSON.parse(jsonText);
  } catch {
    throw new Error("The uploaded lyrics file contains invalid JSON.");
  }

  if (
    !importedData ||
    !Array.isArray(importedData.words) ||
    importedData.words.length === 0
  ) {
    throw new Error("The lyrics JSON must contain a non-empty words array.");
  }

  const words = [];

  for (let i = 0; i < importedData.words.length; i++) {
    const word = importedData.words[i] || {};
    const text = String(word.text ?? "").trim();
    const start = Number(word.start);
    const end = Number(word.end);
    const lineId = Number(word.lineId ?? 0);
    const confidence =
      word.confidence == null ? null : Number(word.confidence);

    if (
      !text ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      !Number.isInteger(lineId) ||
      start < 0 ||
      end <= start ||
      lineId < 0 ||
      (confidence !== null &&
        (!Number.isFinite(confidence) ||
          confidence < 0 ||
          confidence > 1))
    ) {
      throw new Error(`Invalid lyric word data at index ${i}.`);
    }

    if (i > 0 && start < words[i - 1].start) {
      throw new Error(`Lyrics are not sorted by start time at index ${i}.`);
    }

    words.push({ text, start, end, lineId, confidence });
  }

  return {
    words,
    language:
      typeof importedData.language === "string" && importedData.language.trim()
        ? importedData.language.trim()
        : "mixed",
    validation:
      importedData.validation &&
      typeof importedData.validation === "object" &&
      !Array.isArray(importedData.validation)
        ? importedData.validation
        : {},
  };
}

// GET: Fetch all songs for the Lyrics Editor (published + drafts)
router.get("/editor", async (req, res) => {
  try {
    const songs = await Song.find({}).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: songs.length,
      songs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch editor songs.",
    });
  }
});

// GET: Fetch published songs for the public music library
router.get("/", async (req, res) => {
  try {
    const songs = await Song.find({ isPublished: true }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: songs.length,
      songs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch songs",
    });
  }
});

// POST: Upload a complete song package. Publication happens only after
// audio, artwork (if supplied), and word-synced lyrics are saved successfully.
router.post(
  "/admin-upload",
  requireAdminUpload,
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "artwork", maxCount: 1 },
    { name: "lyrics", maxCount: 1 },
  ]),
  async (req, res) => {
    const createdFiles = [];
    let song = null;
    let lyrics = null;

    try {
      const audioFile = req.files?.audio?.[0];
      const artworkFile = req.files?.artwork?.[0];
      const lyricsFile = req.files?.lyrics?.[0];

      const title = String(req.body.title || "").trim();
      const artist = String(req.body.artist || "").trim();
      const album = String(req.body.album || "").trim();
      const duration = Number(req.body.duration || 0);

      if (!title || !artist) {
        return res.status(400).json({
          success: false,
          message: "Song title and artist are required.",
        });
      }

      if (!audioFile || !lyricsFile || !artworkFile) {
        return res.status(400).json({
          success: false,
          message: "Audio, lyrics JSON, and album artwork files are all required.",
        });
      }

      if (!Number.isFinite(duration) || duration < 0) {
        return res.status(400).json({
          success: false,
          message: "Duration must be a valid non-negative number.",
        });
      }

      let parsedLyrics;
      try {
        parsedLyrics = parseLyricsJson(lyricsFile.buffer);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      const port = process.env.PORT || 4000;
      const publicApiUrl = (
        process.env.PUBLIC_API_URL || `http://localhost:${port}`
      ).replace(/\/+$/, "");

      const uploadsDirectory = path.resolve(__dirname, "../../uploads");
      const audioDirectory = path.join(uploadsDirectory, "audio");
      const artworkDirectory = path.join(uploadsDirectory, "artwork");
      await fs.mkdir(audioDirectory, { recursive: true });
      await fs.mkdir(artworkDirectory, { recursive: true });

      const audioFilename = `${crypto.randomUUID()}${path.extname(
        audioFile.originalname
      ).toLowerCase()}`;
      const audioPath = path.join(audioDirectory, audioFilename);
      await fs.writeFile(audioPath, audioFile.buffer);
      createdFiles.push(audioPath);

      let artworkUrl = "";
      if (artworkFile) {
        const artworkFilename = `${crypto.randomUUID()}${path.extname(
          artworkFile.originalname
        ).toLowerCase()}`;
        const artworkPath = path.join(artworkDirectory, artworkFilename);
        await fs.writeFile(artworkPath, artworkFile.buffer);
        createdFiles.push(artworkPath);
        artworkUrl = `${publicApiUrl}/artwork/${artworkFilename}`;
      }

      const audioUrl = `${publicApiUrl}/audio/${audioFilename}`;

      song = await Song.create({
        title,
        artist,
        album,
        artworkUrl,
        audioUrl,
        duration,
        isPublished: false,
      });

      lyrics = await Lyrics.create({
        songId: song._id,
        language: parsedLyrics.language,
        source: "manual",
        status: "completed",
        words: parsedLyrics.words,
        validation: parsedLyrics.validation,
      });

      song.lyricsId = lyrics._id;
      song.isPublished = true;
      await song.save();

      return res.status(201).json({
        success: true,
        message: "Song uploaded and published successfully.",
        song,
        lyrics: {
          id: lyrics._id,
          totalWords: lyrics.words.length,
          language: lyrics.language,
          status: lyrics.status,
        },
      });
    } catch (error) {
      console.error("Admin Song Upload Error:", error);

      if (lyrics?._id) {
        await Lyrics.findByIdAndDelete(lyrics._id).catch(() => {});
      }
      if (song?._id) {
        await Song.findByIdAndDelete(song._id).catch(() => {});
      }
      await Promise.all(
        createdFiles.map((filePath) => fs.unlink(filePath).catch(() => {}))
      );

      return res.status(500).json({
        success: false,
        message: "Song upload failed. The incomplete song was not published.",
        error: error.message,
      });
    }
  }
);

// POST: Add a song using an existing audio URL (legacy workflow)
router.post("/", async (req, res) => {
  try {
    const { title, artist, album, artworkUrl, audioUrl, duration } = req.body;

    if (!title || !artist || !audioUrl) {
      return res.status(400).json({
        success: false,
        message: "Title, artist and audio URL are required.",
      });
    }

    const song = await Song.create({
      title,
      artist,
      album,
      artworkUrl,
      audioUrl,
      duration,
    });

    res.status(201).json({
      success: true,
      message: "Song added successfully!",
      song,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add song.",
    });
  }
});

// PATCH: Publish a song
router.patch("/:id/publish", async (req, res) => {
  try {
    const song = await Song.findByIdAndUpdate(
      req.params.id,
      { isPublished: true },
      { new: true, runValidators: true }
    );

    if (!song) {
      return res.status(404).json({
        success: false,
        message: "Song not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Song published successfully!",
      song,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid song ID or publish request.",
    });
  }
});

export default router;
