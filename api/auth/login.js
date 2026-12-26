const { signToken, checkCredentials, isUsingDefaultPassword } = require("../../backend/middleware/auth");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  let body = req.body || {};
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
    return res.status(503).json({
      message: "Server admin credentials are not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in environment variables.",
    });
  }

  const { username, password } = body;
  if (!checkCredentials(username, password)) {
    return res.status(401).json({ message: "Invalid username or password." });
  }
  const token = signToken({ role: "admin", username: String(username || "").trim() });
  return res.status(200).json({
    token,
    defaultPasswordWarning: isUsingDefaultPassword(),
  });
};
