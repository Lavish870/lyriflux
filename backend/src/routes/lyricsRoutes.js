
import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import {
  Agent,
  fetch as undiciFetch,
  FormData as UndiciFormData,
} from "undici";

import Song from "../models/Song.js";
import Lyrics from "../models/lyrics.js";

const router = express.Router();

const workerDispatcher = new Agent({
  headersTimeout: 30 * 60 * 1000,
  bodyTimeout: 30 * 60 * 1000,
});

// Audio upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    const allowedExtensions = [".mp3", ".wav", ".m4a", ".flac"];
    const extension = file.originalname
      .slice(file.originalname.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      return callback(new Error("Unsupported audio format."));
    }

    callback(null, true);
  },
});

// Lyrics JSON upload configuration
const lyricsUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    const extension = file.originalname
      .slice(file.originalname.lastIndexOf("."))
      .toLowerCase();

    if (extension !== ".json") {
      return callback(new Error("Please upload a .json file."));
    }

    callback(null, true);
  },
});

// PROCESS AUDIO USING PYTHON WORKER
router.post(
  "/process/:songId",
  upload.single("audio"),
  async (req, res) => {
    try {
      const { songId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(songId)) {
        return res.status(400).json({
          message: "Invalid song ID.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "Please upload an audio file.",
        });
      }

      const song = await Song.findById(songId);

      if (!song) {
        return res.status(404).json({
          message: "Song not found.",
        });
      }

      const workerUrl =
        process.env.ALIGNMENT_WORKER_URL || "http://127.0.0.1:8000";

      const formData = new UndiciFormData();

      const audioBlob = new Blob(
        [req.file.buffer],
        { type: req.file.mimetype }
      );

      formData.append("file", audioBlob, req.file.originalname);

      const workerResponse = await undiciFetch(
        `${workerUrl}/process`,
        {
          method: "POST",
          body: formData,
          dispatcher: workerDispatcher,
          headersTimeout: 30 * 60 * 1000,
          bodyTimeout: 30 * 60 * 1000,
          signal: AbortSignal.timeout(35 * 60 * 1000),
        }
      );

      const result = await workerResponse.json();

      if (!workerResponse.ok) {
        return res.status(502).json({
          message: "Python alignment worker failed.",
          error: result.detail || "Unknown worker error.",
        });
      }

      if (!Array.isArray(result.words) || result.words.length === 0) {
        return res.status(422).json({
          message: "No aligned lyrics were returned.",
        });
      }

      const lyrics = await Lyrics.findOneAndUpdate(
        { songId: song._id },
        {
          songId: song._id,
          language: result.language || "en",
          source: "automatic",
          status: "completed",
          words: result.words,
          validation: result.validation || {},
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

      song.lyricsId = lyrics._id;
      await song.save();

      return res.status(200).json({
        message: "Lyrics generated and saved successfully.",
        jobId: result.jobId,
        songId: song._id,
        lyricsId: lyrics._id,
        language: lyrics.language,
        totalWords: lyrics.words.length,
        validation: lyrics.validation,
      });
    } catch (error) {
      console.error("Lyrics Processing Error:", error);

      return res.status(500).json({
        message: "Failed to process song lyrics.",
        error: error.message,
      });
    }
  }
);

// IMPORT WORD-SYNCED LYRICS FROM A JSON FILE
router.post(
  "/import/:songId",
  lyricsUpload.single("lyrics"),
  async (req, res) => {
    try {
      const { songId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(songId)) {
        return res.status(400).json({
          message: "Invalid song ID.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "Please upload a lyrics JSON file using the 'lyrics' field.",
        });
      }

      const song = await Song.findById(songId);

      if (!song) {
        return res.status(404).json({
          message: "Song not found.",
        });
      }

      let importedData;

      try {
        const jsonText = req.file.buffer
          .toString("utf8")
          .replace(/^\uFEFF/, "");

        importedData = JSON.parse(jsonText);
      } catch {
        return res.status(400).json({
          message: "The uploaded file contains invalid JSON.",
        });
      }

      if (
        !importedData ||
        !Array.isArray(importedData.words) ||
        importedData.words.length === 0
      ) {
        return res.status(400).json({
          message: "The JSON file must contain a non-empty words array.",
        });
      }

      const words = [];

      for (let i = 0; i < importedData.words.length; i++) {
        const word = importedData.words[i];

        const text = String(word.text ?? "").trim();
        const start = Number(word.start);
        const end = Number(word.end);
        const lineId = Number(word.lineId ?? 0);

        const confidence =
          word.confidence == null
            ? null
            : Number(word.confidence);

        if (
          !text ||
          !Number.isFinite(start) ||
          !Number.isFinite(end) ||
          !Number.isInteger(lineId) ||
          start < 0 ||
          end <= start ||
          lineId < 0 ||
          (
            confidence !== null &&
            (
              !Number.isFinite(confidence) ||
              confidence < 0 ||
              confidence > 1
            )
          )
        ) {
          return res.status(400).json({
            message: `Invalid word data at index ${i}.`,
            word,
          });
        }

        if (
          i > 0 &&
          start < Number(importedData.words[i - 1].start)
        ) {
          return res.status(400).json({
            message: `Words are not sorted by start time at index ${i}.`,
          });
        }

        words.push({
          text,
          start,
          end,
          lineId,
          confidence,
        });
      }

      const lyrics = await Lyrics.findOneAndUpdate(
        { songId: song._id },
        {
          songId: song._id,
          language: importedData.language || "mixed",
          source: "manual",
          status: "completed",
          words,
          validation: importedData.validation || {},
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

      song.lyricsId = lyrics._id;
      await song.save();

      return res.status(200).json({
        success: true,
        message: "Lyrics JSON imported successfully.",
        songId: song._id,
        lyricsId: lyrics._id,
        title: song.title,
        totalWords: lyrics.words.length,
        language: lyrics.language,
      });
    } catch (error) {
      console.error("Lyrics JSON Import Error:", error);

      return res.status(500).json({
        message: "Failed to import lyrics JSON.",
        error: error.message,
      });
    }
  }
);

// GET LYRICS
router.get("/:songId", async (req, res) => {
  try {
    const { songId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(songId)) {
      return res.status(400).json({
        message: "Invalid song ID.",
      });
    }

    const lyrics = await Lyrics.findOne({ songId });

    if (!lyrics) {
      return res.status(404).json({
        message: "Lyrics not found.",
      });
    }

    return res.status(200).json(lyrics);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch lyrics.",
      error: error.message,
    });
  }
});

// CREATE OR UPDATE LYRICS MANUALLY
router.put("/:songId", async (req, res) => {
  try {
    const { songId } = req.params;
    const { words, language } = req.body;

    if (!mongoose.Types.ObjectId.isValid(songId)) {
      return res.status(400).json({
        message: "Invalid song ID.",
      });
    }

    const song = await Song.findById(songId);

    if (!song) {
      return res.status(404).json({
        message: "Song not found.",
      });
    }

    if (!Array.isArray(words)) {
      return res.status(400).json({
        message: "A words array is required.",
      });
    }

    for (let i = 0; i < words.length; i++) {
      const word = words[i];

      if (
        typeof word.text !== "string" ||
        !word.text.trim() ||
        typeof word.start !== "number" ||
        typeof word.end !== "number" ||
        !Number.isInteger(word.lineId) ||
        word.start < 0 ||
        word.end <= word.start ||
        word.lineId < 0
      ) {
        return res.status(400).json({
          message: `Invalid word data at index ${i}.`,
        });
      }

      if (
        i > 0 &&
        word.start < words[i - 1].start
      ) {
        return res.status(400).json({
          message: "Words must be sorted by start time.",
        });
      }
    }

    const existingLyrics = await Lyrics.findOne({ songId });

    const lyrics = await Lyrics.findOneAndUpdate(
      { songId },
      {
        songId,
        words,
        language: language || existingLyrics?.language || "en",
        source: "manual",
        status: "completed",
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    song.lyricsId = lyrics._id;
    await song.save();

    return res.status(200).json({
      message: "Lyrics saved successfully.",
      lyrics,
    });
  } catch (error) {
    console.error("Save Lyrics Error:", error);

    return res.status(500).json({
      message: "Failed to save lyrics.",
      error: error.message,
    });
  }
});

export default router;
