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

import { clearAccessToken, getAccessToken, setAccessToken } from "@/services/authToken";
import axios from "axios";

const env = 'development';
export const BASE_URL = "https://backend.purnimajeweller.com/api/v1";
// export const BASE_URL = 'http://localhost:3005/api/v1'
console.log(BASE_URL, "BASE_URL");

// ─── Create Instance ──────────────────────────────────────────────────────────
const Privateapi = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000, // 15 seconds
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
// Attach the stored auth token before every request
Privateapi.interceptors.request.use(
  (config) => {
    console.log('inside the request interceptor')
    if (typeof window !== "undefined") {
      const token = getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
// On 401, attempt token refresh; if refresh fails, clear storage and redirect
// Privateapi.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;
//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;
//       try {
//         const refreshResponse = await axios.post(
//           `${BASE_URL}/auth/admin/validate`,
//           {},
//           { withCredentials: true }
//         );
//         if (refreshResponse.data?.token) {
//           if (typeof window !== "undefined") {
//             console.log('in private interceptor', refreshResponse.data.token)
//             setAccessToken(refreshResponse.data.token);
//           }
//           originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.token}`;
//           return Privateapi(originalRequest);
//         }
//       } catch (refreshError) {
//         if (typeof window !== "undefined") {
//           // localStorage.removeItem("auth_token");
//           // localStorage.removeItem("admin_user");
//           clearAccessToken()
//           window.location.href = "/";
//         }
//         return Promise.reject(refreshError);
//       }
//     }
//     return Promise.reject(error);
//   }
// );
Privateapi.interceptors.response.use(
  (response) => response,

  async (error) => {
    console.log('in response interceptor', error)
    const originalRequest = error.config;


    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {

      originalRequest._retry = true;


      try {

        const refreshResponse = await axios.post(
          `${BASE_URL}/auth/admin/validate`,
          {},
          {
            withCredentials: true
          }
        );


        const newToken =
          refreshResponse.data.accessToken;


        if (newToken) {

          setAccessToken(newToken);


          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${newToken}`
          };


          return Privateapi(originalRequest);

        }


      } catch (refreshError) {


        clearAccessToken();


        window.location.href = "/";


        return Promise.reject(refreshError);

      }

    }


    return Promise.reject(error);

  }
);

export default Privateapi;
