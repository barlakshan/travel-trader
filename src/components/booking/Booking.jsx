import { useState } from "react";
import { FiCheckCircle } from "react-icons/fi";
import { FaPlane } from "react-icons/fa";
import { useSlider } from "../../context/SliderContext";
import ellaImg from "../../assets/ella/ellaimg3.jpg";
import SectionHeading from "../../utils/SectionHeading";

const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  date: "",
  travelers: 2,
  message: "",
};

const validate = (form) => {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (form.phone && !/^[+\d][\d\s-]{6,}$/.test(form.phone.trim()))
    errors.phone = "Please enter a valid phone number.";
  if (!form.date) errors.date = "Please choose a travel date.";
  else if (form.date < todayISO()) errors.date = "The date can't be in the past.";
  const n = Number(form.travelers);
  if (!Number.isInteger(n) || n < 1 || n > 20)
    errors.travelers = "Travellers must be between 1 and 20.";
  return errors;
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const inputClass =
  "w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-white placeholder:text-white/40 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40";

const Field = ({ id, label, error, children }) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-white/85">
      {label}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="mt-1 text-sm text-red-400">
        {error}
      </p>
    )}
  </div>
);

const Booking = () => {
  const { bookingDestination, setBookingDestination, destinations } = useSlider();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  // idle | sending | success | error — drives the button animation
  const [btnState, setBtnState] = useState("idle");
  const [serverError, setServerError] = useState("");

  const shake = () => {
    setBtnState("error");
    setTimeout(() => setBtnState("idle"), 500);
  };

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length) return shake();

    setBtnState("sending");
    try {
      // keep the plane in the air for at least one pass, even on a fast server
      const [res] = await Promise.all([
        fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            travelers: Number(form.travelers),
            destinationId: bookingDestination,
          }),
        }),
        wait(1200),
      ]);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || "Could not send your request.");
      }
      setBtnState("success");
      await wait(1400);
      const destination = destinations.find((d) => d.id === bookingDestination);
      setSubmitted({ ...form, destination: destination?.name ?? bookingDestination });
      setForm(emptyForm);
      setBtnState("idle");
    } catch (err) {
      setServerError(
        err instanceof TypeError
          ? "We couldn't reach our server. Please check your connection and try again."
          : err.message
      );
      shake();
    }
  };

  const busy = btnState === "sending" || btnState === "success";

  const errorProps = (name) => ({
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <section id="booking" className="relative isolate overflow-hidden bg-ink-dark py-20 lg:py-28">
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center opacity-20"
        style={{ backgroundImage: `url(${ellaImg})` }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-ink via-ink/80 to-ink-dark" />

      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <SectionHeading script="Book Now">
          <p className="mt-2 text-3xl font-medium leading-tight md:text-5xl">
            Plan Your Next Adventure
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-white/75">
            Tell us where and when you&apos;d like to go, and our travel team will
            get back to you with a tailor-made itinerary.
          </p>
        </SectionHeading>

        <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-white/10 bg-ink/70 p-6 shadow-2xl backdrop-blur sm:p-10">
          {submitted ? (
            <div className="fade-in py-6 text-center" role="status">
              <FiCheckCircle className="mx-auto text-6xl text-accent" aria-hidden="true" />
              <h3 className="mt-4 text-2xl font-semibold">
                Thank you, {submitted.name.split(" ")[0]}!
              </h3>
              <p className="mx-auto mt-3 max-w-md text-white/80">
                Your request for a <strong>{submitted.destination}</strong> tour
                on <strong>{submitted.date}</strong> for{" "}
                <strong>
                  {submitted.travelers} traveller{Number(submitted.travelers) > 1 ? "s" : ""}
                </strong>{" "}
                has been received. We&apos;ve sent a copy to{" "}
                <strong>{submitted.email}</strong> and will email you again
                once it&apos;s confirmed.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="mt-8 rounded-full border-2 border-accent px-7 py-2 font-semibold transition hover:bg-accent"
              >
                Make another booking
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Full name *" error={errors.name}>
                <input
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={update}
                  className={inputClass}
                  placeholder="Jane Perera"
                  {...errorProps("name")}
                />
              </Field>

              <Field id="email" label="Email *" error={errors.email}>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={update}
                  className={inputClass}
                  placeholder="you@example.com"
                  {...errorProps("email")}
                />
              </Field>

              <Field id="phone" label="Phone" error={errors.phone}>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={update}
                  className={inputClass}
                  placeholder="+94 77 123 4567"
                  {...errorProps("phone")}
                />
              </Field>

              <Field id="destination" label="Destination *" error={errors.destination}>
                <select
                  id="destination"
                  value={bookingDestination}
                  onChange={(e) => setBookingDestination(e.target.value)}
                  className={`${inputClass} [&>option]:bg-ink`}
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.region})
                    </option>
                  ))}
                </select>
              </Field>

              <Field id="date" label="Travel date *" error={errors.date}>
                <input
                  id="date"
                  name="date"
                  type="date"
                  min={todayISO()}
                  value={form.date}
                  onChange={update}
                  className={`${inputClass} [color-scheme:dark]`}
                  {...errorProps("date")}
                />
              </Field>

              <Field id="travelers" label="Travellers *" error={errors.travelers}>
                <input
                  id="travelers"
                  name="travelers"
                  type="number"
                  min={1}
                  max={20}
                  value={form.travelers}
                  onChange={update}
                  className={inputClass}
                  {...errorProps("travelers")}
                />
              </Field>

              <div className="sm:col-span-2">
                <Field id="message" label="Anything else we should know?">
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={update}
                    className={`${inputClass} resize-y`}
                    placeholder="Special requests, preferred hotels, dietary needs…"
                  />
                </Field>
              </div>

              <div className="sm:col-span-2">
                {serverError && (
                  <p role="alert" className="mb-4 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {serverError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  data-state={btnState}
                  aria-busy={btnState === "sending"}
                  className="book-btn w-full sm:w-auto"
                >
                  <span className="book-btn__shine" aria-hidden="true" />

                  <span className="book-btn__idle">
                    Request Booking
                    <span className="book-btn__idle-plane" aria-hidden="true">
                      <FaPlane />
                    </span>
                  </span>

                  <span className="book-btn__flight" aria-hidden="true">
                    <span className="book-btn__flyer">
                      <span className="book-btn__trail" />
                      <FaPlane />
                    </span>
                  </span>

                  <span className="book-btn__done" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M4 12.5l5 5L20 6.5"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Request Sent!
                  </span>

                  <span className="sr-only" aria-live="polite">
                    {btnState === "sending" ? "Sending your request" : btnState === "success" ? "Request sent" : ""}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default Booking;
