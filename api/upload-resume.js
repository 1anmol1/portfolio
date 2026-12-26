const path = require("path");
const mongoose = require("mongoose");
const ResumeAsset = require("../backend/models/ResumeAsset");
const { verifyToken, extractBearer } = require("../backend/middleware/auth");

const MAX_RESUME_BYTES = 10 * 1024 * 1024;
const PortfolioSchema = new mongoose.Schema({}, { strict: false });
const Portfolio = mongoose.models.Portfolio || mongoose.model("Portfolio", PortfolioSchema);

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  if (!verifyToken(extractBearer(req))) {
    return res.status(401).json({ message: "Unauthorized." });
  }

  try {
    if (!process.env.MONGO_URI) {
      return res.status(503).json({ message: "MONGO_URI is not configured." });
    }
    const { dataUrl, filename = "Anmol_Patil_Resume.pdf" } = req.body || {};
    const match = typeof dataUrl === "string" && dataUrl.match(/^data:application\/pdf;base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ message: "Only PDF resume files are allowed." });
    }
    const buffer = Buffer.from(match[1], "base64");
    if (buffer.length === 0 || buffer.length > MAX_RESUME_BYTES) {
      return res.status(400).json({ message: "Resume PDF must be under 10 MB." });
    }
    if (buffer.slice(0, 5).toString("ascii") !== "%PDF-") {
      return res.status(400).json({ message: "Uploaded file is not a valid PDF." });
    }

    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGO_URI);
    }

    const safeName =
      path
        .basename(filename, path.extname(filename))
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .slice(0, 60) + ".pdf";

    await ResumeAsset.findOneAndUpdate(
      { key: "primary" },
      {
        $set: {
          key: "primary",
          filename: safeName,
          contentType: "application/pdf",
          data: buffer,
          size: buffer.length,
        },
      },
      { upsert: true, new: true }
    );

    const url = `/api/resume?v=${Date.now()}`;
    await Portfolio.updateOne({}, { $set: { "contact.resume": url } });

    return res.status(200).json({ url, filename: safeName, size: buffer.length });
  } catch (error) {
    console.error("Resume upload error:", error);
    return res.status(500).json({ message: "Failed to upload resume PDF." });
  }
};
