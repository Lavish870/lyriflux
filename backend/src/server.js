
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import songRoutes from "./routes/songRoutes.js";
import lyricsRoutes from "./routes/lyricsRoutes.js";

const app = express();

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
