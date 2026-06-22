import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("worknest_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;

    const slug = getTenantSlug();
    if (slug) config.headers["X-Tenant-Slug"] = slug;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (typeof window !== "undefined") {
      const status = err.response?.status;
      if (status === 401) {
        localStorage.removeItem("worknest_token");
        window.location.href = "/login";
      } else if (
        status === 402 &&
        !window.location.pathname.startsWith("/billing")
      ) {
        // Subscription/trial expired — funnel the user to billing to upgrade.
        window.location.href = "/billing";
      }
    }
    return Promise.reject(err);
  }
);

function getTenantSlug(): string | null {
  if (typeof window === "undefined") return null;
  const host = window.location.hostname;
  const parts = host.split(".");
  // localhost:3000 → no tenant (public/auth pages)
  // acme.localhost or acme.worknest.app → tenant = "acme"
  if (parts.length >= 2 && parts[0] !== "www" && parts[0] !== "worknest") {
    return parts[0];
  }
  return null;
}

export default api;
