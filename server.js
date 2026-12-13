import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const OWNER_PASSWORD = process.env.OWNER_PASSWORD || "change-this-password";
const SESSION_SECRET = process.env.SESSION_SECRET || "change-this-secret";
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public"), { index: false }));

function sign(value) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("hex");
}
function isOwner(req) {
  const raw = req.headers.cookie?.split(";").map(x => x.trim()).find(x => x.startsWith("owner="))?.slice(6);
  if (!raw) return false;
  const [value, signature] = raw.split(".");
  return value === "yes" && signature === sign(value);
}
app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.get("/owner-login", (_req, res) => res.sendFile(path.join(__dirname, "public", "owner-login.html")));
app.post("/owner-login", (req, res) => {
  if (req.body.password !== OWNER_PASSWORD) return res.redirect("/owner-login?error=1");
  const value = "yes";
  res.setHeader("Set-Cookie", `owner=${value}.${sign(value)}; HttpOnly; SameSite=Lax; Path=/; Secure`);
  res.redirect("/admin");
});
app.post("/owner-logout", (_req, res) => {
  res.setHeader("Set-Cookie", "owner=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0; Secure");
  res.redirect("/owner-login");
});
app.get("/admin", (req, res) => {
  if (!isOwner(req)) return res.redirect("/owner-login");
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});
app.get("/api/status", (_req, res) => res.json({
  name: "ANAS BOT", status: "prototype", maxSessions: 50, connectedSessions: 0,
  note: "واجهة تجريبية فقط؛ لم يتم ربط جلسات واتساب حقيقية أو تخزين بيانات المستخدمين."
}));
app.post("/api/pairing/request", (_req, res) => res.status(501).json({
  error: "ربط واتساب غير مفعّل في هذه النسخة التجريبية."
}));
app.listen(PORT, () => console.log(`ANAS BOT running on port ${PORT}`));
