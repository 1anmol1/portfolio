const mongoose = require("mongoose");

const ImageAssetSchema = new mongoose.Schema(
  {
    filename: { type: String, default: "image.webp" },
    contentType: { type: String, default: "image/webp" },
    data: { type: Buffer, required: true },
    size: { type: Number, required: true },
    folder: { type: String, default: "portfolio" },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.ImageAsset || mongoose.model("ImageAsset", ImageAssetSchema);
