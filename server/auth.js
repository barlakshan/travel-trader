// Single admin account protected by ADMIN_PASSWORD. Tokens are HMAC-signed and
// expire after 12 hours, so nothing needs to be stored server-side.
import crypto from "node:crypto";

const PASSWORD = process.env.ADMIN_PASSWORD;
const SECRET = process.env.ADMIN_SECRET || crypto.randomBytes(32).toString("hex");
const TTL_MS = 12 * 60 * 60 * 1000;

if (!PASSWORD) {
  console.warn("[auth] ADMIN_PASSWORD is not set: the admin dashboard is disabled. See .env.example.");
}

const sign = (payload) => crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");

const safeEqual = (a, b) => {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

export function login(password) {
  if (!PASSWORD || !safeEqual(password ?? "", PASSWORD)) return null;
  const exp = String(Date.now() + TTL_MS);
  return `${exp}.${sign(exp)}`;
}

export function requireAdmin(req, res, next) {
  const token = (req.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const [exp, sig] = token.split(".");
  if (exp && sig && safeEqual(sig, sign(exp)) && Number(exp) > Date.now()) return next();
  res.status(401).json({ error: "Please log in again." });
}
