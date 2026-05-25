/**
 * axiosInstance.ts
 *
 * A pre-configured Axios client that automatically attaches the
 * Authorization Bearer token from localStorage to every request,
 * and redirects to /login on 401 Unauthorized responses.
 *
 * Usage:
 *   import api from "@/lib/api/axiosInstance";
 *   const data = await api.get("/members");
 */

import axios from "axios";

const env = 'development';
const BASE_URL = env === "development" ? "http://localhost:3005/api/v1" : "https://api.purnimajeweller.com/v1";
console.log(BASE_URL, "BASE_URL");

// ─── Create Instance ──────────────────────────────────────────────────────────
const Privateapi = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000, // 15 seconds
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
// Attach the stored auth token before every request
Privateapi.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("auth_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
// On 401, clear local storage and redirect to login
Privateapi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("admin_user");
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

export default Privateapi;
