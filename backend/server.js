const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const crypto = require("crypto");
const Portfolio = require("./models/Portfolio");
const ResumeAsset = require("./models/ResumeAsset");
const ImageAsset = require("./models/ImageAsset");
const ActivityLog = require("./models/ActivityLog");
const defaultPortfolioData = require("./models/defaultPortfolioData");
const {
  signToken,
  verifyToken,
  extractBearer,
  requireAdmin,
  checkCredentials,
  isUsingDefaultPassword,
} = require("./middleware/auth");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

// Security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN ? process.env.ALLOWED_ORIGIN.split(",").map((s) => s.trim()) : true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "20mb" }));

const PORT = process.env.PORT || 5005;
const MONGO_URI = process.env.MONGO_URI;

const hasCloudinary = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

if (!MONGO_URI) {
  console.warn("MONGO_URI is not set. Running in default/in-memory preview mode.");
}

if (isUsingDefaultPassword()) {
  console.warn(
    "ADMIN_USERNAME / ADMIN_PASSWORD not set in backend/.env. Configure them before production deployment."
  );
}

const isDbConnected = () => mongoose.connection.readyState === 1;

const writeActivityLog = async ({ action, summary, details = "", actor = "admin" }) => {
  if (!isDbConnected()) return;
  try {
    await ActivityLog.create({ action, summary, details, actor });
  } catch (err) {
    console.warn("Activity log write failed:", err.message);
  }
};

const summarizeChangedKeys = (prevDoc, nextDoc) => {
  if (!prevDoc) return "Initial portfolio save";
  const prevObj = typeof prevDoc.toObject === "function" ? prevDoc.toObject() : prevDoc;
  const ignore = new Set(["_id", "__v", "_meta", "createdAt", "updatedAt"]);
  const changed = [];
  const keys = new Set([...Object.keys(prevObj || {}), ...Object.keys(nextDoc || {})]);
  for (const key of keys) {
    if (ignore.has(key)) continue;
    if (JSON.stringify(prevObj?.[key]) !== JSON.stringify(nextDoc?.[key])) {
      changed.push(key);
    }
  }
  return changed.length > 0 ? `Updated: ${changed.slice(0, 8).join(", ")}${changed.length > 8 ? ` (+${changed.length - 8} more)` : ""}` : "No field changes detected";
};

const stripMongoMeta = (doc) => {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

const stripDangerousKeys = (input) => {
  if (Array.isArray(input)) return input.map(stripDangerousKeys);
  if (input && typeof input === "object") {
    const clean = {};
    for (const [k, v] of Object.entries(input)) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
      clean[k] = stripDangerousKeys(v);
    }
    return clean;
  }
  return input;
};

// Lightweight in-memory rate limiter for admin login
const loginAttempts = new Map();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 10;

const checkLoginRateLimit = (ip) => {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
};

const clearLoginRateLimit = (ip) => loginAttempts.delete(ip);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    dbConnected: isDbConnected(),
    storageMode: hasCloudinary() ? "cloudinary" : isDbConnected() ? "mongodb" : "unavailable",
    defaultPasswordWarning: isUsingDefaultPassword(),
  });
});

app.post("/api/auth/login", (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || "unknown";
  if (!checkLoginRateLimit(ip)) {
    return res.status(429).json({
      message: "Too many login attempts. Please wait 15 minutes and try again.",
    });
  }
  const { username, password } = req.body || {};
  if (!checkCredentials(username, password)) {
    return res.status(401).json({ message: "Invalid username or password." });
  }
  clearLoginRateLimit(ip);
  const token = signToken({ role: "admin", username: String(username || "").trim() });
  writeActivityLog({
    action: "LOGIN",
    summary: "Admin signed in",
    details: `IP: ${ip}`,
  });
  res.json({
    token,
    defaultPasswordWarning: isUsingDefaultPassword(),
  });
});

app.get("/api/auth/verify", (req, res) => {
  const token = extractBearer(req);
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ valid: false });
  }
  res.json({ valid: true, defaultPasswordWarning: isUsingDefaultPassword() });
});

app.get("/api/portfolio", async (req, res) => {
  try {
    if (!isDbConnected()) {
      res.setHeader("Cache-Control", "no-store");
      if (MONGO_URI) {
        return res.status(503).json({
          message: "Server is connecting to MongoDB. Please retry in a moment.",
          _meta: { source: "unavailable", dbConnected: false },
        });
      }
      return res.json({
        ...defaultPortfolioData,
        _meta: { source: "default", dbConnected: false },
      });
    }
    res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
    let data = await Portfolio.findOne();
    if (!data) {
      data = await Portfolio.create(defaultPortfolioData);
    }
    res.json({
      ...stripMongoMeta(data),
      _meta: { source: "mongodb", dbConnected: true },
    });
  } catch (error) {
    console.error("Error fetching portfolio data:", error);
    res.status(500).json({ message: "Server error while fetching portfolio." });
  }
});

app.get("/api/logs", requireAdmin, async (req, res) => {
  try {
    if (!isDbConnected()) return res.json([]);
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(60).lean();
    res.json(logs);
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    res.status(500).json({ message: "Failed to load activity logs." });
  }
});

const collectReferencedImageIds = (doc) => {
  const ids = new Set();
  if (!doc) return ids;
  const raw = JSON.stringify(doc);
  const re = /\/api\/images\/([a-fA-F0-9]{24})/g;
  let match;
  while ((match = re.exec(raw)) !== null) {
    ids.add(match[1]);
  }
  return ids;
};

const pruneOrphanImageAssets = async (savedDoc) => {
  if (!isDbConnected() || !savedDoc) return;
  try {
    const referenced = collectReferencedImageIds(savedDoc);
    const graceCutoff = new Date(Date.now() - 2 * 60 * 1000);
    const candidates = await ImageAsset.find(
      { createdAt: { $lt: graceCutoff } },
      { _id: 1 }
    ).lean();
    const toDelete = candidates
      .map((c) => String(c._id))
      .filter((id) => !referenced.has(id));
    if (toDelete.length > 0) {
      await ImageAsset.deleteMany({ _id: { $in: toDelete } });
    }
  } catch (err) {
    console.warn("Orphan image cleanup failed:", err.message);
  }
};

app.put("/api/portfolio", requireAdmin, async (req, res) => {
  try {
    const rawBody = req.body && typeof req.body === "object" ? req.body : {};
    const logMeta = rawBody._logAction ? String(rawBody._logAction) : "SAVE";
    const incoming = stripDangerousKeys({ ...rawBody });
    delete incoming._id;
    delete incoming.__v;
    delete incoming._meta;
    delete incoming._logAction;
    delete incoming.createdAt;
    delete incoming.updatedAt;

    if (!isDbConnected()) {
      return res.status(503).json({
        message: "MongoDB is not connected. Set MONGO_URI to persist changes to the database.",
        dbConnected: false,
      });
    }

    const existing = await Portfolio.findOne();
    const diffDetails = summarizeChangedKeys(existing, incoming);
    const updated = existing
      ? await Portfolio.findByIdAndUpdate(
          existing._id,
          { $set: incoming },
          { new: true, runValidators: false }
        )
      : await Portfolio.create(incoming);

    await writeActivityLog({
      action: logMeta === "IMPORT_JSON" ? "IMPORT_JSON" : "SAVE",
      summary:
        logMeta === "IMPORT_JSON"
          ? "Imported backup JSON and published"
          : "Saved and published portfolio changes",
      details: diffDetails,
    });

    // Clean up deleted MongoDB ImageAsset docs once no longer referenced
    pruneOrphanImageAssets(updated);

    res.json({
      ...stripMongoMeta(updated),
      _meta: { source: "mongodb", dbConnected: true },
    });
  } catch (error) {
    console.error("Error updating portfolio data:", error);
    res.status(500).json({ message: "Failed to save portfolio changes." });
  }
});

const uploadToCloudinary = async (dataUrl, folder = "portfolio") => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const timestamp = Math.floor(Date.now() / 1000);
  const safeFolder = String(folder || "portfolio").replace(/[^a-zA-Z0-9_/-]/g, "");
  const signString = `folder=${safeFolder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(signString).digest("hex");

  const formData = new URLSearchParams();
  formData.append("file", dataUrl);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", safeFolder);
  formData.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    }
  );
  const json = await response.json();
  if (!response.ok || !json.secure_url) {
    throw new Error(json.error?.message || "Cloudinary upload failed");
  }
  return json.secure_url;
};

const ALLOWED_IMAGE_MIMES = new Set(["webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

app.post("/api/upload", requireAdmin, async (req, res) => {
  try {
    const { dataUrl, filename = "image.webp", folder = "portfolio" } = req.body || {};
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ message: "Please provide a valid WebP image." });
    }
    const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match || !ALLOWED_IMAGE_MIMES.has(match[1].toLowerCase())) {
      return res.status(400).json({
        message: "Only WebP images are accepted by the server.",
      });
    }

    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
      return res.status(400).json({ message: "Image must be under 5 MB." });
    }

    if (hasCloudinary()) {
      const secureUrl = await uploadToCloudinary(dataUrl, folder);
      await writeActivityLog({
        action: "IMAGE_UPLOAD",
        summary: `Uploaded WebP image (${folder})`,
        details: "Cloudinary CDN",
      });
      return res.json({ url: secureUrl, storage: "cloudinary" });
    }

    const baseName =
      path
        .basename(filename, path.extname(filename))
        .replace(/[^a-zA-Z0-9_-]/g, "-")
        .slice(0, 40) || "upload";

    if (isDbConnected()) {
      const asset = await ImageAsset.create({
        filename: `${baseName}.webp`,
        contentType: "image/webp",
        data: buffer,
        size: buffer.length,
        folder: String(folder || "portfolio").slice(0, 60),
      });
      const host = req.get("host") || "";
      const isLocalHost = /^localhost(:\d+)?$|^127\.0\.0\.1(:\d+)?$/i.test(host);
      const imageUrl = isLocalHost
        ? `${req.protocol}://${host}/api/images/${asset._id}`
        : `/api/images/${asset._id}`;
      await writeActivityLog({
        action: "IMAGE_UPLOAD",
        summary: `Uploaded WebP image (${folder})`,
        details: `MongoDB ImageAsset: ${asset._id}`,
      });
      return res.json({
        url: imageUrl,
        relativePath: `/api/images/${asset._id}`,
        id: String(asset._id),
        storage: "mongodb",
      });
    }

    return res.status(503).json({
      message: "MongoDB is not connected. Cannot save image without persistent storage.",
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    res.status(500).json({ message: error.message || "Failed to upload image." });
  }
});

app.get("/api/images/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).send("Image not found.");
    }
    if (!isDbConnected()) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(503).send("Database unavailable.");
    }
    const asset = await ImageAsset.findById(id);
    if (!asset || !asset.data) {
      return res.status(404).send("Image not found.");
    }
    res.setHeader("Content-Type", asset.contentType || "image/webp");
    res.setHeader("Content-Length", asset.data.length);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.send(asset.data);
  } catch (error) {
    console.error("Error serving image:", error);
    return res.status(500).send("Failed to load image.");
  }
});

app.delete("/api/images/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid image ID." });
    }
    if (!isDbConnected()) {
      return res.status(503).json({ message: "Database unavailable." });
    }
    const existing = await Portfolio.findOne().lean();
    const referenced = collectReferencedImageIds(existing);
    if (referenced.has(String(id))) {
      return res.json({ deleted: false, reason: "still_in_use" });
    }
    const removed = await ImageAsset.findByIdAndDelete(id);
    if (removed) {
      await writeActivityLog({
        action: "IMAGE_DELETE",
        summary: "Deleted image from MongoDB",
        details: `MongoDB ImageAsset: ${id}`,
      });
    }
    return res.json({ deleted: Boolean(removed), id });
  } catch (error) {
    console.error("Error deleting image:", error);
    return res.status(500).json({ message: "Failed to delete image." });
  }
});

// Resume PDF upload (stored in MongoDB ResumeAsset so it works locally and on serverless)
const MAX_RESUME_BYTES = 10 * 1024 * 1024;

app.post("/api/upload-resume", requireAdmin, async (req, res) => {
  try {
    const { dataUrl, filename = "Anmol_Patil_Resume.pdf" } = req.body || {};
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ message: "Please provide a valid PDF file." });
    }
    const match = dataUrl.match(/^data:application\/pdf;base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ message: "Only PDF resume files are allowed." });
    }
    const buffer = Buffer.from(match[1], "base64");
    if (buffer.length === 0 || buffer.length > MAX_RESUME_BYTES) {
      return res.status(400).json({ message: "Resume PDF must be under 10 MB." });
    }
    // Check PDF magic bytes (%PDF-)
    if (buffer.slice(0, 5).toString("ascii") !== "%PDF-") {
      return res.status(400).json({ message: "Uploaded file is not a valid PDF." });
    }

    const safeName =
      path
        .basename(filename, path.extname(filename))
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .slice(0, 60) + ".pdf";

    if (!isDbConnected()) {
      return res.status(503).json({
        message: "Database not connected. Connect MONGO_URI to store your resume PDF.",
      });
    }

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

    const version = Date.now();
    const host = req.get("host") || "";
    const isLocalHost = /^localhost(:\d+)?$|^127\.0\.0\.1(:\d+)?$/i.test(host);
    const resumeUrl = isLocalHost
      ? `${req.protocol}://${host}/api/resume?v=${version}`
      : `/api/resume?v=${version}`;

    // Also update contact.resume on the Portfolio document right away
    await Portfolio.updateOne({}, { $set: { "contact.resume": resumeUrl } });
    await writeActivityLog({
      action: "RESUME_UPLOAD",
      summary: `Uploaded resume PDF: ${safeName}`,
      details: `${Math.max(1, Math.round(buffer.length / 1024))} KB`,
    });

    return res.json({
      url: resumeUrl,
      filename: safeName,
      size: buffer.length,
    });
  } catch (error) {
    console.error("Error uploading resume:", error);
    return res.status(500).json({ message: "Failed to upload resume PDF." });
  }
});

app.get("/api/resume", async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(404).send("Resume not available.");
    }
    const asset = await ResumeAsset.findOne({ key: "primary" });
    if (!asset || !asset.data) {
      return res.status(404).send("No uploaded resume found.");
    }
    const wantDownload = req.query.download === "1" || req.query.download === "true";
    const safeFilename = String(asset.filename || "Anmol_Patil_Resume.pdf").replace(/["\r\n]/g, "");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `${wantDownload ? "attachment" : "inline"}; filename="${safeFilename}"`
    );
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader(
      "Content-Security-Policy",
      "frame-ancestors 'self' https://anmol-patil-portfolio.vercel.app http://localhost:3000"
    );
    res.setHeader("Cache-Control", wantDownload ? "no-store" : "public, max-age=3600");
    return res.send(asset.data);
  } catch (error) {
    console.error("Error serving resume:", error);
    return res.status(500).send("Failed to load resume.");
  }
});

function startKeepAliveLoop() {
  if (process.env.KEEP_ALIVE_ENABLED === "false") return;
  const baseUrl = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || "")
    .trim()
    .replace(/\/$/, "");
  if (!baseUrl) return;

  const intervalMs = 13 * 60 * 1000;
  const healthUrl = `${baseUrl}/api/health`;
  console.log(`Keep-alive loop enabled: pinging ${healthUrl} every 13m`);

  const ping = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(healthUrl, { signal: controller.signal });
      if (!res.ok) {
        console.warn(`Keep-alive ping returned HTTP ${res.status}`);
      }
    } catch (err) {
      console.warn("Keep-alive ping failed:", err.message);
    } finally {
      clearTimeout(timer);
    }
  };

  const handle = setInterval(ping, intervalMs);
  if (typeof handle.unref === "function") handle.unref();
}

async function startServer() {
  if (MONGO_URI) {
    try {
      await mongoose.connect(MONGO_URI);
      console.log("MongoDB connected successfully");
    } catch (err) {
      console.error("MongoDB connection error:", err.message);
      process.exit(1);
    }
  }
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    startKeepAliveLoop();
  });
}

startServer();
