const { isUsingDefaultPassword } = require("../backend/middleware/auth");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const hasCloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

  return res.status(200).json({
    status: "ok",
    dbConnected: Boolean(process.env.MONGO_URI),
    storageMode: hasCloudinary ? "cloudinary" : "inline",
    defaultPasswordWarning: isUsingDefaultPassword(),
  });
};
