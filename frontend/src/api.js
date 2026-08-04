const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

// Some mobile browsers (private-mode Safari, in-app webviews) throw on localStorage
// access instead of just failing, which would otherwise crash the whole app on load.
function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeStorageSet(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // ignore — auth just won't persist across reloads in this environment
  }
}

function getToken() {
  return safeStorageGet("sablefire_admin_token");
}

function getCustomerToken() {
  return safeStorageGet("sablefire_customer_token");
}

async function request(path, { method = "GET", body, auth = false, authAs = "admin" } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = authAs === "customer" ? getCustomerToken() : getToken();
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
  createReservation: (payload) => request("/api/reservations", { method: "POST", body: payload, auth: true, authAs: "customer" }),
  lookupReservation: (id, email) =>
    request(`/api/reservations/lookup?id=${encodeURIComponent(id)}&email=${encodeURIComponent(email)}`),
  cancelReservationByReference: (id, email) =>
    request(`/api/reservations/${encodeURIComponent(id)}/cancel`, { method: "PUT", body: { email } }),
  submitContact: (payload) => request("/api/contact", { method: "POST", body: payload }),

  customerSignup: (payload) => request("/api/auth/signup", { method: "POST", body: payload }),
  customerLogin: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  customerMe: () => request("/api/auth/me", { auth: true, authAs: "customer" }),
  myReservations: () => request("/api/auth/reservations", { auth: true, authAs: "customer" }),
  cancelMyReservation: (id) =>
    request(`/api/auth/reservations/${id}/cancel`, { method: "PUT", auth: true, authAs: "customer" }),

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

export { getToken, getCustomerToken };
export function setToken(token) {
  safeStorageSet("sablefire_admin_token", token);
}
export function setCustomerToken(token) {
  safeStorageSet("sablefire_customer_token", token);
}
