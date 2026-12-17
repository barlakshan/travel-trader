// Built-in tours use bundled images whose URLs change between dev and production
// builds. When a built-in tour is edited, its original images are saved as stable
// references ("@builtin/slide", "@builtin/gallery.2") instead of raw URLs.

const imageSlots = (tour) => ({
  slide: tour.slide,
  background: tour.background,
  ...Object.fromEntries(tour.gallery.map((url, i) => [`gallery.${i}`, url])),
});

// URL -> reference (used when saving an edit).
export const toImageRef = (original, url) => {
  if (!original) return url;
  const slot = Object.entries(imageSlots(original)).find(([, u]) => u === url)?.[0];
  return slot ? `@builtin/${slot}` : url;
};

// Reference -> URL (used when showing an edited built-in tour).
const resolve = (original, value) =>
  typeof value === "string" && value.startsWith("@builtin/")
    ? (imageSlots(original)[value.slice(9)] ?? original.slide)
    : value;

export const applyOverride = (original, override) => {
  if (!override) return original;
  const merged = { ...original, ...override };
  return {
    ...merged,
    slide: resolve(original, merged.slide),
    background: resolve(original, merged.background),
    gallery: (merged.gallery ?? []).map((v) => resolve(original, v)),
  };
};
