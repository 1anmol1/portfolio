const { verifyToken, extractBearer, isUsingDefaultPassword } = require("../../backend/middleware/auth");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const payload = verifyToken(extractBearer(req));
  if (!payload) return res.status(401).json({ valid: false });
  return res.status(200).json({
    valid: true,
    defaultPasswordWarning: isUsingDefaultPassword(),
  });
};
