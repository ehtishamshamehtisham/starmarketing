const API_BASE = String(import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

export function isApiConfigured() {
  return Boolean(API_BASE);
}

export async function apiRequest(path, { method = "GET", body, token, adminKey } = {}) {
  if (!API_BASE) {
    return { skipped: true, ok: false };
  }

  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (adminKey) headers["X-Admin-Key"] = adminKey;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, status: res.status, error: data?.error || "Request failed" };
  }
  return { ok: true, status: res.status, data };
}
