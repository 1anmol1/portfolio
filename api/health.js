const mongoose = require("mongoose");
const { isUsingDefaultPassword } = require("../backend/middleware/auth");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "OPTIONS") return res.status(200).end();

  const hasCloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

  let dbConnected = false;
  let dbError = null;
  if (process.env.MONGO_URI) {
    try {
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
      }
      dbConnected = mongoose.connection.readyState === 1;
    } catch (err) {
      dbConnected = false;
      dbError = err.message || "Connection failed";
    }
  }

  return res.status(200).json({
    status: "ok",
    dbConnected,
    dbError: dbConnected ? null : dbError,
    storageMode: hasCloudinary ? "cloudinary" : "inline",
    defaultPasswordWarning: isUsingDefaultPassword(),
    envConfigured: {
      MONGO_URI: Boolean(process.env.MONGO_URI),
      ADMIN_USERNAME: Boolean(process.env.ADMIN_USERNAME),
      ADMIN_PASSWORD: Boolean(process.env.ADMIN_PASSWORD),
      ADMIN_TOKEN_SECRET: Boolean(process.env.ADMIN_TOKEN_SECRET),
    },
  });
};
