const { signToken, checkCredentials, isUsingDefaultPassword } = require("../../backend/middleware/auth");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  const { username, password } = req.body || {};
  if (!checkCredentials(username, password)) {
    return res.status(401).json({ message: "Invalid username or password." });
  }
  const token = signToken({ role: "admin", username: String(username || "").trim() });
  return res.status(200).json({
    token,
    defaultPasswordWarning: isUsingDefaultPassword(),
  });
};
