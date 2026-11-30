export const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3001/api"
).replace(/\/$/, "");

export function getAdminToken() {
  return localStorage.getItem("admin_token");
}

export async function apiFetch(path, options = {}) {
  const token = getAdminToken();
  const headers = new Headers(options.headers || {});

  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if ((response.status === 401 || response.status === 403) && token) {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_data");
    window.location.reload();
  }

  return response;
}
