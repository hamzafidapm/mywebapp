const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function getToken() {
  return localStorage.getItem("sablefire_admin_token");
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  getMenu: () => request("/api/menu"),
  getReviews: () => request("/api/reviews"),
  submitReview: (payload) => request("/api/reviews", { method: "POST", body: payload }),
  getAvailability: (date) => request(`/api/reservations/availability?date=${encodeURIComponent(date)}`),
  createReservation: (payload) => request("/api/reservations", { method: "POST", body: payload }),
  submitContact: (payload) => request("/api/contact", { method: "POST", body: payload }),

  adminLogin: (payload) => request("/api/admin/login", { method: "POST", body: payload }),
  adminMe: () => request("/api/admin/me", { auth: true }),

  adminListReservations: () => request("/api/admin/reservations", { auth: true }),
  adminSetReservationStatus: (id, status) =>
    request(`/api/admin/reservations/${id}/status`, { method: "PUT", body: { status }, auth: true }),

  adminListMenu: () => request("/api/admin/menu", { auth: true }),
  adminCreateMenuItem: (payload) => request("/api/admin/menu", { method: "POST", body: payload, auth: true }),
  adminUpdateMenuItem: (id, payload) => request(`/api/admin/menu/${id}`, { method: "PUT", body: payload, auth: true }),
  adminDeleteMenuItem: (id) => request(`/api/admin/menu/${id}`, { method: "DELETE", auth: true }),

  adminListReviews: () => request("/api/admin/reviews", { auth: true }),
  adminSetReviewApproval: (id, approved) =>
    request(`/api/admin/reviews/${id}/approve`, { method: "PUT", body: { approved }, auth: true }),

  adminListMessages: () => request("/api/admin/contact", { auth: true }),
  adminMarkMessageRead: (id) => request(`/api/admin/contact/${id}/read`, { method: "PUT", auth: true })
};

export { getToken };
export function setToken(token) {
  if (token) localStorage.setItem("sablefire_admin_token", token);
  else localStorage.removeItem("sablefire_admin_token");
}
