import { useCallback, useEffect, useMemo, useState } from "react";
import { FiCheck, FiX, FiTrash2, FiRefreshCw, FiMail, FiSearch, FiPlus, FiEdit2 } from "react-icons/fi";
import { useSlider } from "../../context/SliderContext";
import { api, AuthError } from "./api";

const statusStyle = {
  pending: "bg-amber-400/15 text-amber-300 border-amber-400/30",
  confirmed: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
  cancelled: "bg-red-400/15 text-red-300 border-red-400/30",
};

const filters = ["all", "pending", "confirmed", "cancelled"];

const fmtDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

// Confirm / cancel dialog with an optional message that goes into the email.
const ActionDialog = ({ action, booking, onClose, onSubmit }) => {
  const [note, setNote] = useState(booking.adminNote || "");
  const [busy, setBusy] = useState(false);
  const confirming = action === "confirmed";

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    await onSubmit(note);
    setBusy(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="action-title"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <form onSubmit={submit} className="w-full max-w-lg rounded-2xl border border-white/10 bg-ink-dark p-6 shadow-2xl">
        <h2 id="action-title" className="text-xl font-semibold">
          {confirming ? "Confirm booking" : "Cancel booking"}
        </h2>
        <p className="mt-2 text-sm text-white/70">
          {booking.name} · {booking.destinationName} · {booking.date} · {booking.travelers} traveller
          {booking.travelers > 1 ? "s" : ""}
        </p>
        <p className="mt-3 flex items-center gap-2 text-sm text-brand">
          <FiMail aria-hidden="true" />
          {confirming ? "A confirmation" : "A cancellation"} email will be sent to {booking.email}.
        </p>
        <label htmlFor="admin-note" className="mt-5 block text-sm font-semibold text-white/85">
          Message to the customer (optional)
        </label>
        <textarea
          id="admin-note"
          rows={4}
          autoFocus
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={
            confirming
              ? "e.g. Your guide Nimal will pick you up from your hotel at 6:00 AM."
              : "e.g. That date is fully booked. Would the following week work?"
          }
          className="mt-1.5 w-full resize-y rounded-lg border border-white/20 bg-white/5 px-4 py-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/40"
        />
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-full px-5 py-2 text-white/70 hover:bg-white/10">
            Back
          </button>
          <button
            type="submit"
            disabled={busy}
            className={`rounded-full px-6 py-2 font-semibold transition disabled:opacity-50 ${
              confirming ? "bg-accent hover:bg-brand" : "bg-red-600 hover:bg-red-500"
            }`}
          >
            {busy ? "Sending…" : confirming ? "Confirm & send email" : "Cancel & send email"}
          </button>
        </div>
      </form>
    </div>
  );
};

const inputClass =
  "w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-brand/40";

const FormField = ({ id, label, error, className = "", children }) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1 block text-sm font-semibold text-white/85">{label}</label>
    {children}
    {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
  </div>
);

// Add a booking (e.g. taken by phone) or edit an existing one.
const BookingForm = ({ booking, onClose, onSaved, onAuthError }) => {
  const editing = Boolean(booking);
  const { destinations } = useSlider();
  const [form, setForm] = useState(() => ({
    name: booking?.name ?? "",
    email: booking?.email ?? "",
    phone: booking?.phone ?? "",
    destinationId: booking?.destinationId ?? destinations[0]?.id ?? "",
    date: booking?.date ?? "",
    travelers: booking?.travelers ?? 2,
    message: booking?.message ?? "",
    status: "pending",
    notify: !editing,
  }));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // A booking may point at a tour that has since been deleted; keep it selectable.
  const tourGone = editing && !destinations.some((d) => d.id === booking.destinationId);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setErrors({});
    try {
      const body = { ...form, travelers: Number(form.travelers) };
      const res = editing
        ? await api(`/bookings/${booking.id}`, { method: "PUT", body })
        : await api("/admin/bookings", { method: "POST", body });
      onSaved(res, editing);
    } catch (err) {
      if (err instanceof AuthError) return onAuthError();
      setError(err.message);
      if (err.data?.errors) setErrors(err.data.errors);
      setBusy(false);
    }
  };

  const notifyLabel = editing
    ? "Email the customer the updated details"
    : form.status === "confirmed"
      ? "Send the customer a confirmation email"
      : form.status === "cancelled"
        ? "Send the customer a cancellation email"
        : "Send the customer a “request received” email";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-form-title"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <form
        onSubmit={submit}
        noValidate
        className="my-8 grid w-full max-w-2xl gap-4 rounded-2xl border border-white/10 bg-ink-dark p-6 shadow-2xl sm:grid-cols-2"
      >
        <h2 id="booking-form-title" className="text-xl font-semibold sm:col-span-2">
          {editing ? `Edit booking · ${booking.id.slice(0, 8).toUpperCase()}` : "Add a booking"}
        </h2>

        <FormField id="bf-name" label="Full name *" error={errors.name}>
          <input id="bf-name" value={form.name} onChange={set("name")} className={inputClass} autoFocus />
        </FormField>
        <FormField id="bf-email" label="Email *" error={errors.email}>
          <input id="bf-email" type="email" value={form.email} onChange={set("email")} className={inputClass} />
        </FormField>
        <FormField id="bf-phone" label="Phone" error={errors.phone}>
          <input id="bf-phone" type="tel" value={form.phone} onChange={set("phone")} className={inputClass} />
        </FormField>
        <FormField id="bf-tour" label="Tour *" error={errors.destination}>
          <select id="bf-tour" value={form.destinationId} onChange={set("destinationId")} className={`${inputClass} [&>option]:bg-ink`}>
            {tourGone && <option value={booking.destinationId}>{booking.destinationName} (deleted)</option>}
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </FormField>
        <FormField id="bf-date" label="Travel date *" error={errors.date}>
          <input id="bf-date" type="date" value={form.date} onChange={set("date")} className={`${inputClass} [color-scheme:dark]`} />
        </FormField>
        <FormField id="bf-travelers" label="Travellers *" error={errors.travelers}>
          <input id="bf-travelers" type="number" min={1} max={20} value={form.travelers} onChange={set("travelers")} className={inputClass} />
        </FormField>
        <FormField id="bf-message" label="Customer notes" className="sm:col-span-2">
          <textarea id="bf-message" rows={3} value={form.message} onChange={set("message")} className={`${inputClass} resize-y`} />
        </FormField>

        {!editing && (
          <FormField id="bf-status" label="Status" error={errors.status}>
            <select id="bf-status" value={form.status} onChange={set("status")} className={`${inputClass} [&>option]:bg-ink`}>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </FormField>
        )}

        {!(editing && booking.status === "cancelled") && (
          <label className={`flex items-center gap-3 text-sm ${editing ? "sm:col-span-2" : "self-end pb-3"}`}>
            <input type="checkbox" checked={form.notify} onChange={set("notify")} className="h-4 w-4 accent-[#00a189]" />
            <span className="flex items-center gap-1.5">
              <FiMail aria-hidden="true" /> {notifyLabel}
            </span>
          </label>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300 sm:col-span-2">{error}</p>
        )}

        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" onClick={onClose} className="rounded-full px-5 py-2 text-white/70 hover:bg-white/10">
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-accent px-6 py-2 font-semibold transition hover:bg-brand disabled:opacity-50"
          >
            {busy ? "Saving…" : editing ? "Save changes" : "Add booking"}
          </button>
        </div>
      </form>
    </div>
  );
};

const BookingsPanel = ({ onAuthError }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState(null); // { action, booking }
  const [editor, setEditor] = useState(null); // { booking } (booking null = new)

  const handleError = useCallback(
    (err) => (err instanceof AuthError ? onAuthError() : setError(err.message)),
    [onAuthError]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setBookings(await api("/bookings"));
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c = { all: bookings.length, pending: 0, confirmed: 0, cancelled: 0 };
    bookings.forEach((b) => c[b.status]++);
    return c;
  }, [bookings]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter(
      (b) =>
        (filter === "all" || b.status === filter) &&
        (!q || [b.name, b.email, b.phone, b.destinationName].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [bookings, filter, query]);

  const setStatus = async (booking, status, adminNote) => {
    try {
      const res = await api(`/bookings/${booking.id}`, { method: "PATCH", body: { status, adminNote } });
      setBookings((list) => list.map((b) => (b.id === booking.id ? res.booking : b)));
      setNotice(
        status === "pending"
          ? `${booking.name}'s booking moved back to pending.`
          : res.emailSent
            ? `Booking ${status}. Email sent to ${booking.email}.`
            : `Booking ${status}, but the email was NOT sent (check the SMTP settings in .env and the server log).`
      );
      setDialog(null);
    } catch (err) {
      handleError(err);
      setDialog(null);
    }
  };

  const saved = ({ booking, emailSent }, wasEdit) => {
    setBookings((list) =>
      wasEdit ? list.map((b) => (b.id === booking.id ? booking : b)) : [booking, ...list]
    );
    setEditor(null);
    setNotice(
      `${wasEdit ? "Booking updated" : "Booking added"} for ${booking.name}.` +
        (emailSent ? ` Email sent to ${booking.email}.` : "")
    );
  };

  const remove = async (booking) => {
    if (!window.confirm(`Delete ${booking.name}'s booking permanently? No email will be sent.`)) return;
    try {
      await api(`/bookings/${booking.id}`, { method: "DELETE" });
      setBookings((list) => list.filter((b) => b.id !== booking.id));
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <section aria-labelledby="bookings-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="bookings-title" className="text-2xl font-semibold">Bookings</h2>
          <p className="text-sm text-white/60">Confirm requests to email the customer automatically.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={load}
            className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} aria-hidden="true" /> Refresh
          </button>
          <button
            type="button"
            onClick={() => setEditor({ booking: null })}
            className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold hover:bg-brand"
          >
            <FiPlus aria-hidden="true" /> Add booking
          </button>
        </div>
      </div>

      {/* Stats / filters */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`rounded-xl border p-4 text-left transition ${
              filter === f ? "border-brand bg-brand/10" : "border-white/10 bg-ink-dark hover:border-white/30"
            }`}
          >
            <span className="block text-sm capitalize text-white/60">{f === "all" ? "Total" : f}</span>
            <span className="text-3xl font-semibold">{counts[f]}</span>
          </button>
        ))}
      </div>

      <div className="relative mt-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, tour…"
          aria-label="Search bookings"
          className="w-full rounded-full border border-white/20 bg-white/5 py-2 pl-9 pr-4 text-sm outline-none focus:border-brand"
        />
      </div>

      {notice && (
        <p role="status" className="mt-4 flex items-start justify-between gap-4 rounded-lg border border-brand/40 bg-brand/10 px-4 py-3 text-sm">
          {notice}
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss">
            <FiX aria-hidden="true" />
          </button>
        </p>
      )}
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="mt-6 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-ink-dark text-white/60">
            <tr>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Tour</th>
              <th className="px-4 py-3 font-semibold">Travel date</th>
              <th className="px-4 py-3 font-semibold">Guests</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Requested</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {visible.map((b) => (
              <tr key={b.id} className="align-top hover:bg-white/5">
                <td className="px-4 py-3">
                  <p className="font-semibold">
                    {b.name}{" "}
                    <span className="font-mono text-xs font-normal text-white/40">{b.id.slice(0, 8).toUpperCase()}</span>
                  </p>
                  <a href={`mailto:${b.email}`} className="text-brand hover:underline">{b.email}</a>
                  {b.phone && <p className="text-white/60">{b.phone}</p>}
                  {b.message && (
                    <p className="mt-1 max-w-xs whitespace-pre-line text-xs text-white/60" title={b.message}>
                      “{b.message.length > 140 ? `${b.message.slice(0, 140)}…` : b.message}”
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">{b.destinationName}</td>
                <td className="px-4 py-3 whitespace-nowrap">{b.date}</td>
                <td className="px-4 py-3">{b.travelers}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyle[b.status]}`}>
                    {b.status}
                  </span>
                  {b.emailedAt && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-white/50">
                      <FiMail aria-hidden="true" /> emailed
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-white/60">{fmtDate(b.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    {b.status !== "confirmed" && (
                      <button
                        type="button"
                        onClick={() => setDialog({ action: "confirmed", booking: b })}
                        className="flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold hover:bg-brand"
                      >
                        <FiCheck aria-hidden="true" /> Confirm
                      </button>
                    )}
                    {b.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => setDialog({ action: "cancelled", booking: b })}
                        className="flex items-center gap-1 rounded-full border border-red-400/40 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10"
                      >
                        <FiX aria-hidden="true" /> Cancel
                      </button>
                    )}
                    {b.status !== "pending" && (
                      <button
                        type="button"
                        onClick={() => setStatus(b, "pending")}
                        className="rounded-full border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10"
                        title="Move back to pending (no email)"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditor({ booking: b })}
                      className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-brand"
                      aria-label={`Edit ${b.name}'s booking`}
                      title="Edit"
                    >
                      <FiEdit2 aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(b)}
                      className="rounded-full p-2 text-white/50 hover:bg-red-500/10 hover:text-red-300"
                      aria-label={`Delete ${b.name}'s booking`}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && visible.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-white/50">
                  {bookings.length ? "No bookings match this filter." : "No bookings yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editor && (
        <BookingForm
          booking={editor.booking}
          onClose={() => setEditor(null)}
          onSaved={saved}
          onAuthError={onAuthError}
        />
      )}

      {dialog && (
        <ActionDialog
          {...dialog}
          onClose={() => setDialog(null)}
          onSubmit={(note) => setStatus(dialog.booking, dialog.action, note)}
        />
      )}
    </section>
  );
};

export default BookingsPanel;
