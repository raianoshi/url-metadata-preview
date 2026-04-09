const express = require("express");
const axios = require("axios");
const cheerio = require("cheerio");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 5001;
const HISTORY_FILE = "history.json";

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Load history from file
function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      return JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
    }
  } catch (err) {
    console.error("Error loading history:", err);
  }
  return [];
}

// Save history to file
function saveHistory(history) {
  try {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
  } catch (err) {
    console.error("Error saving history:", err);
  }
}

// Add to history
function addToHistory(data) {
  const history = loadHistory();
  const entry = {
    ...data,
    timestamp: new Date().toISOString(),
    id: Date.now()
  };
  history.unshift(entry);
  saveHistory(history);
}

// API endpoint
app.post("/preview", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    const response = await axios.get(url);
    const html = response.data;

    const $ = cheerio.load(html);

    const getMeta = (name) =>
      $(`meta[property='${name}']`).attr("content") ||
      $(`meta[name='${name}']`).attr("content");

    const data = {
      title: getMeta("og:title") || $("title").text(),
      description: getMeta("og:description") || getMeta("description"),
      image: getMeta("og:image"),
      url,
    };

    addToHistory(data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch URL" });
  }
});

// Get history
app.get("/history", (req, res) => {
  const history = loadHistory();
  res.json(history);
});

// Clear history
app.delete("/history", (req, res) => {
  saveHistory([]);
  res.json({ message: "History cleared" });
});

// Delete a single history entry
app.delete("/history/:id", (req, res) => {
  const history = loadHistory();
  const filtered = history.filter(item => item.id !== parseInt(req.params.id));
  saveHistory(filtered);
  res.json({ message: "Entry deleted" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});