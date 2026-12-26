const crypto = require("crypto");

const getSecret = () => {
  return process.env.ADMIN_TOKEN_SECRET || process.env.ADMIN_PASSWORD || "portfolio-dev-local-secret-change-in-env";
};

const getAdminUsername = () => {
  return (process.env.ADMIN_USERNAME || "").trim();
};

const getAdminPassword = () => {
  return process.env.ADMIN_PASSWORD || "";
};

const isUsingDefaultPassword = () => !process.env.ADMIN_PASSWORD || !process.env.ADMIN_USERNAME;

const safeEqual = (aStr, bStr) => {
  const a = Buffer.from(String(aStr || ""));
  const b = Buffer.from(String(bStr || ""));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const signToken = (payload = { role: "admin" }, ttlSeconds = 60 * 60 * 24 * 7) => {
  const body = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(body)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
};

const verifyToken = (token) => {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  if (!safeEqual(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
};

const extractBearer = (req) => {
  const header = req.headers.authorization || req.headers.Authorization || "";
  if (typeof header === "string" && header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return null;
};

const requireAdmin = (req, res, next) => {
  const token = extractBearer(req);
  const verified = verifyToken(token);
  if (!verified) {
    return res.status(401).json({ message: "Unauthorized. Please sign in to the admin panel." });
  }
  req.admin = verified;
  next();
};

const checkCredentials = (username, password) => {
  const targetUser = getAdminUsername();
  const targetPass = getAdminPassword();
  if (!targetUser || !targetPass) return false;
  const userOk = safeEqual(String(username || "").trim(), targetUser);
  const passOk = safeEqual(String(password || ""), targetPass);
  return userOk && passOk;
};

const checkPassword = (candidate) => safeEqual(candidate, getAdminPassword());

module.exports = {
  signToken,
  verifyToken,
  extractBearer,
  requireAdmin,
  checkCredentials,
  checkPassword,
  getAdminUsername,
  isUsingDefaultPassword,
};
