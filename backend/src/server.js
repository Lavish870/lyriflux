
import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  })
);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "LYRIFLUX backend is running!",
  });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`LYRIFLUX API running at http://localhost:${PORT}`);
});
