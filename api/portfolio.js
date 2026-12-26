const mongoose = require("mongoose");
const defaultPortfolioData = require("../backend/models/defaultPortfolioData");
const { verifyToken, extractBearer } = require("../backend/middleware/auth");

const PortfolioSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const Portfolio = mongoose.models.Portfolio || mongoose.model("Portfolio", PortfolioSchema);

const setCors = (res) => {
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Requested-With"
  );
};

module.exports = async (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const MONGO_URI = process.env.MONGO_URI;
    if (!MONGO_URI) {
      if (req.method === "GET") {
        return res.status(200).json({
          ...defaultPortfolioData,
          _meta: { source: "default", dbConnected: false },
        });
      }
      return res.status(503).json({
        message: "MONGO_URI is not configured in environment variables.",
        dbConnected: false,
      });
    }

    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(MONGO_URI);
    }

    if (req.method === "GET") {
      let data = await Portfolio.findOne();
      if (!data) {
        data = await Portfolio.create(defaultPortfolioData);
      }
      const obj = typeof data.toObject === "function" ? data.toObject() : { ...data };
      delete obj.__v;
      return res.status(200).json({
        ...obj,
        _meta: { source: "mongodb", dbConnected: true },
      });
    }

    if (req.method === "PUT") {
      const token = extractBearer(req);
      if (!verifyToken(token)) {
        return res.status(401).json({ message: "Unauthorized." });
      }
      const incoming = { ...(req.body || {}) };
      delete incoming._id;
      delete incoming.__v;
      delete incoming._meta;
      delete incoming.createdAt;
      delete incoming.updatedAt;

      const existing = await Portfolio.findOne();
      const updated = existing
        ? await Portfolio.findByIdAndUpdate(
            existing._id,
            { $set: incoming },
            { new: true, runValidators: false }
          )
        : await Portfolio.create(incoming);

      const obj = typeof updated.toObject === "function" ? updated.toObject() : { ...updated };
      delete obj.__v;
      return res.status(200).json({
        ...obj,
        _meta: { source: "mongodb", dbConnected: true },
      });
    }

    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    console.error("Error in portfolio serverless function:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
