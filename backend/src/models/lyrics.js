
import mongoose from "mongoose";

const wordSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },

    start: {
      type: Number,
      required: true,
      min: 0,
    },

    end: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator(value) {
          return value > this.start;
        },
        message: "Word end time must be greater than start time.",
      },
    },

    lineId: {
      type: Number,
      required: true,
      min: 0,
    },

    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },
  },
  { _id: false }
);

const lyricsSchema = new mongoose.Schema(
  {
    songId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Song",
      required: true,
      unique: true,
    },

    language: {
      type: String,
      default: "en",
    },

    source: {
      type: String,
      enum: ["manual", "automatic", "provider"],
      default: "automatic",
    },

    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },

    words: {
      type: [wordSchema],
      default: [],
    },

    validation: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const Lyrics = mongoose.model("Lyrics", lyricsSchema);

export default Lyrics;
