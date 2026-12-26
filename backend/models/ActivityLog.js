const mongoose = require("mongoose");

const ActivityLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    summary: { type: String, required: true },
    details: { type: String, default: "" },
    actor: { type: String, default: "admin" },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.ActivityLog || mongoose.model("ActivityLog", ActivityLogSchema);
