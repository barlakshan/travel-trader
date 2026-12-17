import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import express from "express";
import multer from "multer";
import { db } from "./db.js";
import { mail } from "./mailer.js";
import { login, requireAdmin } from "./auth.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(root, "uploads");
const distDir = path.join(root, "..", "dist");
fs.mkdirSync(uploadDir, { recursive: true });

// Tours that ship with the site (src/data/destinations.js). Bookings may target these too.
const BUILT_IN_TOURS = { yala: "Yala", ella: "Ella", galle: "Galle" };

const app = express();
app.use(express.json({ limit: "100kb" }));
app.use("/uploads", express.static(uploadDir, { maxAge: "7d" }));

// ---------- helpers ----------

const str = (v, max = 500) => String(v ?? "").trim().slice(0, max);
const yesterdayISO = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "tour";

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "");
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 7 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif|avif)$/.test(file.mimetype)),
});

const tourUpload = upload.fields([
  { name: "cover", maxCount: 1 },
  { name: "background", maxCount: 1 },
  { name: "gallery", maxCount: 5 },
]);

const removeUploads = (urls) => {
  for (const url of new Set(urls)) {
    if (!url?.startsWith("/uploads/")) continue;
    fs.rm(path.join(uploadDir, path.basename(url)), { force: true }, () => {});
  }
};

// ---------- auth ----------

app.post("/api/admin/login", (req, res) => {
  const token = login(req.body?.password);
  if (!token) return res.status(401).json({ error: "Wrong password." });
  res.json({ token });
});

// ---------- tours ----------

app.get("/api/tours", (_req, res) => {
  res.json(db.tours);
});

app.post("/api/tours", requireAdmin, tourUpload, (req, res) => {
  const files = req.files ?? {};
  const uploaded = Object.values(files).flat().map((f) => `/uploads/${f.filename}`);
  const fail = (msg) => {
    removeUploads(uploaded);
    res.status(400).json({ error: msg });
  };

  const b = req.body;
  const name = str(b.name, 60);
  const region = str(b.region, 60) || name;
  if (!name) return fail("Tour name is required.");
  if (!files.cover?.[0]) return fail("A cover image is required.");

  let highlights = [];
  try {
    highlights = JSON.parse(b.highlights || "[]")
      .map((h) => ({ title: str(h.title, 80), text: str(h.text, 600) }))
      .filter((h) => h.title)
      .slice(0, 5);
  } catch {
    return fail("Highlights are malformed.");
  }

  const cover = `/uploads/${files.cover[0].filename}`;
  const gallery = (files.gallery ?? []).map((f) => `/uploads/${f.filename}`);
  const price = b.price === "" || b.price == null ? null : Number(b.price);
  if (price !== null && (!Number.isFinite(price) || price < 0)) return fail("Price must be a positive number.");

  const tour = {
    id: `${slugify(name)}-${crypto.randomBytes(3).toString("hex")}`,
    name,
    region,
    tagline: str(b.tagline, 120),
    intro: str(b.intro, 600),
    price,
    durationDays: Number(b.durationDays) > 0 ? Math.min(60, Math.round(Number(b.durationDays))) : null,
    slide: cover,
    background: files.background?.[0] ? `/uploads/${files.background[0].filename}` : cover,
    gallery: gallery.length ? gallery : [cover],
    highlights: highlights.length ? highlights : [{ title: name, text: str(b.intro, 600) }],
    createdAt: new Date().toISOString(),
  };

  db.update((s) => s.tours.push(tour));
  res.status(201).json(tour);
});

app.delete("/api/tours/:id", requireAdmin, (req, res) => {
  const tour = db.tours.find((t) => t.id === req.params.id);
  if (!tour) return res.status(404).json({ error: "Tour not found." });
  db.update((s) => {
    s.tours = s.tours.filter((t) => t.id !== tour.id);
  });
  removeUploads([tour.slide, tour.background, ...tour.gallery]);
  res.status(204).end();
});

// ---------- bookings ----------

app.post("/api/bookings", async (req, res) => {
  const b = req.body ?? {};
  const booking = {
    id: crypto.randomUUID(),
    name: str(b.name, 100),
    email: str(b.email, 200).toLowerCase(),
    phone: str(b.phone, 30),
    destinationId: str(b.destinationId, 80),
    date: str(b.date, 10),
    travelers: Number(b.travelers),
    message: str(b.message, 2000),
    status: "pending",
    adminNote: "",
    createdAt: new Date().toISOString(),
  };

  const errors = {};
  if (booking.name.length < 2) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email)) errors.email = "Please enter a valid email address.";
  if (booking.phone && !/^[+\d][\d\s-]{6,}$/.test(booking.phone)) errors.phone = "Please enter a valid phone number.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date)) errors.date = "Please choose a travel date.";
  // One day of slack so visitors in timezones ahead of the server aren't rejected.
  else if (booking.date < yesterdayISO()) errors.date = "The date can't be in the past.";
  if (!Number.isInteger(booking.travelers) || booking.travelers < 1 || booking.travelers > 20)
    errors.travelers = "Travellers must be between 1 and 20.";

  const destinationName =
    BUILT_IN_TOURS[booking.destinationId] ?? db.tours.find((t) => t.id === booking.destinationId)?.name;
  if (!destinationName) errors.destination = "Please choose a destination.";

  if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the form.", errors });

  booking.destinationName = destinationName;
  db.update((s) => s.bookings.push(booking));

  // Send emails after saving; a mail failure shouldn't lose the booking.
  await Promise.all([mail.bookingReceived(booking), mail.newBookingAlert(booking)]);
  res.status(201).json({ id: booking.id });
});

app.get("/api/bookings", requireAdmin, (_req, res) => {
  res.json([...db.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
});

app.patch("/api/bookings/:id", requireAdmin, async (req, res) => {
  const booking = db.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: "Booking not found." });

  const status = req.body?.status;
  if (!["pending", "confirmed", "cancelled"].includes(status))
    return res.status(400).json({ error: "Invalid status." });

  const changed = booking.status !== status;
  db.update(() => {
    booking.status = status;
    booking.adminNote = str(req.body?.adminNote ?? booking.adminNote, 2000);
    booking.updatedAt = new Date().toISOString();
  });

  let emailSent = false;
  if (changed && status === "confirmed") emailSent = await mail.bookingConfirmed(booking);
  if (changed && status === "cancelled") emailSent = await mail.bookingCancelled(booking);
  if (emailSent) db.update(() => (booking.emailedAt = new Date().toISOString()));

  res.json({ booking, emailSent });
});

app.delete("/api/bookings/:id", requireAdmin, (req, res) => {
  const exists = db.bookings.some((b) => b.id === req.params.id);
  if (!exists) return res.status(404).json({ error: "Booking not found." });
  db.update((s) => {
    s.bookings = s.bookings.filter((b) => b.id !== req.params.id);
  });
  res.status(204).end();
});

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

// ---------- production: serve the built site ----------

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api|uploads).*/, (_req, res) => res.sendFile(path.join(distDir, "index.html")));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
