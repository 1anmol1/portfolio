const mongoose = require("mongoose");
const ActivityLog = require("../backend/models/ActivityLog");
const { verifyToken, extractBearer } = require("../backend/middleware/auth");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ message: "Method not allowed" });

  if (!verifyToken(extractBearer(req))) {
    return res.status(401).json({ message: "Unauthorized." });
  }

  try {
    if (!process.env.MONGO_URI) return res.status(200).json([]);
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGO_URI);
    }
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(60).lean();
    return res.status(200).json(logs);
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    return res.status(500).json({ message: "Failed to load activity logs." });
  }
};
