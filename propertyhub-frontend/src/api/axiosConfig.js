import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach JWT to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("propertyhub_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // JSON requests
  if (!(config.data instanceof FormData)) {
    config.headers["Content-Type"] = "application/json";
  } else {
    // For file upload, browser/Axios will set multipart boundary automatically
    delete config.headers["Content-Type"];
  }

  return config;
});

// On 401, clear session so the app returns to a logged-out state
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("propertyhub_token");
      localStorage.removeItem("propertyhub_user");
    }

    return Promise.reject(error);
  }
);

export default api;