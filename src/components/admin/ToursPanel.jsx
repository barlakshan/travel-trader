import { useEffect, useMemo, useRef, useState } from "react";
import { FiPlus, FiTrash2, FiImage, FiEdit2, FiRotateCcw, FiX } from "react-icons/fi";
import { useSlider } from "../../context/SliderContext";
import { destinations as builtInOriginals } from "../../data/destinations";
import { toImageRef } from "../../data/builtInImages";
import { api, AuthError } from "./api";

const MAX_GALLERY = 5;
const MAX_HIGHLIGHTS = 5;

const inputClass =
  "w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40";

const emptyHighlight = () => ({ title: "", text: "" });

const fieldsFrom = (tour) => ({
  name: tour?.name ?? "",
  region: tour?.region ?? "",
  tagline: tour?.tagline ?? "",
  intro: tour?.intro ?? "",
  price: tour?.price ?? "",
  durationDays: tour?.durationDays ?? "",
  highlights: tour?.highlights?.length
    ? tour.highlights.map((h) => ({ title: h.title, text: h.text }))
    : [emptyHighlight()],
});

const Label = ({ htmlFor, children, hint }) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-white/85">
    {children}
    {hint && <span className="ml-2 font-normal text-white/50">{hint}</span>}
  </label>
);

// Object URLs for previewing picked files; revoked when the files change.
const useObjectUrls = (files) => {
  const [urls, setUrls] = useState([]);
  useEffect(() => {
    const created = files.map((f) => URL.createObjectURL(f));
    setUrls(created);
    return () => created.forEach(URL.revokeObjectURL);
  }, [files]);
  return urls;
};

const Thumb = ({ src, onRemove, label }) => (
  <div className="relative">
    <img src={src} alt="" className="h-16 w-16 rounded-md object-cover" />
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        aria-label={label}
        className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-0.5 text-white hover:bg-red-500"
      >
        <FiX className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    )}
  </div>
);

const fileInputClass =
  "block w-full text-sm text-white/70 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white hover:file:bg-white/20";
const accept = "image/jpeg,image/png,image/webp,image/avif,image/gif";

// Single image: shows the current one (when editing) or the newly picked file.
const SingleImage = ({ id, label, hint, current, file, onChange }) => {
  const [preview] = useObjectUrls(useMemo(() => (file ? [file] : []), [file]));
  const inputRef = useRef(null);
  const src = preview ?? current;

  return (
    <div>
      <Label htmlFor={id} hint={hint}>{label}</Label>
      <div className="flex items-center gap-3">
        {src && <Thumb src={src} />}
        <div className="min-w-0 flex-1">
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={accept}
            onChange={(e) => onChange(e.target.files[0] ?? null)}
            className={fileInputClass}
          />
          {file && current && (
            <button
              type="button"
              onClick={() => {
                onChange(null);
                inputRef.current.value = "";
              }}
              className="mt-1 text-xs text-white/60 hover:text-brand"
            >
              Keep current image
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const TourForm = ({ tour, onDone, onCancel, onError }) => {
  const editing = Boolean(tour);
  // Original built-in data, so unchanged bundled images are saved as stable references.
  const original = builtInOriginals.find((d) => d.id === tour?.id);

  const [form, setForm] = useState(() => fieldsFrom(tour));
  const [coverFile, setCoverFile] = useState(null);
  const [backgroundFile, setBackgroundFile] = useState(null);
  const [keptGallery, setKeptGallery] = useState(() => tour?.gallery ?? []);
  const [newGallery, setNewGallery] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const galleryInput = useRef(null);
  const newGalleryUrls = useObjectUrls(newGallery);

  const galleryRoom = MAX_GALLERY - keptGallery.length - newGallery.length;
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const setHighlight = (i, field, value) =>
    setForm((f) => ({
      ...f,
      highlights: f.highlights.map((h, j) => (j === i ? { ...h, [field]: value } : h)),
    }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) return setError("Tour name is required.");
    if (!coverFile && !tour?.slide) return setError("Please choose a cover image.");

    const data = new FormData();
    for (const key of ["name", "region", "tagline", "intro", "price", "durationDays"]) data.append(key, form[key]);
    data.append("highlights", JSON.stringify(form.highlights.filter((h) => h.title.trim())));
    if (coverFile) data.append("cover", coverFile);
    else data.append("keepCover", toImageRef(original, tour.slide));
    if (backgroundFile) data.append("background", backgroundFile);
    else if (tour?.background) data.append("keepBackground", toImageRef(original, tour.background));
    data.append("keepGallery", JSON.stringify(keptGallery.map((url) => toImageRef(original, url))));
    newGallery.forEach((f) => data.append("gallery", f));

    setBusy(true);
    try {
      const saved = await api(editing ? `/tours/${tour.id}` : "/tours", {
        method: editing ? "PUT" : "POST",
        form: data,
      });
      await onDone(editing ? `"${saved.name}" was updated.` : `"${saved.name}" is now live on the site.`);
    } catch (err) {
      if (err instanceof AuthError) onError(err);
      else setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2">
      <div>
        <Label htmlFor="t-name">Tour name *</Label>
        <input id="t-name" value={form.name} onChange={set("name")} className={inputClass} placeholder="Sigiriya" maxLength={60} />
      </div>
      <div>
        <Label htmlFor="t-region" hint="“Most Attractive Places in …”">Region</Label>
        <input id="t-region" value={form.region} onChange={set("region")} className={inputClass} placeholder="Matale" maxLength={60} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="t-tagline">Tagline</Label>
        <input id="t-tagline" value={form.tagline} onChange={set("tagline")} className={inputClass} placeholder="Climb the ancient Lion Rock fortress" maxLength={120} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="t-intro">Introduction</Label>
        <textarea id="t-intro" rows={3} value={form.intro} onChange={set("intro")} className={`${inputClass} resize-y`} maxLength={600} />
      </div>
      <div>
        <Label htmlFor="t-price" hint="USD per person">Price</Label>
        <input id="t-price" type="number" min={0} step="1" value={form.price} onChange={set("price")} className={inputClass} />
      </div>
      <div>
        <Label htmlFor="t-days">Duration (days)</Label>
        <input id="t-days" type="number" min={1} max={60} value={form.durationDays} onChange={set("durationDays")} className={inputClass} />
      </div>

      <SingleImage id="t-cover" label="Cover image *" hint="portrait, for the slider" current={tour?.slide} file={coverFile} onChange={setCoverFile} />
      <SingleImage
        id="t-bg"
        label="Background"
        hint={editing ? "landscape" : "landscape; defaults to cover"}
        current={tour?.background}
        file={backgroundFile}
        onChange={setBackgroundFile}
      />

      <div className="sm:col-span-2">
        <Label htmlFor="t-gallery" hint={`up to ${MAX_GALLERY}, one per highlight`}>Gallery</Label>
        {(keptGallery.length > 0 || newGallery.length > 0) && (
          <div className="mb-3 flex flex-wrap gap-3">
            {keptGallery.map((url, i) => (
              <Thumb
                key={`${url}-${i}`}
                src={url}
                label={`Remove gallery image ${i + 1}`}
                onRemove={() => setKeptGallery((g) => g.filter((_, j) => j !== i))}
              />
            ))}
            {newGalleryUrls.map((url, i) => (
              <Thumb
                key={url}
                src={url}
                label={`Remove new image ${i + 1}`}
                onRemove={() => setNewGallery((g) => g.filter((_, j) => j !== i))}
              />
            ))}
          </div>
        )}
        {galleryRoom > 0 ? (
          <input
            ref={galleryInput}
            id="t-gallery"
            type="file"
            accept={accept}
            multiple
            onChange={(e) => {
              const picked = [...e.target.files].slice(0, galleryRoom);
              setNewGallery((g) => [...g, ...picked]);
              galleryInput.current.value = "";
            }}
            className={fileInputClass}
          />
        ) : (
          <p className="text-sm text-white/50">Gallery is full. Remove an image to add another.</p>
        )}
      </div>

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 flex w-full items-center justify-between text-sm font-semibold text-white/85">
          Highlights <span className="font-normal text-white/50">{form.highlights.length}/{MAX_HIGHLIGHTS}</span>
        </legend>
        <div className="space-y-3">
          {form.highlights.map((h, i) => (
            <div key={i} className="rounded-lg border border-white/10 p-3">
              <div className="flex gap-2">
                <input
                  value={h.title}
                  onChange={(e) => setHighlight(i, "title", e.target.value)}
                  className={inputClass}
                  placeholder={`Place ${i + 1}, e.g. Sigiriya Rock`}
                  aria-label={`Highlight ${i + 1} title`}
                  maxLength={80}
                />
                {form.highlights.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, highlights: f.highlights.filter((_, j) => j !== i) }))}
                    className="shrink-0 rounded-lg px-3 text-white/50 hover:bg-red-500/10 hover:text-red-300"
                    aria-label={`Remove highlight ${i + 1}`}
                  >
                    <FiTrash2 aria-hidden="true" />
                  </button>
                )}
              </div>
              <textarea
                rows={2}
                value={h.text}
                onChange={(e) => setHighlight(i, "text", e.target.value)}
                className={`${inputClass} mt-2 resize-y`}
                placeholder="Short description"
                aria-label={`Highlight ${i + 1} description`}
                maxLength={600}
              />
            </div>
          ))}
        </div>
        {form.highlights.length < MAX_HIGHLIGHTS && (
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, highlights: [...f.highlights, emptyHighlight()] }))}
            className="mt-3 flex items-center gap-1 text-sm text-brand hover:underline"
          >
            <FiPlus aria-hidden="true" /> Add highlight
          </button>
        )}
      </fieldset>

      <div className="sm:col-span-2">
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={busy}
            className="flex items-center gap-2 rounded-full bg-accent px-8 py-3 font-semibold transition hover:bg-brand disabled:cursor-wait disabled:opacity-60"
          >
            <FiImage aria-hidden="true" />
            {busy ? "Saving…" : editing ? "Save changes" : "Publish tour"}
          </button>
          {editing && (
            <button type="button" onClick={onCancel} className="rounded-full px-6 py-3 text-white/70 hover:bg-white/10">
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  );
};

const ToursPanel = ({ onAuthError }) => {
  const { destinations, builtInIds, editedBuiltInIds, deletedBuiltIns, refreshTours } = useSlider();
  const [editingId, setEditingId] = useState(null);
  // Bumped after saving a new tour so the add form starts empty again.
  const [formKey, setFormKey] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const formRef = useRef(null);

  const editing = destinations.find((t) => t.id === editingId) ?? null;

  useEffect(() => {
    refreshTours();
  }, [refreshTours]);

  const handleError = (err) => (err instanceof AuthError ? onAuthError() : setError(err.message));

  const startEdit = (tour) => {
    setEditingId(tour.id);
    setNotice("");
    setError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const done = async (message) => {
    await refreshTours();
    setEditingId(null);
    setFormKey((k) => k + 1);
    setNotice(message);
  };

  const remove = async (tour) => {
    const builtIn = builtInIds.includes(tour.id);
    const message = builtIn
      ? `Delete "${tour.name}"? It will disappear from the site. You can restore it later from this page.`
      : `Delete "${tour.name}" permanently, including its images? Existing bookings for it are kept.`;
    if (!window.confirm(message)) return;
    try {
      await api(`/tours/${tour.id}`, { method: "DELETE" });
      if (editingId === tour.id) setEditingId(null);
      await refreshTours();
      setNotice(`"${tour.name}" was deleted.`);
    } catch (err) {
      handleError(err);
    }
  };

  const restore = async (tour) => {
    try {
      await api(`/tours/${tour.id}/restore`, { method: "POST" });
      await refreshTours();
      setNotice(`"${tour.name}" is back on the site.`);
    } catch (err) {
      handleError(err);
    }
  };

  const reset = async (tour) => {
    if (!window.confirm(`Undo all edits to "${tour.name}" and restore the original?`)) return;
    try {
      await api(`/tours/${tour.id}/override`, { method: "DELETE" });
      if (editingId === tour.id) setEditingId(null);
      await refreshTours();
      setNotice(`"${tour.name}" was restored to the original.`);
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
      {/* Existing tours */}
      <section aria-labelledby="tours-title">
        <h2 id="tours-title" className="text-2xl font-semibold">Tours ({destinations.length})</h2>
        <p className="text-sm text-white/60">
          Click ✏️ to edit a tour, or 🗑 to delete it.
        </p>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
        <ul className="mt-6 space-y-3">
          {destinations.map((t) => {
            const builtIn = builtInIds.includes(t.id);
            const edited = editedBuiltInIds.includes(t.id);
            return (
              <li
                key={t.id}
                className={`flex items-center gap-4 rounded-xl border bg-ink-dark p-3 ${
                  editingId === t.id ? "border-brand" : "border-white/10"
                }`}
              >
                <img src={t.slide} alt="" className="h-16 w-12 shrink-0 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {t.name} <span className="font-normal text-white/50">· {t.region}</span>
                  </p>
                  <p className="truncate text-sm text-white/60">{t.tagline || "—"}</p>
                  <p className="text-xs text-brand">
                    {[
                      builtIn && (edited ? "Built-in · edited" : "Built-in"),
                      t.durationDays && `${t.durationDays} day${t.durationDays > 1 ? "s" : ""}`,
                      t.price != null && t.price !== "" && `$${t.price} / person`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(t)}
                    className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-brand"
                    aria-label={`Edit ${t.name}`}
                    title="Edit"
                  >
                    <FiEdit2 aria-hidden="true" />
                  </button>
                  {edited && (
                    <button
                      type="button"
                      onClick={() => reset(t)}
                      className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-amber-300"
                      aria-label={`Undo edits to ${t.name}`}
                      title="Undo edits"
                    >
                      <FiRotateCcw aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(t)}
                    disabled={destinations.length <= 1}
                    className="rounded-full p-2 text-white/50 hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label={`Delete ${t.name}`}
                    title={destinations.length <= 1 ? "The site needs at least one tour" : "Delete"}
                  >
                    <FiTrash2 aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {deletedBuiltIns.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white/50">Deleted built-in tours</h3>
            <ul className="mt-3 space-y-2">
              {deletedBuiltIns.map((t) => (
                <li key={t.id} className="flex items-center gap-4 rounded-xl border border-dashed border-white/15 p-3 opacity-70">
                  <img src={t.slide} alt="" className="h-12 w-9 shrink-0 rounded-md object-cover grayscale" />
                  <p className="min-w-0 flex-1 truncate">{t.name}</p>
                  <button
                    type="button"
                    onClick={() => restore(t)}
                    className="flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
                  >
                    <FiRotateCcw aria-hidden="true" /> Restore
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Add / edit form */}
      <section
        ref={formRef}
        aria-labelledby="tour-form-title"
        className="scroll-mt-24 rounded-2xl border border-white/10 bg-ink-dark p-6"
      >
        <h2 id="tour-form-title" className="flex items-center gap-2 text-2xl font-semibold">
          {editing ? (
            <>
              <FiEdit2 aria-hidden="true" /> Edit “{editing.name}”
            </>
          ) : (
            <>
              <FiPlus aria-hidden="true" /> Add a tour
            </>
          )}
        </h2>
        <p className="text-sm text-white/60">
          {editing
            ? "Changes go live on the site as soon as you save."
            : "It appears in the slider, the booking form and the footer as soon as you save."}
        </p>
        {notice && (
          <p role="status" className="mt-4 rounded-lg bg-brand/10 px-4 py-3 text-sm">{notice}</p>
        )}
        <TourForm
          key={editing ? `edit-${editing.id}` : `new-${formKey}`}
          tour={editing}
          onDone={done}
          onCancel={() => setEditingId(null)}
          onError={handleError}
        />
      </section>
    </div>
  );
};

export default ToursPanel;
