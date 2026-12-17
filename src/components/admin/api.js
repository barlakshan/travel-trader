// Small fetch wrapper for the admin dashboard. The token lives in sessionStorage,
// so closing the browser tab logs the admin out.
const KEY = "tt-admin-token";

export const getToken = () => sessionStorage.getItem(KEY);
export const setToken = (t) =>
  t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY);

export class AuthError extends Error {}

export async function api(path, { method = "GET", body, form } = {}) {
  const headers = { Authorization: `Bearer ${getToken() ?? ""}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });

  if (res.status === 401) {
    setToken(null);
    throw new AuthError("Your session has expired. Please log in again.");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status}).`);
    err.data = data; // e.g. per-field validation errors
    throw err;
  }
  return data;
}
