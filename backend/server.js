require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { analyzeFood } = require("./openrouterService");

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(cors());
app.use(express.json({ limit: "20mb" }));

// Multer: store in memory for base64 conversion
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, WebP and GIF images are allowed"));
    }
  },
});

// --- Predictions DB helpers ---
const DB_PATH = path.join(__dirname, "data", "predictions.json");

function readPredictions() {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function savePrediction(entry) {
  const predictions = readPredictions();
  predictions.unshift(entry); // newest first
  // Keep last 100 predictions
  const trimmed = predictions.slice(0, 100);
  fs.writeFileSync(DB_PATH, JSON.stringify(trimmed, null, 2));
}

// --- Routes ---

/**
 * POST /api/analyze
 * Accepts multipart image upload, analyzes freshness via OpenRouter Vision
 */
app.post("/api/analyze", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    const base64 = req.file.buffer.toString("base64");
    const mimeType = req.file.mimetype;

    console.log(
      `[${new Date().toISOString()}] Analyzing image: ${req.file.originalname} (${(req.file.size / 1024).toFixed(1)} KB)`
    );

    const result = await analyzeFood(base64, mimeType);

    // Build prediction record
    const prediction = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      timestamp: new Date().toISOString(),
      filename: req.file.originalname,
      fileSize: req.file.size,
      result,
    };

    // Persist
    savePrediction(prediction);

    console.log(
      `[${new Date().toISOString()}] Analysis complete: ${result.food_items.length} item(s) detected`
    );

    return res.json(prediction);
  } catch (err) {
    console.error("Analysis error:", err.message);
    return res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/history
 * Returns prediction history
 */
app.get("/api/history", (_req, res) => {
  try {
    const predictions = readPredictions();
    return res.json(predictions);
  } catch (err) {
    return res.status(500).json({ error: "Failed to read history" });
  }
});

/**
 * DELETE /api/history
 * Clears prediction history
 */
app.delete("/api/history", (_req, res) => {
  try {
    fs.writeFileSync(DB_PATH, "[]");
    return res.json({ message: "History cleared" });
  } catch (err) {
    return res.status(500).json({ error: "Failed to clear history" });
  }
});

/**
 * GET /api/health
 */
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// --- Global error handler ---
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File too large. Max 10 MB." });
    }
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: err.message || "Internal server error" });
});

// --- Start ---
app.listen(PORT, () => {
  console.log(`\n  🍎 Food Freshness API running on http://localhost:${PORT}`);
  console.log(`  📡 Health check: http://localhost:${PORT}/api/health\n`);
});
