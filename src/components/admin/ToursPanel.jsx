import { useEffect, useRef, useState } from "react";
import { FiPlus, FiTrash2, FiImage } from "react-icons/fi";
import { useSlider } from "../../context/SliderContext";
import { api, AuthError } from "./api";

const inputClass =
  "w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40";

const emptyHighlight = () => ({ title: "", text: "" });
const emptyForm = () => ({
  name: "",
  region: "",
  tagline: "",
  intro: "",
  price: "",
  durationDays: "",
  highlights: [emptyHighlight()],
});

const Label = ({ htmlFor, children, hint }) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-white/85">
    {children}
    {hint && <span className="ml-2 font-normal text-white/50">{hint}</span>}
  </label>
);

// File input with thumbnails of what was picked.
const ImagePicker = ({ id, label, hint, multiple, files, onChange, inputRef }) => {
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [files]);

  return (
    <div>
      <Label htmlFor={id} hint={hint}>{label}</Label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        multiple={multiple}
        onChange={(e) => onChange([...e.target.files].slice(0, multiple ? 5 : 1))}
        className="block w-full text-sm text-white/70 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white hover:file:bg-white/20"
      />
      {previews.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {previews.map((src) => (
            <img key={src} src={src} alt="" className="h-16 w-16 rounded-md object-cover" />
          ))}
        </div>
      )}
    </div>
  );
};

const ToursPanel = ({ onAuthError }) => {
  const { destinations, builtInIds, refreshTours } = useSlider();
  const [form, setForm] = useState(emptyForm);
  const [cover, setCover] = useState([]);
  const [background, setBackground] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileInputs = [useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    refreshTours();
  }, [refreshTours]);

  const handleError = (err) => (err instanceof AuthError ? onAuthError() : setError(err.message));

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const setHighlight = (i, field, value) =>
    setForm((f) => ({
      ...f,
      highlights: f.highlights.map((h, j) => (j === i ? { ...h, [field]: value } : h)),
    }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!form.name.trim()) return setError("Tour name is required.");
    if (!cover.length) return setError("Please choose a cover image.");

    const data = new FormData();
    for (const key of ["name", "region", "tagline", "intro", "price", "durationDays"]) data.append(key, form[key]);
    data.append("highlights", JSON.stringify(form.highlights.filter((h) => h.title.trim())));
    data.append("cover", cover[0]);
    if (background[0]) data.append("background", background[0]);
    gallery.forEach((f) => data.append("gallery", f));

    setBusy(true);
    try {
      const tour = await api("/tours", { method: "POST", form: data });
      await refreshTours();
      setForm(emptyForm());
      setCover([]);
      setBackground([]);
      setGallery([]);
      fileInputs.forEach((r) => r.current && (r.current.value = ""));
      setNotice(`"${tour.name}" is now live on the site.`);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (tour) => {
    if (!window.confirm(`Delete the "${tour.name}" tour? Existing bookings for it are kept.`)) return;
    try {
      await api(`/tours/${tour.id}`, { method: "DELETE" });
      await refreshTours();
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
      {/* Existing tours */}
      <section aria-labelledby="tours-title">
        <h2 id="tours-title" className="text-2xl font-semibold">Tours ({destinations.length})</h2>
        <p className="text-sm text-white/60">Built-in tours are part of the site code and can&apos;t be removed here.</p>
        <ul className="mt-6 space-y-3">
          {destinations.map((t) => {
            const builtIn = builtInIds.includes(t.id);
            return (
              <li key={t.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-ink-dark p-3">
                <img src={t.slide} alt="" className="h-16 w-12 shrink-0 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {t.name} <span className="font-normal text-white/50">· {t.region}</span>
                  </p>
                  <p className="truncate text-sm text-white/60">{t.tagline || "—"}</p>
                  {(t.price != null || t.durationDays) && (
                    <p className="text-xs text-brand">
                      {t.durationDays ? `${t.durationDays} day${t.durationDays > 1 ? "s" : ""}` : ""}
                      {t.durationDays && t.price != null ? " · " : ""}
                      {t.price != null ? `$${t.price} / person` : ""}
                    </p>
                  )}
                </div>
                {builtIn ? (
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/60">Built-in</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => remove(t)}
                    className="rounded-full p-2 text-white/50 hover:bg-red-500/10 hover:text-red-300"
                    aria-label={`Delete ${t.name}`}
                  >
                    <FiTrash2 aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Add tour */}
      <section aria-labelledby="add-tour-title" className="rounded-2xl border border-white/10 bg-ink-dark p-6">
        <h2 id="add-tour-title" className="flex items-center gap-2 text-2xl font-semibold">
          <FiPlus aria-hidden="true" /> Add a tour
        </h2>
        <p className="text-sm text-white/60">It appears in the slider, the booking form and the footer as soon as you save.</p>

        <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="t-name">Tour name *</Label>
            <input id="t-name" value={form.name} onChange={set("name")} className={inputClass} placeholder="Sigiriya" maxLength={60} />
          </div>
          <div>
            <Label htmlFor="t-region" hint="shown in “Most Attractive Places in …”">Region</Label>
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

          <ImagePicker id="t-cover" label="Cover image *" hint="portrait, used in the slider" files={cover} onChange={setCover} inputRef={fileInputs[0]} />
          <ImagePicker id="t-bg" label="Background" hint="landscape; defaults to cover" files={background} onChange={setBackground} inputRef={fileInputs[1]} />
          <div className="sm:col-span-2">
            <ImagePicker id="t-gallery" label="Gallery" hint="up to 5, one per highlight" multiple files={gallery} onChange={setGallery} inputRef={fileInputs[2]} />
          </div>

          <fieldset className="sm:col-span-2">
            <legend className="mb-2 flex w-full items-center justify-between text-sm font-semibold text-white/85">
              Highlights <span className="font-normal text-white/50">{form.highlights.length}/5</span>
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
            {form.highlights.length < 5 && (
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
            {notice && <p role="status" className="mb-4 rounded-lg bg-brand/10 px-4 py-3 text-sm">{notice}</p>}
            <button
              type="submit"
              disabled={busy}
              className="flex items-center gap-2 rounded-full bg-accent px-8 py-3 font-semibold transition hover:bg-brand disabled:cursor-wait disabled:opacity-60"
            >
              <FiImage aria-hidden="true" /> {busy ? "Uploading…" : "Publish tour"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default ToursPanel;
