// Tiny JSON-file store. Good enough for a small agency site; swap for a real
// database (SQLite, Postgres, Mongo...) if traffic grows.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "data");
const file = path.join(dir, "db.json");

// overrides: edits to the built-in tours, keyed by tour id.
// hidden: ids of built-in tours the admin deleted (they live in the site code, so they're hidden).
const empty = () => ({ tours: [], bookings: [], overrides: {}, hidden: [] });

let state = load();

function load() {
  try {
    return { ...empty(), ...JSON.parse(fs.readFileSync(file, "utf8")) };
  } catch (err) {
    if (err.code !== "ENOENT") console.error("Could not read db.json:", err.message);
    return empty();
  }
}

function save() {
  fs.mkdirSync(dir, { recursive: true });
  // Write to a temp file then rename, so a crash mid-write can't corrupt the data.
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, file);
}

export const db = {
  get tours() {
    return state.tours;
  },
  get bookings() {
    return state.bookings;
  },
  get overrides() {
    return state.overrides;
  },
  get hidden() {
    return state.hidden;
  },
  update(fn) {
    fn(state);
    save();
  },
};
