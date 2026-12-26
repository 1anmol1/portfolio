const mongoose = require("mongoose");

const PortfolioSchema = new mongoose.Schema(
  {
    siteTitle: String,
    brandText: String,
    defaultTheme: { type: String, default: "light" },
    name: String,
    title: String,
    role: String,
    tagline: String,
    location: String,
    availabilityBadge: String,
    phone: String,
    summary: String,
    about: String,
    sectionPhotos: { type: Object, default: {} },
    sections: { type: Array, default: [] },
    navbar: { type: Array, default: [] },
    stats: { type: mongoose.Schema.Types.Mixed, default: [] },
    education: { type: Array, default: [] },
    experience: { type: Array, default: [] },
    projects: { type: Array, default: [] },
    skillGroups: { type: Array, default: [] },
    skills: { type: Object, default: {} },
    achievements: { type: Array, default: [] },
    customSections: { type: Array, default: [] },
    contact: { type: Object, default: {} },
    footer: { type: Object, default: {} },
  },
  { strict: false, timestamps: true }
);

module.exports =
  mongoose.models.Portfolio || mongoose.model("Portfolio", PortfolioSchema);
