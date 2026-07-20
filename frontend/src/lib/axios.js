import axios from "axios";

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const locale = localStorage.getItem("gelana_locale") || "en";
  config.headers["X-Locale"] = locale;
  return config;
});

// Global response handling:
// 1. Normalize errors so `err.message` always carries the server's message
//    (components read either `err.message` or `err.response.data.message`).
// 2. On 401 for a protected resource, the session is gone (expired/invalid
//    cookie) — send the user to /login. Auth endpoints themselves are
//    excluded: /auth/me fires 401 for every anonymous visitor and a wrong
//    password on /auth/login must stay on the login form.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error.response?.data?.message;
    if (serverMessage) error.message = serverMessage;

    const url = error.config?.url || "";
    const isAuthEndpoint = url.startsWith("/auth");
    const onLoginPage = window.location.pathname === "/login";

    if (error.response?.status === 401 && !isAuthEndpoint && !onLoginPage) {
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);
