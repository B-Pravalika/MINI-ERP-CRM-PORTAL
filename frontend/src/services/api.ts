import axios from "axios";

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || "http://localhost:5000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Request Interceptor: Inject JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Centralized API Error Response Handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      // 401 Unauthorized: Session Expired
      if (error.response.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }

      // Extract server error message from standard API envelope
      const serverMessage =
        error.response.data?.message ||
        (Array.isArray(error.response.data?.errors)
          ? error.response.data.errors.map((e: any) => e.msg || e).join(", ")
          : null) ||
        `HTTP Error ${error.response.status}`;

      return Promise.reject(new Error(serverMessage));
    }

    if (error.request) {
      return Promise.reject(
        new Error("Network Error: Unable to connect to Mini ERP Backend API server at " + API_BASE_URL)
      );
    }

    return Promise.reject(error);
  }
);
