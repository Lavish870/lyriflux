
import express from "express";
import mongoose from "mongoose";
import Lyrics from "../models/lyrics.js";
import Song from "../models/Song.js";

const router = express.Router();

// GET: Fetch lyrics for a song
router.get("/:songId", async (req, res) => {
  try {
    const { songId } = req.params;

    if (!mongoose.isValidObjectId(songId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid song ID.",
      });
    }

    const lyrics = await Lyrics.findOne({ songId });

    if (!lyrics) {
      return res.status(404).json({
        success: false,
        message: "Lyrics not found for this song.",
      });
    }

    res.json({
      success: true,
      lyrics,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch lyrics.",
    });
  }
});

// PUT: Create or update word-level lyrics
router.put("/:songId", async (req, res) => {
  try {
    const { songId } = req.params;
    const { words, language, source } = req.body;

    if (!mongoose.isValidObjectId(songId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid song ID.",
      });
    }

    const song = await Song.findById(songId);

    if (!song) {
      return res.status(404).json({
        success: false,
        message: "Song not found.",
      });
    }

    if (!Array.isArray(words) || words.length === 0) {
      return res.status(400).json({
        success: false,
        message: "A non-empty words array is required.",
      });
    }

    // Validate chronological order
    for (let i = 0; i < words.length; i++) {
      const word = words[i];

      if (
        !word.text?.trim() ||
        !Number.isFinite(word.start) ||
        !Number.isFinite(word.end) ||
        !Number.isInteger(word.lineId) ||
        word.start < 0 ||
        word.end <= word.start ||
        word.lineId < 0
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid word data at index ${i}.`,
        });
      }

      if (i > 0 && word.start < words[i - 1].start) {
        return res.status(400).json({
          success: false,
          message: "Words must be sorted by start timestamp.",
        });
      }
    }

    const lyrics = await Lyrics.findOneAndUpdate(
      { songId },
      {
        songId,
        words,
        language: language || "en",
        source: source || "automatic",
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

    res.status(200).json({
      success: true,
      message: "Lyrics saved successfully!",
      lyrics,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to save lyrics.",
    });
  }
});

export default router;
