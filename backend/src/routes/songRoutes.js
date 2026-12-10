
import express from "express";
import Song from "../models/Song.js";

const router = express.Router();

// GET: Fetch all songs for the Lyrics Editor (published + drafts)
router.get("/editor", async (req, res) => {
  try {
    const songs = await Song.find({})
      .sort({ createdAt: -1 });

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
    const songs = await Song.find({ isPublished: true })
      .sort({ createdAt: -1 });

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

// POST: Add a new song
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
