const mongoose = require("mongoose");

const ResumeAssetSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "primary" },
    filename: { type: String, default: "Anmol_Patil_Resume.pdf" },
    contentType: { type: String, default: "application/pdf" },
    data: { type: Buffer, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.ResumeAsset || mongoose.model("ResumeAsset", ResumeAssetSchema);
