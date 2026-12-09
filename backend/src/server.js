
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import songRoutes from "./routes/songRoutes.js";
import lyricsRoutes from "./routes/lyricsRoutes.js";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const audioDirectory = path.resolve(
  __dirname,
  "../../alignment-worker/uploads"
);

app.use("/audio", express.static(audioDirectory));

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  })
);

app.use(express.json());
app.use("/api/songs", songRoutes);
app.use("/api/lyrics", lyricsRoutes);

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "LYRIFLUX backend is running!",
  });
});

const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 4000;

  app.listen(PORT, () => {
    console.log(`LYRIFLUX API running at http://localhost:${PORT}`);
  });
};

startServer();
