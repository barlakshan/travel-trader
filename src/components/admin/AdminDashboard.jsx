import { useState } from "react";
import { Link } from "react-router-dom";
import { FiLogOut, FiCalendar, FiMap, FiExternalLink } from "react-icons/fi";
import { api, getToken, setToken, AuthError } from "./api";
import BookingsPanel from "./BookingsPanel";
import ToursPanel from "./ToursPanel";

const Login = ({ onLogin }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token } = await api("/admin/login", { method: "POST", body: { password } });
      setToken(token);
      onLogin();
    } catch (err) {
      setError(err instanceof AuthError ? "Wrong password." : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-5 text-white">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-ink-dark p-8 shadow-2xl"
      >
        <h1 className="text-2xl font-semibold">Admin login</h1>
        <p className="mt-1 text-sm text-white/60">Manage tours and bookings.</p>
        <label htmlFor="admin-password" className="mt-6 block text-sm font-semibold text-white/85">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/40"
        />
        {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={busy || !password}
          className="mt-6 w-full rounded-full bg-accent py-3 font-semibold transition hover:bg-brand disabled:opacity-50"
        >
          {busy ? "Logging in…" : "Log in"}
        </button>
        <Link to="/" className="mt-4 block text-center text-sm text-white/60 hover:text-brand">
          ← Back to site
        </Link>
      </form>
    </main>
  );
};

const tabs = [
  { id: "bookings", label: "Bookings", Icon: FiCalendar },
  { id: "tours", label: "Tours", Icon: FiMap },
];

const AdminDashboard = () => {
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));
  const [tab, setTab] = useState("bookings");

  const logout = () => {
    setToken(null);
    setLoggedIn(false);
  };

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  const panelProps = { onAuthError: logout };

  return (
    <div className="min-h-screen bg-ink text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-ink-dark/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-5 py-3 md:px-8">
          <h1 className="mr-auto text-lg font-semibold">
            <span className="text-brand">Travel Trader</span> Admin
          </h1>
          <nav className="flex gap-1" aria-label="Dashboard sections">
            {tabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-current={tab === id ? "page" : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  tab === id ? "bg-accent" : "text-white/70 hover:bg-white/10"
                }`}
              >
                <Icon aria-hidden="true" /> {label}
              </button>
            ))}
          </nav>
          <Link to="/" className="flex items-center gap-1 text-sm text-white/70 hover:text-brand">
            <FiExternalLink aria-hidden="true" /> Site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1 text-sm text-white/70 hover:text-red-300"
          >
            <FiLogOut aria-hidden="true" /> Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        {tab === "bookings" ? <BookingsPanel {...panelProps} /> : <ToursPanel {...panelProps} />}
      </main>
    </div>
  );
};

export default AdminDashboard;
