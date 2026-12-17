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

// Existing images the admin chose to keep: uploads (/uploads/x.jpg) or, for
// built-in tours, references to their bundled images.
// "@builtin/gallery.2" is a stable reference to an original built-in image.
const isImagePath = (v) =>
  typeof v === "string" &&
  v.length < 300 &&
  !v.includes("..") &&
  (/^\/uploads\/[\w\-.]+$/.test(v) || /^@builtin\/(slide|background|gallery\.\d)$/.test(v));
const uploadsOf = (t) => (t ? [t.slide, t.background, ...(t.gallery ?? [])].filter((u) => u?.startsWith("/uploads/")) : []);
const parseJSON = (v, fallback) => {
  try {
    return v ? JSON.parse(v) : fallback;
  } catch {
    return undefined;
  }
};

// Builds the tour fields from a create/edit form. Returns { fields } or { error }.
function tourFromForm(b, files) {
  const name = str(b.name, 60);
  if (!name) return { error: "Tour name is required." };

  const highlightsIn = parseJSON(b.highlights, []);
  const keepGallery = parseJSON(b.keepGallery, []);
  if (!Array.isArray(highlightsIn) || !Array.isArray(keepGallery)) return { error: "The form data is malformed." };

  const highlights = highlightsIn
    .map((h) => ({ title: str(h?.title, 80), text: str(h?.text, 600) }))
    .filter((h) => h.title)
    .slice(0, 5);

  const upload = (field) => files[field]?.[0] && `/uploads/${files[field][0].filename}`;
  const cover = upload("cover") || (isImagePath(b.keepCover) ? b.keepCover : null);
  if (!cover) return { error: "A cover image is required." };
  const background = upload("background") || (isImagePath(b.keepBackground) ? b.keepBackground : cover);
  const gallery = [
    ...keepGallery.filter(isImagePath),
    ...(files.gallery ?? []).map((f) => `/uploads/${f.filename}`),
  ].slice(0, 5);

  const price = b.price === "" || b.price == null ? null : Number(b.price);
  if (price !== null && (!Number.isFinite(price) || price < 0)) return { error: "Price must be a positive number." };
  const days = Number(b.durationDays);

  return {
    fields: {
      name,
      region: str(b.region, 60) || name,
      tagline: str(b.tagline, 120),
      intro: str(b.intro, 600),
      price,
      durationDays: days > 0 ? Math.min(60, Math.round(days)) : null,
      slide: cover,
      background,
      gallery: gallery.length ? gallery : [cover],
      highlights: highlights.length ? highlights : [{ title: name, text: str(b.intro, 600) }],
    },
  };
}

// Runs a create/edit handler; on a validation error, deletes the files just uploaded.
const withTourForm = (handler) => (req, res) => {
  const files = req.files ?? {};
  const { fields, error } = tourFromForm(req.body, files);
  if (error) {
    removeUploads(Object.values(files).flat().map((f) => `/uploads/${f.filename}`));
    return res.status(400).json({ error });
  }
  handler(req, res, fields);
};

// Replaced or removed images are deleted from disk.
const cleanupReplaced = (before, after) => {
  const keep = new Set(uploadsOf(after));
  removeUploads(uploadsOf(before).filter((u) => !keep.has(u)));
};

const isLiveBuiltIn = (id) => Boolean(BUILT_IN_TOURS[id]) && !db.hidden.includes(id);
const visibleTourCount = () =>
  Object.keys(BUILT_IN_TOURS).filter(isLiveBuiltIn).length + db.tours.length;

app.get("/api/tours", (_req, res) => {
  res.json({ tours: db.tours, overrides: db.overrides, hidden: db.hidden });
});

app.post(
  "/api/tours",
  requireAdmin,
  tourUpload,
  withTourForm((_req, res, fields) => {
    const tour = {
      id: `${slugify(fields.name)}-${crypto.randomBytes(3).toString("hex")}`,
      ...fields,
      createdAt: new Date().toISOString(),
    };
    db.update((s) => s.tours.push(tour));
    res.status(201).json(tour);
  })
);

app.put(
  "/api/tours/:id",
  requireAdmin,
  tourUpload,
  withTourForm((req, res, fields) => {
    const { id } = req.params;
    const now = new Date().toISOString();

    if (BUILT_IN_TOURS[id]) {
      if (!isLiveBuiltIn(id)) {
        removeUploads(uploadsOf(fields));
        return res.status(404).json({ error: "This tour is deleted. Restore it before editing." });
      }
      const before = db.overrides[id];
      const override = { ...fields, updatedAt: now };
      db.update((s) => (s.overrides[id] = override));
      cleanupReplaced(before, override);
      return res.json({ id, ...override });
    }

    const index = db.tours.findIndex((t) => t.id === id);
    if (index === -1) {
      removeUploads(uploadsOf(fields));
      return res.status(404).json({ error: "Tour not found." });
    }
    const before = db.tours[index];
    const tour = { ...before, ...fields, updatedAt: now };
    db.update((s) => (s.tours[index] = tour));
    cleanupReplaced(before, tour);
    res.json(tour);
  })
);

// Undo all edits to a built-in tour.
app.delete("/api/tours/:id/override", requireAdmin, (req, res) => {
  const before = db.overrides[req.params.id];
  if (!before) return res.status(404).json({ error: "This tour has no edits to reset." });
  db.update((s) => delete s.overrides[req.params.id]);
  removeUploads(uploadsOf(before));
  res.status(204).end();
});

app.delete("/api/tours/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  const builtIn = Boolean(BUILT_IN_TOURS[id]);
  const tour = builtIn ? !db.hidden.includes(id) : db.tours.find((t) => t.id === id);
  if (!tour) return res.status(404).json({ error: "Tour not found." });
  // The site needs at least one tour to show in the slider.
  if (visibleTourCount() <= 1) return res.status(400).json({ error: "You can't delete the last tour on the site." });

  if (builtIn) {
    // Built-in tours are part of the site code, so they're hidden (and can be restored), keeping any edits.
    db.update((s) => s.hidden.push(id));
  } else {
    db.update((s) => {
      s.tours = s.tours.filter((t) => t.id !== id);
    });
    removeUploads(uploadsOf(tour));
  }
  res.status(204).end();
});

// Bring back a deleted built-in tour.
app.post("/api/tours/:id/restore", requireAdmin, (req, res) => {
  if (!db.hidden.includes(req.params.id)) return res.status(404).json({ error: "This tour isn't deleted." });
  db.update((s) => {
    s.hidden = s.hidden.filter((id) => id !== req.params.id);
  });
  res.status(204).end();
});

// ---------- bookings ----------

const STATUSES = ["pending", "confirmed", "cancelled"];
const BOOKING_FIELDS = ["name", "email", "phone", "destinationId", "date", "travelers", "message"];

// Name of a tour that can currently be booked, or null.
const liveTourName = (id) =>
  BUILT_IN_TOURS[id]
    ? isLiveBuiltIn(id)
      ? (db.overrides[id]?.name ?? BUILT_IN_TOURS[id])
      : null
    : (db.tours.find((t) => t.id === id)?.name ?? null);

/**
 * Validates booking details. Returns { fields, errors }.
 * - allowPast: admins may record bookings for past dates.
 * - current: the booking being edited; it may keep its tour even if that tour was deleted since.
 */
function validateBooking(body = {}, { allowPast = false, current = null } = {}) {
  const f = {
    name: str(body.name, 100),
    email: str(body.email, 200).toLowerCase(),
    phone: str(body.phone, 30),
    destinationId: str(body.destinationId, 80),
    date: str(body.date, 10),
    travelers: Number(body.travelers),
    message: str(body.message, 2000),
  };

  const errors = {};
  if (f.name.length < 2) errors.name = "Please enter the full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errors.email = "Please enter a valid email address.";
  if (f.phone && !/^[+\d][\d\s-]{6,}$/.test(f.phone)) errors.phone = "Please enter a valid phone number.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) errors.date = "Please choose a travel date.";
  // One day of slack so visitors in timezones ahead of the server aren't rejected.
  else if (!allowPast && f.date < yesterdayISO()) errors.date = "The date can't be in the past.";
  if (!Number.isInteger(f.travelers) || f.travelers < 1 || f.travelers > 20)
    errors.travelers = "Travellers must be between 1 and 20.";

  f.destinationName =
    liveTourName(f.destinationId) ??
    (current && f.destinationId === current.destinationId ? current.destinationName : null);
  if (!f.destinationName) errors.destination = "Please choose a destination.";

  return { fields: f, errors };
}

const formError = (res, errors) => res.status(400).json({ error: "Please fix the form.", errors });
const markEmailed = (booking, sent) => sent && db.update(() => (booking.emailedAt = new Date().toISOString()));
const findBooking = (req, res) => {
  const booking = db.bookings.find((b) => b.id === req.params.id);
  if (!booking) res.status(404).json({ error: "Booking not found." });
  return booking;
};

const newBooking = (fields, status = "pending") => ({
  id: crypto.randomUUID(),
  ...fields,
  status,
  adminNote: "",
  createdAt: new Date().toISOString(),
});

// Create (public booking form)
app.post("/api/bookings", async (req, res) => {
  const { fields, errors } = validateBooking(req.body);
  if (Object.keys(errors).length) return formError(res, errors);

  const booking = newBooking(fields);
  db.update((s) => s.bookings.push(booking));

  // Send emails after saving; a mail failure shouldn't lose the booking.
  await Promise.all([mail.bookingReceived(booking), mail.newBookingAlert(booking)]);
  res.status(201).json({ id: booking.id });
});

// Create (admin, e.g. a booking taken by phone)
app.post("/api/admin/bookings", requireAdmin, async (req, res) => {
  const { fields, errors } = validateBooking(req.body, { allowPast: true });
  const status = req.body?.status ?? "pending";
  if (!STATUSES.includes(status)) errors.status = "Invalid status.";
  if (Object.keys(errors).length) return formError(res, errors);

  const booking = newBooking(fields, status);
  booking.adminNote = str(req.body?.adminNote, 2000);
  db.update((s) => s.bookings.push(booking));

  let emailSent = false;
  if (req.body?.notify) {
    const send = { pending: mail.bookingReceived, confirmed: mail.bookingConfirmed, cancelled: mail.bookingCancelled }[status];
    emailSent = await send(booking);
    markEmailed(booking, emailSent);
  }
  res.status(201).json({ booking, emailSent });
});

// Read
app.get("/api/bookings", requireAdmin, (_req, res) => {
  res.json([...db.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
});

app.get("/api/bookings/:id", requireAdmin, (req, res) => {
  const booking = findBooking(req, res);
  if (booking) res.json(booking);
});

// Update details
app.put("/api/bookings/:id", requireAdmin, async (req, res) => {
  const booking = findBooking(req, res);
  if (!booking) return;
  const { fields, errors } = validateBooking(req.body, { allowPast: true, current: booking });
  if (Object.keys(errors).length) return formError(res, errors);

  const changed = BOOKING_FIELDS.some((k) => fields[k] !== booking[k]);
  db.update(() => {
    Object.assign(booking, fields, { updatedAt: new Date().toISOString() });
  });

  let emailSent = false;
  if (changed && req.body?.notify && booking.status !== "cancelled") {
    emailSent = await mail.bookingUpdated(booking);
    markEmailed(booking, emailSent);
  }
  res.json({ booking, emailSent });
});

// Update status (Confirm / Cancel / Reset buttons)
app.patch("/api/bookings/:id", requireAdmin, async (req, res) => {
  const booking = findBooking(req, res);
  if (!booking) return;

  const status = req.body?.status;
  if (!STATUSES.includes(status)) return res.status(400).json({ error: "Invalid status." });

  const changed = booking.status !== status;
  db.update(() => {
    booking.status = status;
    booking.adminNote = str(req.body?.adminNote ?? booking.adminNote, 2000);
    booking.updatedAt = new Date().toISOString();
  });

  let emailSent = false;
  if (changed && status === "confirmed") emailSent = await mail.bookingConfirmed(booking);
  if (changed && status === "cancelled") emailSent = await mail.bookingCancelled(booking);
  markEmailed(booking, emailSent);

  res.json({ booking, emailSent });
});

// Delete
app.delete("/api/bookings/:id", requireAdmin, (req, res) => {
  const booking = findBooking(req, res);
  if (!booking) return;
  db.update((s) => {
    s.bookings = s.bookings.filter((b) => b.id !== booking.id);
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
