const crypto = require("crypto");
const { verifyToken, extractBearer } = require("../backend/middleware/auth");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  if (!verifyToken(extractBearer(req))) {
    return res.status(401).json({ message: "Unauthorized." });
  }

  try {
    const { dataUrl, folder = "portfolio" } = req.body || {};
    const ALLOWED = new Set(["jpeg", "jpg", "png", "webp", "gif"]);
    const imgMatch = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!imgMatch || !ALLOWED.has(imgMatch[1].toLowerCase())) {
      return res.status(400).json({ message: "Only JPEG, PNG, WebP, or GIF images are allowed." });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (cloudName && apiKey && apiSecret) {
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
      return res.status(200).json({ url: json.secure_url, storage: "cloudinary" });
    }

    return res.status(200).json({ url: dataUrl, storage: "inline" });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ message: error.message || "Failed to upload image." });
  }
};
