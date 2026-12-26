const mongoose = require("mongoose");
const ResumeAsset = require("../backend/models/ResumeAsset");

module.exports = async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") return res.status(405).send("Method not allowed");

  try {
    if (!process.env.MONGO_URI) return res.status(404).send("Resume not available.");
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGO_URI);
    }
    const asset = await ResumeAsset.findOne({ key: "primary" });
    if (!asset || !asset.data) return res.status(404).send("No uploaded resume found.");

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${asset.filename || "Resume.pdf"}"`);
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.status(200).send(asset.data);
  } catch (error) {
    console.error("Error serving resume:", error);
    return res.status(500).send("Failed to load resume.");
  }
};
